import type { C, Draw } from './kit.ts'
import { bg, blue, box, go, gray, ink, line, mid, mint, mix, mono, show, step, white, words, wrap } from './kit.ts'

export function sentence(c: C, t: number, times: number[], simple = false) {
  const split = go(t, 5.44, 0.68) - go(t, 9.46, 0.72)
  const first = t < 2.17
  const row = first ? '比如你现在听到的这句话。' : '读到哪个字，哪个字就亮起来。'
  const small = first ? '' : '我想做个效果，'
  const v = first
    ? 1 - go(t, 1.98, 0.19)
    : go(t, 2.17, 0.34)
  const k = first ? 108 : 104
  const y = first
    ? 516
    : 540 - 90 * split
  const x0 = 960 - (row.length - 1) * k / 2 + 25
  show(c, v, () => {
    if (small) {
      const done = times.filter(a => a <= t).length
      mid(c, small, 960, 322 - 56 * split, 60, gray)
      mid(c, small.slice(0, done), 960 - (small.length - Math.min(small.length, done)) * 30, 322 - 56 * split, 60, blue)
    }

    let i = first ? 0 : 6
    for (const [j, ch] of [...row].entries()) {
      const punctuation = /[，。]/.test(ch)
      const a = times[punctuation
        ? i - 1
        : i++]
      const x = x0 + k * j
      const p = go(t, a - 0.033, 0.086)
      const pulse = punctuation
        ? 0
        : p * (1 - go(t, a + 0.09, 0.23))
      const pick = j >= 0 && j <= 4 && !first
        ? split
        : 0
      wrap(c, () => {
        if (pick)
          box(c, -51, -67, 102, 134, blue, 13)
        if (pulse)
          box(c, -51, -67, 102, 134, mint, 15)
        mid(c, ch, 0, 3, k * 0.95, pick && !pulse
          ? white
          : p ? blue : '#8a9bb4')
      }, x, y - 12 * pulse, 1 + pulse * 0.045)
      if (pick) {
        const u = go(t, 6.47 + j * 0.14, 0.41) * (1 - go(t, 9.65, 0.38))
        show(c, u, () => {
          const b = 462 + j * 249
          line(c, x, y + 80, b, 679, '#8ba7f8', 3)
          box(c, b - 106, 678, 212, 91, ink, 15)
          mid(c, `${a.toFixed(3)} s`, b, 726, 37, mint, 194, mono)
        }, 10)
      }
    }
    if (!first && !simple) {
      show(c, split, () => mid(c, '镜内时间  /  秒', 960, 845, 32, gray))
    }
  }, 15)
  if (!first) {
    const on = step(t, 10, 1.8)
    if (on > 0 && on < 1)
      box(c, x0 - 42, y + 82, on * (row.length - 1) * k, 9, blue, 5)
  }
}
export const timings = [
  2.2,
  2.4,
  2.533,
  2.733,
  2.866,
  3,
  3.266,
  3.533,
  3.666,
  3.8,
  3.933,
  4.2,
  4.333,
  4.466,
  4.6,
  4.733,
  4.866,
  5.066,
]
const draw: Draw = (c, s) => {
  const t = s.time
  bg(c, t)
  const w = words(s, t < 2.17
    ? 49
    : 50)
  sentence(c, t, w.chars)
  const alpha = go(t, 5.5) - go(t, 6.6)
  show(c, alpha, () => mid(c, '文稿.md', 960, 147, 39, blue))
  const p = go(t, 9.5, 0.65) * (1 - go(t, 11.75))
  show(c, p, () => {
    mid(c, '口播文字', 607, 786, 43, ink)
    mid(c, '+', 776, 786, 48, gray)
    mid(c, '逐字时间', 942, 786, 43, ink)
    mid(c, '→', 1115, 786, 51, blue)
    box(c, 1194, 741, mix(0, 238, p), 87, blue, 17)
    mid(c, '同步点亮', 1313, 786, 43, white)
  })
}
export default draw
