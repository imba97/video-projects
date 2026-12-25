import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// 画面脚本中的动作时间沿用首次精准自然版的 1.0 倍速坐标。
// 读本地同步结果核对时间轴，仅在最终输出时转换到 1.4 倍。
const originalDurations = [
  3.448,
  13.05,
  11.424,
  4.133,
  16.672,
  4.853,
  7.21,
  15.697,
  5.886,
  12.074,
  8.394,
  10.495,
  6.095,
  5.12,
  6.304,
  10.577,
  7.547,
  16.974,
  17.875,
  7.163,
  12.841,
  11.68,
  2.984,
  7.2,
  12.585,
  16.289,
  5.921,
  18.734,
  10.449,
  8.104,
]
interface Snapshot {
  pid: string
  clips: { idx: number, clip_id: number, duration_s: number }[]
}
const snapshot: Snapshot = JSON.parse(readFileSync(join(import.meta.dirname, '../clips.json'), 'utf8'))
const speed = 1.4

export function timing(i: number) {
  const clip = snapshot.clips[i - 1]
  const original = originalDurations[i - 1]
  if (String(snapshot.pid) !== '306917994102969' || !clip || clip.idx !== i || Number(clip.clip_id) !== 100000 + i
    || !original || !Number.isFinite(clip.duration_s) || Math.abs(clip.duration_s * speed - original) > 0.003) {
    throw new Error(`镜 ${i} 的编号或时间已变化，请核对配音和字幕后更新该镜的动作时间`)
  }
  return { speed, seconds: clip.duration_s, original }
}
