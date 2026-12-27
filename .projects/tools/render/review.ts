import type { Film, Segment } from './studio/timeline.ts'
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'

type Shot = Pick<Segment, 'id' | 'first' | 'frames' | 'fps' | 'actions'>

export function reviewFrames(shots: Shot[], review: Film['review'] = {}) {
  const ids = new Set(shots.map(s => s.id))
  for (const key of Object.keys(review))
    assert(ids.has(key), `总览镜号不存在：${key}`)
  const frames = new Set<number>()
  for (const shot of shots) {
    const actions: string[] = Object.hasOwn(review, shot.id)
      ? review[shot.id]
      : []
    assert(Array.isArray(actions), `总览动作应为数组：${shot.id}`)
    if (!actions.length)
      frames.add(shot.first + Math.floor(shot.frames / 2))
    for (const name of actions) {
      const time = shot.actions[name]
      assert(Object.hasOwn(shot.actions, name) && Number.isFinite(time) && time >= 0 && time < shot.frames / shot.fps, `总览动作无效：${shot.id} / ${name}`)
      const frame = Math.min(shot.frames - 1, Math.ceil(time * shot.fps))
      frames.add(shot.first + frame)
    }
  }
  return [...frames].sort((a, b) => a - b)
}

export function contactSheet(input: string, output: string, points: number[]) {
  assert(points.length > 0 && points.every((frame, i) => Number.isSafeInteger(frame) && frame >= 0 && (!i || frame > points[i - 1])), '总览取帧位置无效')
  const select = points.map(t => `eq(n\\,${t})`).join('+')
  const columns = Math.min(points.length, 4)
  const rows = Math.ceil(points.length / columns)
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-xerror',
    '-i',
    input,
    '-vf',
    `select=${select},scale=460:-2,tile=${columns}x${rows}`,
    '-frames:v',
    '1',
    '-q:v',
    '2',
    '-n',
    output,
  ], { stdio: 'inherit', windowsHide: true })
}
