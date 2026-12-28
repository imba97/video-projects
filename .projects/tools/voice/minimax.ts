import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import { existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { writeJson } from '../files.ts'
import { measure } from './audio.ts'
import { narration } from './config.ts'

export function planSpeech(folder: string, voice: string, text: string, rate: number) {
  if (!text.trim() || text.length >= 10000)
    throw new Error('口播稿不能为空，单段应少于 10000 字符')
  if (!Number.isFinite(rate) || rate < 0.5 || rate > 2)
    throw new Error('语速应为 0.5～2 倍')
  const request = {
    model: narration.model,
    text,
    stream: false,
    voice_setting: {
      voice_id: voice,
      speed: rate,
      vol: 1,
      pitch: 0,
    },
    audio_setting: { sample_rate: 32000, format: 'wav', channel: 1 },
    output_format: 'hex',
    subtitle_enable: true,
    subtitle_type: 'word',
  }
  const id = createHash('sha256').update(JSON.stringify(request)).digest('hex').slice(0, 24)
  const path = join(folder, `hd-${rate}-${id}.wav`)
  return { request, path }
}

interface Stamp {
  time_begin: number
  time_end: number
}
interface Segment extends Stamp {
  text: string
  timestamped_words: (Stamp & { word: string })[]
}

function timing(item: Stamp) {
  if (!Number.isFinite(item.time_begin) || !Number.isFinite(item.time_end) || item.time_begin < 0 || item.time_end < item.time_begin)
    throw new Error('字幕时间无效')
  return { begin_time: item.time_begin, end_time: item.time_end }
}

export function parseSubtitles(data: unknown) {
  if (!Array.isArray(data) || !data.length)
    throw new Error('缺少 MiniMax 字幕')
  return data.map((s: Segment) => {
    if (typeof s?.text !== 'string' || !Array.isArray(s.timestamped_words) || !s.timestamped_words.length)
      throw new Error('缺少 MiniMax 词级时间戳')
    const words = s.timestamped_words.map((w) => {
      if (typeof w?.word !== 'string')
        throw new TypeError('字幕词条无效')
      return {
        text: w.word,
        ...timing(w),
      }
    })
    return {
      text: s.text,
      ...timing(s),
      words,
    }
  })
}

export function cached(path: string) {
  const audio = existsSync(path)
  if (audio !== existsSync(`${path}.json`))
    throw new Error(`配音和字幕缓存不完整，请先核对，未重复扣费：${path}`)
  return audio
}

export async function generateSpeech(plan: ReturnType<typeof planSpeech>, key: string, send = fetch) {
  const { request, path } = plan
  if (cached(path))
    return
  const response = await send('https://api.minimax.cn/v1/t2a_v2', {
    method: 'POST',
    signal: AbortSignal.timeout(180000),
    redirect: 'error',
    headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
  if (!response.ok)
    throw new Error(`MiniMax HTTP ${response.status}，请检查钱包 Key 和余额`)
  const result = await response.json().catch(() => {
    throw new Error('MiniMax 响应不完整，请先核对用量')
  })
  const code = result?.base_resp?.status_code
  if (code !== 0)
    throw new Error(`MiniMax 合成失败，错误码 ${Number(code)}，请检查钱包 Key 和音色权限`)
  const hex = result.data?.audio
  if (result.data?.status !== 2 || typeof hex !== 'string' || hex.length % 2 || !/^[a-f0-9]+$/i.test(hex))
    throw new Error('MiniMax 合成未完成，请先核对用量')
  const wav = Buffer.from(hex, 'hex')
  if (wav.toString('ascii', 0, 4) !== 'RIFF' || wav.toString('ascii', 8, 12) !== 'WAVE' || wav.readUInt32LE(4) + 8 > wav.length)
    throw new Error('MiniMax WAV 损坏或不完整')
  writeFileSync(path, wav, { flag: 'wx', mode: 0o600 })
  measure(path)
  // 字幕使用平台返回的临时链接，下载时不携带钱包密钥。
  let subtitles: unknown
  try {
    const url = new URL(result.data.subtitle_file)
    if (url.protocol !== 'https:' || url.username || url.password)
      throw new Error('字幕链接无效')
    const file = await send(url, {
      redirect: 'error',
      signal: AbortSignal.timeout(60000),
    })
    if (!file.ok)
      throw new Error('字幕请求未成功')
    subtitles = await file.json()
  }
  catch {
    throw new Error('已保留配音，字幕下载失败，请先核对，勿重复生成')
  }
  const sentences = parseSubtitles(subtitles)
  writeJson(`${path}.json`, {
    model: request.model,
    rate: request.voice_setting.speed,
    characters: result.extra_info?.usage_characters,
    sentences,
  })
}
