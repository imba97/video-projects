import type { C } from './kit.ts'
import { parcel, station, tunnel } from '../../../hobo/scenes/sign.ts'
import { box, go, ink, line, mid, mix, pop, wrap } from './kit.ts'

export function signed(c: C, t: number, one = 1, two = 1) {
  tunnel(c, t)
  wrap(c, () => station(c, true, t), 356, 507, one)
  wrap(c, () => station(c, false, t), 1564, 507, two)
  for (const done of [false, true]) {
    const start = done ? 4.61 : 1.3
    const d = done ? 1.99 : 2.24
    const u = pop(t, start, 0.38) * (1 - go(t, start + d - 0.22, 0.37))
    const x = mix(1310, 610, go(t, start + 0.12, d - 0.23))
    wrap(c, () => parcel(c, done), done
      ? 1920 - x
      : x, done ? 607 : 493, u)
  }
}
export function yellow(c: C) {
  box(c, 0, 0, 1920, 1080, '#fff4dc')
  for (let y = 14; y < 1080; y += 27) {
    for (let x = 7; x < 1920; x += 27)box(c, x, y, 2, 2, '#decdb0')
  }
  line(c, 106, 129, 1814, 129, ink, 5)
  mid(c, 'HOBO', 182, 78, 46, ink)
}
