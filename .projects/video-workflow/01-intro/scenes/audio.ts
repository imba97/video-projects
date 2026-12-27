import type { Draw } from './kit.ts'
import { device } from '../../../tools/render/components/index.ts'
import { bg, blue, box, card, chip, dot, fire, go, gray, head, ink, line, mid, mint, mix, mono, route, show, sky, step, white, wrap } from './kit.ts'

const draw: Draw = (c, s) => {
  const t = s.time
  const jump = go(t, 5.19, 0.74)
  const send = go(t, 12.02, 0.78)
  bg(c, t)
  head(c, '05', '配音和时间轴', jump > 0.5
    ? '阿里百炼    /    CosyVoice'
    : '花生 AI    /    旧流程')
  if (jump < 1) {
    wrap(c, () => {
      for (const [i, n] of ['文稿', '生成视频', '配音和字幕'].entries()) {
        const x = 356 + i * 597
        show(c, go(t, [0.17, 2.81, 3.82][i]), () => {
          card(c, x - 216, 347, 432, 280, i === 1
            ? ink
            : white)
          mid(c, n, x, 490, 61, i === 1
            ? white
            : ink)
          if (i)
            route(c, x - 354, 488, x - 242, t - [0, 2.62, 3.74][i])
        })
      }
      show(c, go(t, 3.63), () => chip(c, '花生 AI', 953, 719, 243, ink))
    }, 0, -150 * jump, 1, 1 - jump)
  }
  if (jump < 0.01)
    return
  const p = go(t, 8.62, 0.79)
  if (send < 1) {
    wrap(c, () => {
      const x = mix(960, 1247, p)
      mid(c, 'CosyVoice', x, 453, 119, ink)
      mid(c, '阿里百炼', x, 302, 48, blue)
      for (let i = 0; i < 59; i++) {
        const h = 12 + 123 * Math.abs(Math.cos(i * 0.34 + t * 2) * Math.sin(i * 1.21 - t * 7))
        box(c, x - 377 + 13 * i, 664 - h / 2, 8, h, blue, 5)
      }
      show(c, p, () => {
        device(c, { x: 287, y: 204, w: 324, h: 639 }, 'phone', () => {
          mid(c, '录音', 449, 348, 38, white)
          dot(c, 449, 713, 48, white)
          dot(c, 449, 713, 39, fire)
          for (let i = 0; i < 21; i++) {
            const h = 10 + 145 * Math.abs(Math.sin(i * 0.74 + t * 6) * Math.cos(i * 1.34))
            box(c, 330 + i * 11.5, 507 - h / 2, 7, h, mint, 4)
          }
        })
        route(c, 645, 476, 821, t - 10.57)
      })
      show(c, go(t, 11.08), () => chip(c, '我的音色', x, 833, 278))
    }, 0, 0, 1, jump * (1 - send))
  }
  if (send <= 0)
    return
  const samples = s.props.samples as number[]
  const times = s.props.times as number[]
  const text = '比如你现在听到的这句话'
  const reveal = go(t, 15.31, 0.58)
  const shift = go(t, 18.43, 0.69)
  show(c, send, () => {
    const y = mix(290, 516, shift)
    const dx = mix(136, 108, shift)
    for (const [i, ch] of [...text].entries()) {
      const x = 960 + (i - 5) * dx - 29 * shift
      const q = go(t, 15.47 + i * 0.18)
      if (shift < 1) {
        wrap(c, () => {
          box(c, x - 56, y - 59, 112, 119, q ? sky : white, 18)
          show(c, q, () => {
            line(c, x, 375, x, 489, blue, 3)
            mid(c, times[i].toFixed(2), x, 784, 37, blue, 128, mono)
          })
        }, 0, 0, 1, 1 - shift)
      }
      mid(c, ch, x, y, mix(66, 105, shift), shift > 0.45
        ? '#8a9bb4'
        : q ? blue : ink)
    }
    show(c, shift, () => mid(c, '。', 1579, 516, 103, '#8a9bb4'))
    show(c, go(t, 13.75) * (1 - shift), () => {
      card(c, 151, 477, 1618, 191, ink, 25)
      for (const [i, v] of samples.entries()) {
        const h = 7 + 144 * v
        box(c, 186 + i * 10, 572 - h / 2, 6, h, i / 155 < step(t, 14.12, 3.34)
          ? mint
          : gray, 3)
      }
    })
    show(c, reveal * (1 - shift), () => mid(c, '每个字的起点  /  镜内秒数', 960, 884, 34, gray))
  })
}
export default draw
