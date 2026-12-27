import type { C, Draw, Frame } from './kit.ts'
import { bar, bg, blue, box, card, chip, cursor, dot, go, gray, head, ink, label, line, mid, mint, mix, mono, pic, show, sky, step, white, wrap } from './kit.ts'

function revise(c: C, s: Frame) {
  const t = s.time
  bg(c, t)
  head(c, '06', '人来审稿和审片', '本期修改示意')
  const p = go(t, 3.12, 0.66)
  const play = go(t, 6.15, 0.8) - go(t, 8.67, 0.82) + go(t, 11.49, 0.82)
  const fix = go(t, 9.23, 0.64)
  const x = mix(200, 83, fix)
  show(c, 1 - play, () => {
    card(c, x, 274, 1520, 451)
    bar(c, x, 274, 1520, '文稿.md')
    const q = go(t, 9.97, 0.69)
    const old = '那我让它帮我操作花生，应该也可以吧？'
    const changed = '我就让 Codex 通过这个工具来操作花生。'
    if (p < 1) {
      wrap(c, () => {
        label(c, '这期讲什么？', x + 104, 457, 65, ink)
        show(c, go(t, 1.18), () => chip(c, '工作流是怎么做起来的', x + 935, 611, 831, blue, white, 96))
      }, 0, 0, 1, 1 - p)
    }
    if (p > 0) {
      show(c, p, () => {
        const a = go(t, 4.81, 0.93)
        label(c, '花生有个命令行工具，', x + 100, 465, 58, ink)
        if (q < 0.5)
          box(c, x + 732, 565, 482 * a, 86, sky, 11)
        label(c, q < 0.5
          ? old
          : changed, x + 100, 611, 58, q < 0.5
          ? ink
          : blue)
        cursor(c, x + 731 + a * 471, 656, step(t, 5.64, 0.46))
      })
    }
    show(c, fix, () => chip(c, '直接说我是怎么做的。', 1343, 810, 700, blue, white, 93))
  })
  if (play > 0) {
    wrap(c, () => {
      card(c, 310, 164, 1300, 741, ink)
      pic(c, s.images.s05, 333, 186, 1254, 611, 13)
      box(c, 408, 847, 1138, 9, gray, 5)
      const pos = 1138 * step(t, t < 10
        ? 6.53
        : 11.72, 2.44)
      box(c, 408, 847, pos, 9, mint, 5)
      dot(c, 408 + pos, 851, 14, mint)
      mid(c, 'Ⅱ', 368, 850, 35, white)
    }, 0, 72 * (1 - play), 1, play)
  }
}
function github(c: C) {
  c.fillStyle = ink
  c.fill(new Path2D('M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.757-1.333-1.757-1.089-.745.083-.73.083-.73 1.205.084 1.839 1.237 1.839 1.237 1.07 1.835 2.809 1.305 3.495.998.108-.776.418-1.305.762-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23a11.47 11.47 0 016 0c2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.435.375.81 1.103.81 2.233 0 1.612-.015 2.91-.015 3.307 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'))
}
function close(c: C, s: Frame) {
  const t = s.time
  const end = go(t, 5.72, 0.89)
  bg(c, Math.min(t, 8.28))
  if (end < 1) {
    for (const [i, name] of ['flash', 'hobo', 's22'].entries()) {
      const x = mix(368 + i * 592, 960, end)
      const k = go(t, i * 0.51, 0.66)
      wrap(c, () => {
        card(c, -269, -151, 538, 303, white)
        pic(c, s.images[name], -269, -151, 538, 303, 19)
        mid(c, ['Flash Debug', 'Hobo', '视频工作流迭代 01'][i], 0, 229, 45, ink)
      }, x, 382 + (1 - k) * 88, 1 - end * 0.67, k * (1 - end))
    }
    show(c, go(t, 3.26) * (1 - end), () => {
      mid(c, '成本更少', 710, 795, 88, blue)
      show(c, go(t, 4.62), () => mid(c, '质量更高', 1210, 795, 88, ink))
    })
  }
  if (end) {
    show(c, end, () => {
      wrap(c, () => github(c), 852, 202, 9)
      mid(c, 'github.com/imba97/video-projects', 960, 565, 90, ink, 1694, mono)
      line(c, 189, 665, 189 + 1542 * go(t, 6.36, 0.92), 665, blue, 8)
      mid(c, '视频工作流迭代    /    01', 960, 783, 48, gray)
    })
  }
}
const draw: Draw = (c, s) => s.props.id === '25'
  ? revise(c, s)
  : close(c, s)
export default draw
