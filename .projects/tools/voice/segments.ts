import type { parseSubtitles } from './minimax.ts'
import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { renameSync } from 'node:fs'
import { join } from 'node:path'
import { readText, writeJson } from '../files.ts'
import { voiceSeconds } from '../render/media.ts'
import { planSpeech } from './minimax.ts'

type Plan = ReturnType<typeof planSpeech>
interface Metadata {
  characters: number
  sentences: ReturnType<typeof parseSubtitles>
}

export function planSegments(folder: string, voice: string, source: string, rate: number, gap = 0.28) {
  if (!Number.isFinite(gap) || gap < 0 || gap > 10)
    throw new Error('段间停顿应为 0～10 秒')
  const blocks = source.replaceAll('\r\n', '\n').trim().split(/\n(?:[ \t]*\n)+/)
  const parts = blocks.map(block => planSpeech(folder, voice, block.trim().replaceAll('\n', ''), rate))
  if (parts.length < 2)
    throw new Error('请在需要分批合成的位置留一个空行')
  const id = createHash('sha256').update(JSON.stringify([
    gap,
    ...parts.map(p => p.request),
  ])).digest('hex').slice(0, 24)
  return {
    parts,
    gap,
    path: join(folder, `hd-joined-${id}.wav`),
  }
}

const hz = 32000
const frame = hz / 200 // 5 ms
const ms = (samples: number) => samples * 1000 / hz

// 仅测量片头和片尾。连续两个 5 ms 帧超过阈值才算起声，避免把孤立的底噪当作语音。
function edge(pcm: Int16Array, reverse: boolean) {
  let previous = false
  for (let n = 0; n + frame <= pcm.length; n += frame) {
    const start = reverse
      ? pcm.length - n - frame
      : n
    let power = 0
    for (let i = start; i < start + frame; i++)
      power += pcm[i] ** 2
    const active = power / frame > (32768 * 10 ** (-46 / 20)) ** 2
    if (active && previous)
      return n - frame
    previous = active
  }
  throw new Error('未检测到清晰的人声，已停止拼接')
}

function readPart(plan: Plan) {
  const raw = execFileSync('ffmpeg', [
    '-v',
    'error',
    '-xerror',
    '-i',
    plan.path,
    '-ar',
    String(hz),
    '-ac',
    '1',
    '-f',
    's16le',
    '-',
  ], { maxBuffer: 128 * 1024 * 1024, windowsHide: true })
  const pcm = new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2)
  const meta: Metadata = JSON.parse(readText(`${plan.path}.json`))
  if (!meta.sentences?.length || meta.sentences.some(s => !s.words?.length))
    throw new Error('分段字幕不完整，无法合并时间戳')
  return { pcm, meta }
}

// 首词时间可能比真实起声早几百毫秒。将越界的时间点压回首尾，给每个词保留时间。
function shift(sentences: Metadata['sentences'], start: number, end: number, offset: number) {
  const words = sentences.flatMap(s => s.words)
  const bounds = [
    ...new Set(words.flatMap(w => [w.begin_time, w.end_time])),
  ].sort((a, b) => a - b)
  const step = Math.min(20, (end - start) / bounds.length)
  const map = new Map(bounds.map((t, i) => [t, Math.max(start + i * step, Math.min(t, end - (bounds.length - i - 1) * step)) + offset]))
  return sentences.map((s) => {
    const words = s.words.map(w => ({
      ...w,
      begin_time: map.get(w.begin_time)!,
      end_time: map.get(w.end_time)!,
    }))
    return {
      text: s.text,
      begin_time: Math.min(words[0].begin_time, Math.max(start, s.begin_time) + offset),
      end_time: Math.max(words.at(-1)!.end_time, Math.min(end, s.end_time) + offset),
      words,
    }
  })
}

export function joinSegments({ parts, path, gap }: ReturnType<typeof planSegments>) {
  const target = Math.round(hz * gap)
  const guard = Math.min(Math.floor(target / 2), Math.round(hz * 0.06))
  const chunks: Buffer[] = []
  const sentences: Metadata['sentences'] = []
  let length = 0
  let previousTail = 0
  let characters = 0
  for (const [index, part] of parts.entries()) {
    const { pcm, meta } = readPart(part)
    const head = edge(pcm, false)
    const tail = edge(pcm, true)
    const start = index
      ? Math.max(0, head - guard)
      : 0
    const end = index === parts.length - 1
      ? pcm.length
      : pcm.length - Math.max(0, tail - guard)
    if (index) {
      const silence = target - previousTail - (head - start)
      chunks.push(Buffer.alloc(silence * 2))
      length += silence
    }
    // 切口做 3 ms 淡入淡出，不改变段内停顿和语速。
    const fade = Math.min(96, Math.floor((end - start) / 2))
    for (let i = 0; i < fade; i++) {
      if (index)
        pcm[start + i] *= i / fade
      if (index < parts.length - 1)
        pcm[end - 1 - i] *= i / fade
    }
    chunks.push(Buffer.from(pcm.buffer, pcm.byteOffset + start * 2, (end - start) * 2))
    sentences.push(...shift(meta.sentences, ms(start), ms(end), ms(length - start)))
    characters += meta.characters
    previousTail = tail - (pcm.length - end)
    length += end - start
  }
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-f',
    's16le',
    '-ar',
    String(hz),
    '-ac',
    '1',
    '-i',
    'pipe:0',
    '-f',
    'wav',
    `${path}.part`,
  ], {
    input: Buffer.concat(chunks),
    windowsHide: true,
  })
  if (Math.abs(voiceSeconds(`${path}.part`) - length / hz) > 0.001)
    throw new Error('拼接后音频时长异常')
  renameSync(`${path}.part`, path)
  const { model, voice_setting } = parts[0].request
  writeJson(`${path}.json`, {
    model,
    rate: voice_setting.speed,
    gap,
    characters,
    sentences,
  })
}
