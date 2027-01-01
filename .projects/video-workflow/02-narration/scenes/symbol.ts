import type { C } from '../../01-intro/scenes/kit.ts'
import { blue, box, dot, fire, ink, line, mint, sky, white, wrap } from '../../01-intro/scenes/kit.ts'

export const episode = '02'
export const lead = '人声克隆'
export const subject = '更好了'

export function microphone(c: C) {
  c.lineJoin = 'round'
  c.lineCap = 'round'
  wrap(c, () => {
    box(c, -215, -72, 457, 178, ink, 40)
    box(c, -226, -85, 457, 178, blue, 40, ink, 12)
    const bars = [
      18,
      42,
      71,
      38,
      88,
      130,
      62,
      42,
      18,
      56,
      102,
      69,
      33,
      48,
      20,
      38,
      80,
      114,
      74,
      46,
      24,
    ]
    bars.forEach((h, i) => {
      const x = i * 19 - 190
      line(c, x, 4 - h / 2, x, 4 + h / 2, mint, 12)
    })
  }, 0, 198, 0.96, 1, 0.075)
  wrap(c, () => {
    line(c, 0, 69, 0, 128, ink, 28)
    line(c, -67, 130, 67, 130, ink, 25)
    const yoke = new Path2D('M-121 -49V-23A121 121 0 0 0 121 -23V-49')
    c.lineWidth = 23
    c.strokeStyle = ink
    c.stroke(yoke)
    box(c, -78, -204, 172, 264, ink, 86)
    box(c, -86, -214, 172, 264, white, 86, ink, 14)
    c.fillStyle = sky
    c.fill(new Path2D('M48 -186 Q79 -166 79 -122 V-36 A79 79 0 0 1 -15 41 Q49 31 49 -42Z'))
    for (let i = 0; i < 3; i++) {
      const y = -142 + 34 * i
      line(c, -47, y, 47, y, ink, 14)
    }
    dot(c, 0, -11, 25, ink)
    dot(c, 0, -11, 15, fire)
  }, -52, -78, 1.04, 1, -0.19)
  line(c, 76, -200, 106, -255, fire, 16)
  line(c, 125, -162, 192, -200, fire, 16)
  line(c, 148, -106, 202, -107, fire, 16)
}
