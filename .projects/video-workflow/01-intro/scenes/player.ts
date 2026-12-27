import type { C, Draw, Frame } from './kit.ts'
import { bg, box, chip, cursor, dot, fire, focus, go, head, ink, mid, mint, mix, pic, show, step, white, wrap } from './kit.ts'

function jump(c: C, s: Frame) {
  const t = s.time
  bg(c, t, true)
  const u = go(t, 1.76, 0.78)
  const pan = go(t, 3.13, 0.71) - go(t, 4.12, 0.52)
  const close = go(t, 4.94, 0.84)
  const step1 = t >= 5.91
  const step2 = t >= 6.36
  const name = step2
    ? 'step2'
    : step1
      ? 'step1'
      : t >= 5.13
        ? 'paused'
        : t >= 4.09
          ? 'playing'
          : 'jump'
  show(c, 1 - u, () => {
    mid(c, 'Remotion Player', 960, 467, 122, white)
    box(c, 412, 609, 1096, 10, '#4a608d', 5)
    box(c, 412, 609, 1096 * go(t, 0.13, 1.78), 10, mint, 5)
    dot(c, 412 + 1096 * go(t, 0.13, 1.78), 614, 22, mint)
  })
  const k = 0.92 + pan * 1.85 + close * 2.26
  const x = 960 - k * (760 + pan * 397 - close * 487)
  const y = 459 - k * (487 + pan * 313 + close * 338)
  if (u) {
    wrap(c, () => {
      c.drawImage(s.images[name], 0, 0)
    }, x, y, k, u)
  }
  if (pan || close) {
    chip(c, pan
      ? '跳到第 18 镜'
      : step2
        ? '再看一帧'
        : step1 ? '下一帧' : '暂停', 960, 154, 425, mint, ink, 80)
  }
  if (t > 2.33) {
    const target = t < 4.21
      ? 1238
      : t < 5.31
        ? 755
        : 165
    const targetY = target === 755
      ? 454
      : 900
    const click = t < 4.54
      ? 4.03
      : t < 5.51
        ? 5.05
        : step2 ? 6.36 : 5.91
    cursor(c, x + target * k, y + targetY * k, step(t, click, 0.35), 0.9)
  }
}
function overview(c: C, s: Frame) {
  const t = s.time
  bg(c, t, true)
  const pull = go(t, 7.7, 1.39)
  head(c, '04', pull > 0.5
    ? '分镜总览'
    : '只重绘改过的镜头', pull > 0.5
    ? '工作版    /    21 镜'
    : '草稿渲染实测   /   3 镜', true)
  if (pull < 1) {
    wrap(c, () => {
      for (const [i, n] of ['17', '18', '22'].entries()) {
        const x = 377 + i * 584
        const change = i === 1
        const p = go(t, change ? 3.71 : 5.05, 0.73)
        const k = 1 + 0.09 * Math.sin(p * Math.PI)
        wrap(c, () => {
          mid(c, `镜 ${n}`, 0, -225, 49, white)
          pic(c, s.images[`s${n}`], -257, -146, 514, 286, 19)
          focus(c, -263, -152, 526, 298, p, change ? fire : mint)
          show(c, p, () => chip(c, change ? '重绘' : '复用', 0, 259, 264, change ? fire : mint, ink, 83))
        }, x, 473, k, go(t, 0.03 + i * 0.32))
      }
      show(c, go(t, 2) * (1 - go(t, 3.76)), () => mid(c, '上一次渲染', 960, 766, 48, white))
      show(c, go(t, 5.75), () => mid(c, '1 镜重绘，2 镜复用', 960, 858, 44, white))
    }, 0, 0, 1, 1 - pull)
  }
  if (!pull)
    return
  const read = go(t, 11.28, 1.67) - go(t, 15.38, 1.13)
  const k = mix(1.53, 0.659, pull) + 0.45 * read
  const h = k * 650
  const x = 960 - 1360 * k + 480 * read
  wrap(c, () => {
    c.drawImage(s.images.board, x, 532 - h / 2, k * 2720, h)
    const y = 532 - h / 2
    focus(c, x + 1165 * k, y + 436 * k, 390 * k, 220 * k, 1 - go(t, 10.18), fire)
    focus(c, x - 4 * k, y + 214 * k, 1169 * k, 220 * k, go(t, 12.42) - go(t, 15.29), mint)
  }, 0, 0, 1, pull)
}
const draw: Draw = (c, s) => s.props.id === '19'
  ? jump(c, s)
  : overview(c, s)
export default draw
