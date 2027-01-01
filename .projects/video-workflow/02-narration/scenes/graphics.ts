import type { C } from '../../01-intro/scenes/kit.ts'
import { blue, box, card, fire, go, ink, label, line, mid, mint, mix, white, wrap } from '../../01-intro/scenes/kit.ts'

let samples: number[], starts: number[]
export function setLevels(levels: number[], ms: number[]) {
  samples = levels
  starts = ms
}
export function bars(c: C, id: number, a: number, b: number, x: number, y: number, w: number, h: number, color = mint, count = Math.floor(w / 9)) {
  const start = (starts[id - 1] / 1000 + a) * 200
  const len = (b - a) * 200
  for (let i = 0; i < count; i++) {
    let v = 0
    for (let j = Math.floor(start + i * len / count); j < start + (i + 1) * len / count; j++)v = Math.max(v, samples[j] || 0)
    const size = 4 + Math.min(1, (v * 4.5) ** 0.72) * h
    box(c, x + i * w / count, y - size / 2, Math.max(2, w / count * 0.67), size, color, 4)
  }
}
export function play(c: C, x: number, y: number, h = 112) {
  line(c, x, y - h, x, y + h, fire, 6)
  wrap(c, () => {
    c.fillStyle = fire
    c.fill(new Path2D('M-16 -12H16V5L0 22L-16 5Z'))
  }, x, y - h)
}
export function appear(c: C, t: number, at: number, draw: () => void, d = 0.42) {
  const p = go(t, at, d)
  wrap(c, draw, 0, 28 * (1 - p), 1, p)
}
export function tile(c: C, x: number, y: number, w: number, str: string, focus = false, h = 126, size = 54) {
  card(c, x - w / 2, y - h / 2, w, h, focus ? blue : white, 26)
  mid(c, str, x, y, size, focus ? white : ink, w - 42)
}
export function title(c: C, str: string, dark = false) {
  box(c, 132, 97, 11, 60, blue, 5)
  label(c, str, 171, 127, 52, dark ? white : ink)
}
export function arrow(c: C, x: number, y: number, to: number, k = 1, color = blue) {
  const end = mix(x, to, k)
  if (k <= 0)
    return
  line(c, x, y, end, y, color, 6)
  line(c, end - 17, y - 17, end, y, color, 6)
  line(c, end - 17, y + 17, end, y, color, 6)
}
