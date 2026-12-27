import type { C, Draw, Frame } from './kit.ts'
import { bar, bg, blue, box, card, chip, cursor, cut, dot, fire, focus, go, gray, head, ink, label, line, mid, mint, mix, mono, pic, show, sky, step, white, wrap } from './kit.ts'
import { signed, yellow } from './sign.ts'

function start(c: C, s: Frame) {
  const t = s.time
  const z = go(t, 1.85, 2.03)
  const a = go(t, 0.81, 0.68)
  const k = mix(1.84, 1, z)
  wrap(c, () => {
    pic(c, s.images.code, 0, 0, 1920)
    const x = 331
    const y = mix(495, 562, a)
    focus(c, x, y, mix(631, 434, a), 72, 1, a < 0.6
      ? mint
      : fire)
    cursor(c, mix(1002, 793, a), mix(550, 619, a), 0, 0.82)
  }, mix(960 - 633 * k, 0, z), 540 - 540 * k, k)
  show(c, go(t, 3.5, 0.57), () => chip(c, '01    Flash Debug', 960, 825, 503, '#bfa8ff', ink, 86))
  const h = go(t, 6.08, 0.44)
  if (h > 0) {
    wrap(c, () => {
      yellow(c)
      mid(c, '远程提交，本机签名', 960, 226, 78, ink)
      signed(c, 4.63 + (t - 6.1) * 1.42)
      chip(c, '02    Hobo', 960, 853, 381, ink, white, 82)
    }, 0, 0, 1, h)
  }
}
function folder(c: C, x: number, y: number, k = 1) {
  wrap(c, () => {
    box(c, 0, -30, 42, 32, blue, 8)
    box(c, 0, -19, 86, 53, blue, 8)
    box(c, 2, -9, 84, 44, '#669aff', 8)
  }, x, y, k)
}
function series(c: C, s: Frame) {
  const t = s.time
  const u = go(t, 0, 0.98)
  const v = go(t, 2.3, 0.91)
  const end = go(t, 8.03, 0.87)
  bg(c, t)
  const x = mix(310, 239, v)
  wrap(c, () => {
    card(c, x, 154, 1300, 705)
    bar(c, x, 154, 1300, v > 0.5
      ? 'video-projects  /  projects'
      : 'projects')
    const y = 335
    for (const [i, n] of ['flash-debug', 'hobo', 'video-workflow'].entries()) {
      const a = i < 2
        ? u
        : go(t, 3.02, 0.5)
      show(c, a, () => {
        const cy = y + i * 149
        if (i === 2)
          box(c, x + 66, cy - 60, 1168, 120, sky, 21)
        folder(c, x + 118, cy, 0.92)
        label(c, n, x + 238, cy, 61, i === 2
          ? blue
          : ink, 'left', 716, mono)
        if (i < 2)
          pic(c, s.images[i ? 'sign' : 'code'], x + 981, cy - 59, 211, 118, 17)
      })
    }
    show(c, go(t, 5.72, 0.49), () => {
      line(c, x + 162, 696, x + 162, 777, blue, 5)
      line(c, x + 162, 777, x + 217, 777, blue, 5)
      folder(c, x + 245, 775, 0.68)
      label(c, '01-intro', x + 351, 777, 52, blue, 'left', 607, mono)
    })
  }, 0, 0, 1, u * (1 - end))
  const small = go(t, 0.88, 0.88)
  if (small < 1) {
    for (const [i, n] of ['code', 'sign'].entries()) {
      const w = mix(mix(1920, 849, u), 211, small)
      const px = mix(mix(0, 80 + 913 * i, u), x + 981, small)
      wrap(c, () => pic(c, s.images[n], px, 540 - w * 9 / 32, w, w * 9 / 16, u * 24), 0, (-205 + 149 * i) * small, 1, 1 - go(t, 1.68, 0.12))
    }
  }
  show(c, v * (1 - end), () => {
    const cy = mix(620, 764, go(t, 5.62, 0.7))
    cursor(c, 963, cy, step(t, 5.68, 0.66))
  })
  if (end > 0) {
    wrap(c, () => {
      const hit = go(t, 10.05, 0.62)
      line(c, 325, 333, 1595, 333, blue, 5)
      box(c, 325, 245, 509, 88, blue, 14)
      mid(c, '视频工作流迭代', 579, 290, 52, white)
      label(c, 'EP. 01', 1592, 287, 64, blue, 'right', 420, mono)
      const w = 1314
      cut(c, 960 - w / 2, 398, w * go(t, 8.44, 0.94), 223, 0, () => mid(c, '做一个视频工作流', 960, 516, 146, ink))
      const pos = 317 + 1290 * go(t, 8.49, 1.03)
      box(c, pos, 408, 10, 200, blue, 2)
      for (let i = 0; i < 16; i++) {
        box(c, 327 + i * 80, 708, 67, 84, i < 1 + Math.floor(hit * 15)
          ? blue
          : sky, 11)
      }
      line(c, 330 + 1240 * step(t, 10.22, 4.4), 674, 330 + 1240 * step(t, 10.22, 4.4), 826, fire, 8)
    }, 0, 80 * (1 - end), 1, end)
  }
}
function commits(c: C, s: Frame) {
  const t = s.time
  const move = go(t, 6.03, 1.08)
  const list = go(t, 8.84, 0.78)
  const scripts = go(t, 11.34, 0.84)
  bg(c, t)
  head(c, '01', '从这期视频说起', 'video-projects  /  Git')
  const quote = '介绍这个项目本身，以及迭代的过程'
  const n = Math.floor(quote.length * step(t, 1.17, 3.04))
  wrap(c, () => {
    card(c, -724, -144, 1448, 288)
    label(c, 'Codex', -643, -71, 43, blue)
    label(c, quote.slice(0, n), -642, 41, 63, ink)
    if (t % 1 < 0.65 && t < 5)
      box(c, -638 + 63 * n, -3, 6, 76, blue)
    if (t > 4.3)
      chip(c, '↑', 608, 39, 82, blue, white, 82)
  }, 960, mix(482, 302, move), 1 - move * 0.28, 1 - list)
  const names = ['项目和素材管理', 'Hobo 动画与本地制作', 'CosyVoice 配音']
  const refs = ['5bbb9a4', '21ba442', 'c1964c0']
  for (const [i, n] of names.entries()) {
    const y = mix(540, 302, list) + i * 161
    const x = mix(374, 143, scripts)
    const u = go(t, 6.7 + i * 0.49)
    const selected = go(t, 9.32 + i * 0.61, 0.38)
    show(c, u, () => {
      if (i)
        line(c, x, y - 161, x, y, blue, 5)
      dot(c, x, y, 22, blue)
      dot(c, x, y, 9, white)
      box(c, x + 60, y - 51, 903, 102, selected > 0.5
        ? sky
        : white, 18)
      label(c, refs[i], x + 96, y, 44, blue, 'left', 213, mono)
      label(c, n, x + 338, y, 47, ink, 'left', 579)
    })
  }
  show(c, list, () => label(c, '提交记录摘录', mix(374, 143, scripts), 813, 33, gray))
  for (const [i, n] of ['flash', 'hobo'].entries()) {
    show(c, go(t, 11.47 + i * 0.6), () => {
      const y = 182 + i * 363
      card(c, 1148, y, 630, 323)
      pic(c, s.images[n], 1174, y + 20, 274, 154, 14)
      label(c, i ? 'Hobo' : 'Flash Debug', 1476, y + 65, 39, ink)
      label(c, '文稿.md', 1476, y + 131, 36, blue)
      label(c, i ? '最近，我经常需要出差。' : '在平时开发的时候，', 1186, y + 222, 35, ink)
      label(c, i ? '为了方便，我一般就带一台轻薄本。' : '需要做埋点日志上报。', 1186, y + 274, 32, gray)
    })
  }
}
function blog(c: C, s: Frame) {
  const t = s.time
  bg(c, t)
  head(c, '01', '第一条视频', 'imba97.com/post/821')
  const p = go(t, 2.66, 1.34)
  wrap(c, () => {
    card(c, -601, -320, 1202, 640)
    bar(c, -601, -320, 1202, 'imba97.com / post / 821')
    label(c, '一个随时启动的日志收集工具', -529, -112, 75, ink, 'left', 1067)
    box(c, -529, -34, 1035 * go(t, 0.56, 1.24), 11, blue, 6)
    for (let i = 0; i < 4; i++)box(c, -529, 56 + i * 56, [860, 777, 997, 515][i], 17, sky, 8)
  }, mix(960, 504, p), 523, 1 - p * 0.325, 1 - go(t, 6.59, 0.54))
  show(c, p, () => {
    const k = go(t, 6.59, 0.68)
    const x = mix(978, 352, k)
    const w = mix(844, 1216, k)
    card(c, x, 522 - w * 0.28125, w, w * 0.5625, ink, 22)
    pic(c, s.images.log, x, 522 - w * 0.28125, w, w * 0.5625, 22)
    wrap(c, () => pic(c, s.images.app, x, 522 - w * 0.28125, w, w * 0.5625, 22), 0, 0, 1, k)
  })
}
const draw: Draw = (c, s) => [start, series, commits, blog][Number(s.props.id) - 1](c, s)
export default draw
