import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { formatSrt, timestamp } from '../../../tools/render/captions.ts'

const base = join(import.meta.dirname, '../previews/voice')
const file = (s: string) => join(base, s)
const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
interface Word { text: string, begin_time: number, end_time: number }
interface Line { num: number, text: string, at: number, chars: number[], end: number }
interface Take { lines: string[], spoken: string[], path: string }
const lines: Line[] = []
const pieces: Buffer[] = []
let count = 0
let samples = 0
for (const g of JSON.parse(readFileSync(file('groups.json'), 'utf8')) as Take[]) {
  const data = JSON.parse(readFileSync(file(`${g.path}.json`), 'utf8'))
  const words: Word[] = data.sentences.flatMap((s: { words: Word[] }) => s.words)
  count += data.characters
  const offset = samples / 24000
  const pcm = execFileSync('ffmpeg', [
    '-v',
    'error',
    '-xerror',
    '-i',
    file(g.path),
    '-f',
    's16le',
    '-ar',
    '24000',
    '-ac',
    '1',
    '-',
  ], { maxBuffer: 8e6, windowsHide: true })
  pieces.push(pcm)
  samples += pcm.length / 2
  const actual = plain(words.map(w => w.text).join(''))
  const original = plain(g.spoken.join(''))
  assert.equal(actual, original)
  const times = words.flatMap((w) => {
    const chars = Array.from(plain(w.text))
    return chars.map((_, i) => offset + (w.begin_time + (w.end_time - w.begin_time) * i / chars.length) / 1000)
  })
  let cursor = 0
  for (const [i, text] of g.lines.entries()) {
    const step = plain(g.spoken[i]).length
    const chars = times.slice(cursor, cursor + step)
    assert(chars.length > 0)
    cursor += step
    if (text.includes('AGENTS.md'))
      chars.splice(plain(text.split('AGENTS')[0]).length + 6, 1)
    assert.equal(chars.length, plain(text).length)
    lines.push({
      num: lines.length + 1,
      text,
      at: chars[0],
      chars,
      end: Math.min(times[cursor] ?? samples / 24000, chars.at(-1)! + 0.35),
    })
  }
}
function parts(line: Line) {
  const words = line.text.match(/[^，。！？；]+[，。！？；]?/g)!
  const chunks: string[] = []
  for (const [i, word] of words.entries()) {
    const last = chunks.at(-1)
    if (last && !/[。！？]$/.test(last) && last.length + word.length <= 23 && (last.length < 8 || word.length < 6 || last.length + word.length < 18))
      chunks[chunks.length - 1] += word
    else if (word.length < 5 && last && last.length < 19 && i === words.length - 1)
      chunks[chunks.length - 1] += word
    else chunks.push(word)
  }
  return chunks
}
const subs = lines.flatMap((l) => {
  let p = 0
  return parts(l).map((chunk) => {
    const start = Math.max(0, l.chars[p] - 0.067)
    p += plain(chunk).length
    return {
      start,
      end: l.chars[p] ?? l.end,
      text: chunk.replace(/[，。]$/, '').trim(),
      n: l.num,
    }
  })
})
for (const [i, s] of subs.entries()) {
  const next = subs[i + 1]
  s.end = next
    ? Math.min(next.start, s.end + 0.24)
    : s.end
  if (s.end - s.start < 0.83 || s.text.length > 25)
    console.log('Check subtitle', s.n, s.text, (s.end - s.start).toFixed(2))
}
const starts = [
  1,
  3,
  6,
  8,
  10,
  13,
  15,
  18,
  19,
  21,
  22,
  24,
  27,
  29,
  32,
  35,
  37,
  40,
  43,
  44,
  46,
  49,
  52,
  54,
  55,
  56,
]
const shots = starts.map((start, index) => {
  const at = index === 0
    ? 0
    : Math.floor((lines[start - 1].at - 0.1) * 30) / 30
  const content = lines.slice(start - 1, (starts[index + 1] ?? 57) - 1)
  const anchors: Record<string, number> = {}
  for (const line of content)anchors[`p${line.num}`] = line.at - at
  return {
    at,
    id: String(index + 1).padStart(2, '0'),
    anchors,
    content: content.map(l => ({
      ...l,
      at: l.at - at,
      end: l.end - at,
      chars: l.chars.map(t => t - at),
    })),
  }
})
const voiceLength = samples / 24000
const tail = Math.round((voiceLength + 3) * 30) * 800 - samples
pieces.push(Buffer.alloc(tail * 2))
console.log('Characters', count, 'Duration', (samples + tail) / 24000, 'cues', subs.length)
writeFileSync(file('timeline.json'), JSON.stringify(shots, null, 2))
writeFileSync(file('workflow.srt'), formatSrt(subs))
writeFileSync(file('screen.srt'), formatSrt(subs.filter(s => s.n !== 49 && s.n !== 50)))
writeFileSync(file('schedule.txt'), shots.map(s => `${s.id} ${timestamp(s.at)} ${s.content.map(l => `${l.num}@${l.at.toFixed(2)} ${l.text}`).join('  ')}`).join('\n'))
execFileSync('ffmpeg', [
  '-v',
  'error',
  '-y',
  '-xerror',
  '-f',
  's16le',
  '-ar',
  '24000',
  '-ac',
  '1',
  '-i',
  '-',
  '-af',
  'aresample=48000,volume=6dB,alimiter=limit=0.78:attack=5:release=80:level=false:latency=true',
  '-c:a',
  'pcm_s16le',
  file('workflow.wav'),
], {
  input: Buffer.concat(pieces),
  windowsHide: true,
})
