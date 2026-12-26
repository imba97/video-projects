import { strict as assert } from 'node:assert'
import { profiles } from './profiles.ts'

export interface Cue {
  number: number
  start: number
  end: number
  text: string
}

export interface Anchor {
  cue: number | string
  occurrence?: number
  edge?: 'start' | 'end'
  offset?: number
}

type Data = string | number | boolean | null | Data[] | { [key: string]: Data }

export interface Scene {
  id: string
  entry: string
  start: number | Anchor
  actions?: Record<string, number | Anchor>
  props?: Record<string, Data>
  assets?: Record<string, string>
  terminal?: { name: string, at?: number | Anchor, speed?: number }
}

export interface Film {
  voice: string
  subtitles: string
  scenes: Scene[]
  // 同一台设备改变系统字体或外部绘画环境后，可手动设置此版本。
  revision?: string
}

export interface Screen {
  at: number
  lines: string[]
}

export interface Segment {
  id: string
  entry: string
  first: number
  frames: number
  fps: number
  actions: Record<string, number>
  cues: Cue[]
  props: Record<string, unknown>
  assets: Record<string, string>
  screens: Screen[]
}

export { profiles }
export type Profile = keyof typeof profiles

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

function resolveTime(at: number | Anchor, cues: Cue[], origin = 0) {
  if (typeof at === 'number')
    return origin + at
  const key = at.cue
  const hits = cues.filter(c => typeof key === 'number'
    ? c.number === key
    : key.trim() && c.text.includes(key))
  assert(hits.length && (hits.length === 1 || at.occurrence), `字幕锚点缺失或重复，请指定 occurrence 或编号：${key}`)
  const cue = hits[(at.occurrence ?? 1) - 1]
  assert(cue, `字幕锚点越界：${key}`)
  return cue[at.edge ?? 'start'] + (at.offset ?? 0)
}

export function compileTimeline(film: Film, cues: Cue[], duration: number, profile: Profile, recordings: Record<string, Screen[]> = {}): Segment[] {
  const { fps } = profiles[profile]
  const { scenes } = film
  assert(Number.isFinite(duration) && duration > 0 && cues.length > 0 && cues.at(-1)!.end <= duration + 1 / fps, '请核对配音和字幕时长')
  assert(scenes.length && new Set(scenes.map(s => s.id)).size === scenes.length, '镜号为空或重复')
  const boundaries = scenes.map(s => Math.round(resolveTime(s.start, cues) * fps))
  assert(resolveTime(scenes[0].start, cues) === 0, '第一镜从 0 秒开始')
  boundaries.push(Math.round(duration * fps))
  return scenes.map((s, i) => {
    assert(/^[\w-]+$/.test(s.id) && /^[\w-]+\.ts$/.test(s.entry), '镜号或分镜入口不合法')
    const first = boundaries[i]
    const frames = boundaries[i + 1] - first
    assert(Number.isSafeInteger(frames) && frames > 0, `分镜顺序或时长无效：${s.id}`)
    const start = first / fps
    const end = (first + frames) / fps
    // 数字动作时间相对镜头，文字锚点相对整条配音。只在帧边界舍入一次。
    const local = (at: number | Anchor) => {
      const seconds = resolveTime(at, cues, start) - start
      const minimum = typeof at === 'number'
        ? 0
        : -0.5 / fps - 1e-8
      assert(Number.isFinite(seconds) && seconds >= minimum && seconds <= (frames - 1) / fps + 1e-8, `动作超出可见帧：${s.id}`)
      return Math.max(0, seconds)
    }
    const actions = Object.fromEntries(Object.entries(s.actions ?? {}).map(([key, at]) => [
      key,
      local(at),
    ]))
    const screens: Screen[] = []
    if (s.terminal) {
      const { name, at = 0, speed = 1 } = s.terminal
      const offset = local(at)
      assert(Number.isFinite(speed) && speed > 0 && recordings[name]?.length, `缺少回放或倍速无效：${name}`)
      for (const screen of recordings[name]) {
        assert(Number.isFinite(screen.at) && screen.at >= 0 && Array.isArray(screen.lines)
          && screen.lines.every(line => typeof line === 'string'), `无效的终端画面：${name}`)
        assert((screens.at(-1)?.at ?? -1) <= offset + screen.at / speed, `终端回放时间倒序：${name}`)
        screens.push({ ...screen, at: offset + screen.at / speed })
      }
      assert(screens.at(-1)!.at <= (frames - 1) / fps + 1e-8, `终端回放超出镜尾，请调整截取范围或倍速：${s.id}`)
    }
    return {
      id: s.id,
      entry: s.entry,
      first,
      frames,
      fps,
      actions,
      screens,
      assets: s.assets ?? {},
      props: s.props ?? {},
      cues: cues.filter(c => c.end > start && c.start < end).map(c => ({
        ...c,
        start: Math.max(0, c.start - start),
        end: Math.min(end, c.end) - start,
      })),
    }
  })
}
