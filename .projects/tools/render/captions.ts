import { strict as assert } from 'node:assert'

export interface Cue {
  number: number
  start: number
  end: number
  text: string
}

function seconds(value: string) {
  assert(/^\d{2,}:[0-5]\d:[0-5]\d[,.]\d{3}$/.test(value), '字幕时间格式错误')
  const [h, m, s] = value.replace(',', '.').split(':').map(Number)
  return h * 3600 + m * 60 + s
}

export function parseSrt(source: string): Cue[] {
  let previous = 0
  return source.trim().replaceAll('\r', '').split(/\n[ \t]*\n+/).map((block, i) => {
    const [id, range, ...body] = block.split('\n')
    const bounds = range?.trim().split(/\s*-->\s*/)
    assert(Number(id) === i + 1 && bounds?.length === 2, '请检查字幕编号或时间区间')
    const [start, end] = bounds.map(seconds)
    const text = body.join('\n').trim()
    assert(text && end > start && start >= previous - 0.0001, `字幕为空、重叠或时长无效，请检查第 ${id} 条`)
    previous = end
    return { number: i + 1, start, end, text }
  })
}

export function timestamp(seconds: number, separator = '.') {
  const ms = Math.round(seconds * 1000)
  assert(Number.isSafeInteger(ms) && ms >= 0, '时间戳超出范围')
  const pad = (n: number) => String(n).padStart(2, '0')
  return [
    Math.floor(ms / 3600000),
    Math.floor(ms / 60000) % 60,
    Math.floor(ms / 1000) % 60,
  ].map(pad).join(':') + separator + String(ms % 1000).padStart(3, '0')
}
export function formatSrt(cues: Omit<Cue, 'number'>[], offset = 0) {
  const time = (t: number) => timestamp(t - offset, ',')
  return cues.map((cue, i) => `${i + 1}\n${time(cue.start)} --> ${time(cue.end)}\n${cue.text}`).join('\n\n')
}
