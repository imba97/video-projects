import type { C, Draw } from './kit.ts'
import { bar, bg, blue, box, card, chip, cursor, dot, fire, focus, go, gray, head, ink, label, line, mid, mint, mix, mono, show, sky, step, white, wrap } from './kit.ts'

function key(c: C) {
  const p = new Path2D('M-12 -12 H62 L77 2 L61 17 H47 V7 H30 V17 H-15')
  c.lineWidth = 6
  c.strokeStyle = ink
  c.fillStyle = '#ffd664'
  c.fill(p)
  c.stroke(p)
  dot(c, -32, 0, 37, ink)
  dot(c, -32, 0, 31, '#ffd664')
  dot(c, -42, 0, 11, ink)
}
const draw: Draw = (c, s) => {
  const t = s.time
  const a = go(t, 1.63, 0.6)
  const b = go(t, 3.25, 0.66)
  const edit = go(t, 9.37, 0.81)
  const scale = mix(0.78, Number(s.props.size), edit)
  const check = go(t, 11.32, 0.73) - go(t, 13.84, 0.73)
  bg(c, t)
  head(c, '04', '改完就看效果', '18  /  resize.ts')
  wrap(c, () => {
    card(c, 99, 261, 689, 525, ink, 24)
    bar(c, 99, 261, 689, 'resize.ts', true)
    label(c, 'const', 167, 448, 47, '#b6a0ff', 'left', 200, mono)
    label(c, 'size =', 337, 448, 47, white, 'left', 250, mono)
    label(c, scale.toFixed(2), 541, 448, 47, mint, 'left', 200, mono)
    label(c, 'drawKey(size)', 167, 571, 54, sky, 'left', 580, mono)
    focus(c, 520, 395, 146, 96, go(t, 7.9) * (1 - go(t, 12)), mint)
    show(c, a, () => chip(c, t < 10
      ? '本地修改'
      : '已保存', 267, 696, 208, mint, ink))
  }, mix(516, 0, b), 0, 1, 1 - check)
  show(c, b, () => {
    wrap(c, () => {
      card(c, -414, -263, 828, 525)
      bar(c, -414, -263, 828, 'preview.html')
      dot(c, -174, 15, 112 * scale, blue)
      wrap(c, () => key(c), -174, 15, scale * 1.12, 1, -0.5)
      label(c, '本机私钥', 30, 15, 72, ink)
      const on = go(t, 7.1) * (1 - go(t, 8.8))
      focus(c, -292, -111, 236, 254, on, blue)
      const d = go(t, 11.85) * (1 - go(t, 13.61))
      show(c, d, () => {
        const x = -174 + 112 * scale
        line(c, x, 29, x, 172, fire)
        line(c, 30, 72, 30, 172, fire)
        line(c, x, 157, 30, 157, fire)
        label(c, '间距', 53, 157, 29, gray)
      }, 8)
    }, mix(1405, 960, check), 524, 1 + check * 0.46)
  })
  const u = go(t, 2.6, 0.98)
  if (u > 0 && u < 1)
    box(c, 788, 519, 196 * u, 8, blue, 5)
  const pick = go(t, 7, 1.62)
  show(c, go(t, 4) * (1 - go(t, 10.57)), () => cursor(c, mix(1228, 603, pick), mix(599, 467, pick), step(t, 9.21, 0.52)))
  show(c, go(t, 14.39), () => {
    for (let i = 0; i < 13; i++) {
      box(c, 172 + i * 123, 850, 107, 60, i === 5
        ? blue
        : sky, 11)
    }
    mid(c, '18', 840, 882, 31, white)
    const x = 172 + 5 * 123 + 107 * step(t, 15, 2.1)
    line(c, x, 837, x, 923, ink, 4)
  })
}
export default draw
