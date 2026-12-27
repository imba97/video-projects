import type { Draw } from './kit.ts'
import { bg, blue, box, card, chip, focus, go, ink, mid, mint, mix, show, white, wrap } from './kit.ts'
import { sentence, timings } from './type.ts'

const draw: Draw = (c, s) => {
  const t = s.time
  const replay = s.props.id === '24'
  const out = replay
    ? 1 - go(t, 0.44, 1.18) + go(t, 2.13, 2.25)
    : go(t, 10.27, 3.95)
  const k = mix(1.335, 0.872, out)
  const y = mix(540, 442, out) - Math.sin(Math.PI * out) * 74
  bg(c, t, true)
  const img = s.images.player22
  const alpha = replay
    ? 1
    : go(t, 10.03, 0.92)
  if (alpha < 1) {
    bg(c, t)
    const appear = go(t, 0.32, 0.83) * (1 - go(t, 4.29, 0.7))
    wrap(c, () => sentence(c, 12.25, timings, true), 0, appear * 101, 1)
    show(c, appear, () => {
      const p = go(t, 1.2, 1.53)
      const x = mix(681, 1239, p)
      box(c, 681, 123, 558, 6, blue, 3)
      for (const a of [681, 1239])wrap(c, () => box(c, -12, -12, 24, 24, blue), a, 126, 1, 1, 0.785)
      wrap(c, () => box(c, -17, -17, 34, 34, ink), x, 126, 1, 1, 0.785)
      mid(c, 'Cinetic Studio', 960, 232, 83, ink)
      chip(c, '动效设计技能', 960, 335, 292)
    })
  }
  wrap(c, () => {
    card(c, -760, -462, 1520, 979, '#101523', 16)
    c.drawImage(img, -760, -462)
    const u = replay
      ? go(t, 2.02, 0.5) * (1 - go(t, 5.79))
      : go(t, 11.84, 0.5) * (1 - go(t, 13.51))
    if (replay) {
      focus(c, -563, -74, 1123, 148, u, blue)
      show(c, go(t, 4.78), () => chip(c, '视线停在这一句', 0, 190, 339, ink, white), 15)
    }
    else {
      focus(c, -718, 367, 1436, 39, u, mint)
    }
  }, 960, y, k, alpha)
}
export default draw
