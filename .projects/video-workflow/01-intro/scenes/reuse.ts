import type { C, Draw } from './kit.ts'
import { browser, codeBlock, connection, device, highlight, terminal } from '../../../tools/render/components/index.ts'
import { bg, blue, box, card, chip, go, head, ink, line, mid, mint, mix, mono, pic, show, step, white, wrap } from './kit.ts'

const source = highlight('const data = {\n  status: 200,\n  items: []\n}')
function demo(c: C, t: number) {
  const u = go(t, 0.23, 0.95)
  const slide = go(t, 5.8, 0.66)
  const dist = 468 + 161 * slide
  for (const i of [-1, 1]) {
    wrap(c, () => {
      device(c, { x: -211, y: -175, w: 422, h: 366 }, i === -1
        ? 'laptop'
        : 'monitor', () => {
        const n = go(t, i === 1
          ? 5.18
          : 3.45)
        mid(c, i === 1
          ? 'B'
          : 'A', 0, -57, 90, n ? mint : white)
        if (n > 0) {
          show(c, n, () => mid(c, i === -1
            ? '发送'
            : '收到', 0, 33, 41, white), 12)
        }
      })
      chip(c, i === -1
        ? '笔记本'
        : '开发机', 0, 243, 219, ink)
    }, 960 + i * dist, 520, 0.68 + 0.32 * u, u)
  }
  const p = go(t, 2.64, 0.8)
  const a = { x: 960 - dist + 247, y: 482 }
  const b = { x: 960 + dist - 247, y: 482 }
  wrap(c, () => {
    connection(c, a, b, go(t, 3.52, 1.85), blue, -170)
    const x = mix(a.x, b.x, go(t, 3.52, 1.85))
    const y = 482 - 85 * Math.sin(go(t, 3.52, 1.85) * Math.PI)
    show(c, go(t, 3.24) * (1 - go(t, 5.41)), () => chip(c, 'data', x, y - 89, 148, blue), 18)
  }, 0, 0, 1, p)
  const split = go(t, 6.6)
  show(c, split, () => {
    for (const [x, name] of [
      [331, 'device()'],
      [960, 'connection()'],
      [1589, 'device()'],
    ] as const) {
      mid(c, name, x, 229, 40, blue, 480, mono)
      line(c, x, 267, x, 306, blue, 4)
    }
  })
}
const draw: Draw = (c, s) => {
  const t = s.time
  bg(c, t)
  head(c, '04', '把画面拆成组件', 'render / components')
  const cut = go(t, 5.06, 0.72)
  if (cut < 1) {
    for (const [i, n] of ['code', 'sign'].entries()) {
      const enter = go(t, 0.13 + i * 0.45, 0.6)
      const out = go(t, 3.06, 0.7)
      const x = mix(510 + i * 900, 449 + i * 1022, out)
      show(c, enter * (1 - cut), () => {
        card(c, x - 411, 239, 822, 460)
        pic(c, s.images[n], x - 411, 239, 822, 460, 24)
        mid(c, ['Flash Debug', 'Hobo'][i], x, 781, 51, ink)
      })
    }
    show(c, go(t, 3.4) * (1 - cut), () => mid(c, '+', 960, 464, 87, blue))
  }
  if (t >= 5) {
    const change = go(t, 15.2, 0.56)
    show(c, 1 - change, () => {
      chip(c, '本期重绘示例', 960, 872, 290)
      demo(c, t - 5.1)
    })
    show(c, change, () => {
      const a = go(t, 17.17)
      const b = go(t, 18.28)
      wrap(c, () => {
        terminal(c, { x: 0, y: 0, w: 731, h: 308 }, ['$ npx flash-debug', 'Inspector ready'], { title: '终端', fontSize: 41, cursor: t % 1 < 0.55 })
      }, mix(579, 132, a), mix(348, 211, a))
      show(c, a, () => browser(c, { x: 133, y: 561, w: 731, h: 315 }, 'localhost', () => {
        box(c, 141, 642, 715 * step(t, 17.5, 1.3), 219, blue, 19)
        mid(c, 'Flash Debug', 498, 744, 66, white)
      }))
      show(c, b, () => codeBlock(c, { x: 929, y: 211, w: 848, h: 665 }, source, {
        title: '代码高亮',
        fontSize: 61,
        highlight: [2 + Math.floor(step(t, 18.85, 1.4) * 1.95)],
      }))
    })
  }
}
export default draw
