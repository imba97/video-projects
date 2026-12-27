import type { C, Draw, Frame } from './kit.ts'
import { bg, blue, box, card, chip, cut, fire, focus, go, head, ink, label, line, mid, mint, mix, mono, pic, show, step, white, wrap } from './kit.ts'
import { signed, yellow } from './sign.ts'

function terminal(c: C, s: Frame) {
  const t = s.time
  const open = go(t, 3.47, 0.89)
  const reveal = go(t, 10.4, 0.73)
  box(c, 0, 0, 1920, 1080, '#fff4dc')
  if (t > 10.48)
    yellow(c)
  if (reveal < 1) {
    const k = 1 + 0.15 * go(t, 6.98, 1.44)
    wrap(c, () => {
      pic(c, s.images.git, -804, -452, 1608, 905, 24)
      if (t < 8)
        box(c, -696, -80, 951, 208, '#15233b')
      focus(c, -688, -81, 933, 59, go(t, 8.1), fire)
    }, 960 + 80 * (k - 1), 544 + 30 * (k - 1), k, open * (1 - reveal))
    show(c, go(t, 4.16) * (1 - go(t, 7.42)), () => chip(c, '提交后，检查签名', 965, 804, 462, ink))
    wrap(c, () => pic(c, s.images.hobo, -686, -386, 1372, 772, 24), 960, 552, 1.02 - open * 0.18, 1 - open)
  }
  show(c, reveal, () => {
    mid(c, '签名验证通过', 960, 235, 62, ink)
    signed(c, 0.52, go(t, 11, 0.67), go(t, 11.49, 0.67))
    const p = go(t, 12.61)
    line(c, 599, 512, 599 + 718 * p, 512, ink, 6)
    box(c, 880, 436, 160, 152, '#ff7947', 40, ink, 6)
    mid(c, '?', 960, 516, 109, ink)
    focus(c, 328, 521, 224, 214, go(t, 14.42), fire)
  })
}
function animate(c: C, t: number) {
  yellow(c)
  label(c, 'GPG   /   SIGNING', 1800, 79, 33, ink, 'right', 650, mono)
  const p = go(t, 3.29, 0.78)
  show(c, 1 - p, () => {
    mid(c, 'Motion Canvas', 960, 313, 125, ink)
    card(c, 305, 479, 1310, 306, ink)
    label(c, 'request.position([340, -47])', 399, 566, 52, white, 'left', 1150, mono)
    label(c, 'request.x(-348, 1.99, easeInOutCubic)', 399, 658, 52, mint, 'left', 1150, mono)
    const x = mix(1472, 440, go(t, 1.48, 1.99))
    line(c, 440, 729, 1472, 729, '#47597c', 5)
    box(c, x - 36, 716, 72, 26, fire, 9)
  })
  const clock = t < 7.16
    ? mix(0.42, 1.29, step(t, 4.91, 2.25))
    : t < 9.4
      ? mix(1.3, 3.7, step(t, 7.16, 2.24))
      : t < 10.47
        ? mix(3.7, 4.61, step(t, 9.4, 1.07))
        : 4.61 + (t - 10.47) * 1.6
  show(c, p, () => {
    mid(c, '远程提交，本机签名', 960, 233, 74, ink)
    signed(c, clock, go(t, 3.47, 0.67), go(t, 5.43, 0.64))
    const a = go(t, 12.1, 0.71)
    focus(c, 328, 521, 224, 214, a, fire)
    const current = t < 5.7
      ? '笔记本'
      : t < 7.2
        ? '开发机'
        : t < 9.32
          ? '远端发来签名请求'
          : t < 10.48
            ? '本机签名'
            : t < 12
              ? '把签名结果传回去'
              : '私钥一直留在本机'
    chip(c, current, 960, 850, 510, ink, t < 12
      ? white
      : mint, 78)
  })
}
function compose(c: C, s: Frame) {
  const t = s.time
  bg(c, t)
  head(c, '03', '本地合成', 'Hobo   /   FFmpeg')
  const u = go(t, 7.56, 1.23)
  const k = go(t, 1.28, 0.87)
  const x = mix(960, 557, k) - u * 210
  const w = mix(1240, 814, k)
  wrap(c, () => {
    card(c, x - w / 2, 224, w, w * 9 / 16)
    pic(c, s.images.sign, x - w / 2, 224, w, w * 9 / 16, 22)
  }, 0, 0, 1, 1 - u)
  show(c, k * (1 - u), () => {
    const labels = ['本地画面', '花生配音', '花生字幕']
    for (const [i, n] of labels.entries()) {
      show(c, go(t, [1.37, 3.58, 4.78][i]), () => {
        const y = 295 + i * 162
        label(c, n, 1045, y, 38, ink)
        box(c, 1237, y - 55, 543, 110, ink, 13)
        if (!i) {
          for (let j = 0; j < 4; j++) {
            pic(c, s.images[j % 2
              ? 'git'
              : 'sign'], 1247 + 132 * j, y - 45, 126, 90, 8)
          }
        }
        if (i === 1) {
          for (let j = 0; j < 80; j++) {
            const h = 7 + 67 * Math.abs(Math.sin(j * 9) * Math.cos(j * 0.24))
            box(c, 1250 + j * 6.45, y - h / 2, 4, h, mint, 2)
          }
        }
        if (i === 2)
          mid(c, '私钥留在本机', 1509, y, 40, white)
      })
    }
    const pos = 1241 + 524 * step(t, 2, 5.53)
    line(c, pos, 205, pos, 698, fire, 5)
  })
  show(c, u, () => {
    const a = go(t, 9.44, 0.94)
    wrap(c, () => {
      cut(c, -636, -358, 1272, 716, 29, () => pic(c, s.images.git, -636, -358, 1272, 716))
      box(c, -624, 313, 1248 * step(t, 8.5, 3.83), 10, blue, 5)
    }, 960, 487, 0.63 + 0.37 * a)
    chip(c, 'FFmpeg    /    Hobo.mp4', 960, 861, 659, blue, white, 83)
  })
}
const draw: Draw = (c, s) => {
  if (s.props.id === '14')
    terminal(c, s)
  else if (s.props.id === '15')
    animate(c, s.time)
  else compose(c, s)
}
export default draw
