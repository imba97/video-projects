import type { C, Draw, Frame } from './kit.ts'
import { bar, bg, blue, box, card, chip, cursor, cut, dot, fire, focus, go, gray, head, ink, label, line, mid, mint, mix, mono, pic, route, show, sky, step, white, wrap } from './kit.ts'

function bridge(c: C, t: number) {
  const p = go(t, 2.17, 0.83)
  const q = go(t, 3.97, 0.81)
  const x = 960 + 607 * p
  card(c, x - 222, 372, 444, 269, white)
  dot(c, x, 451, 43, fire)
  mid(c, '花生 AI', x, 560, 65, ink)
  show(c, p, () => {
    card(c, 728, 372, 464, 269, ink)
    mid(c, '> hs', 960, 464, 78, mint, 437, mono)
    mid(c, '花生 CLI', 960, 568, 46, white)
  })
  show(c, q, () => {
    card(c, 131, 372, 444, 269, blue)
    mid(c, 'Codex', 353, 513, 76, white)
  })
  route(c, 590, 514, 708, t - 4.36)
  route(c, 1214, 514, 1320, t - 5.28)
}
function story(c: C, s: Frame) {
  const t = s.time
  bg(c, t)
  head(c, '01', '从一篇博客开始', 'Flash Debug   /   文稿.md')
  const a = go(t, 6.06, 0.73)
  wrap(c, () => bridge(c, t), 0, -90 * a, 1, 1 - a)
  const b = go(t, 11.07, 1.05)
  if (a > 0) {
    wrap(c, () => {
      for (const [i, n] of ['imba97.com/post/821', 'github.com/flash-debug-js'].entries()) {
        show(c, go(t, 6.42 + 0.67 * i), () => {
          card(c, 111, 288 + 210 * i, 864, 163)
          chip(c, i ? '项目' : '博客', 210, 370 + 210 * i, 141, sky, blue)
          label(c, n, 307, 370 + 210 * i, 45, ink, 'left', 629, mono)
        })
      }
      route(c, 1009, 478, 1226, t - 8.25)
      show(c, go(t, 8.55), () => {
        card(c, 1268, 260, 506, 448, ink)
        mid(c, 'Codex', 1521, 358, 65, white)
        for (let i = 0; i < 4; i++)box(c, 1341, 454 + 51 * i, [345, 257, 294, 172][i] * go(t, 9.08 + i * 0.29), 17, mint, 9)
      })
    }, 0, -98 * b, 1, 1 - b)
  }
  const p = go(t, 16.04, 1.02)
  const x = mix(429, 105, p)
  if (b > 0) {
    show(c, b, () => {
      card(c, x, 216, 1062, 550)
      bar(c, x, 216, 1062, '文稿.md')
      const rows = [
        '真出了问题，翻开日志一看，',
        '就四个字——请求成功。',
        '我知道它成功了。',
        '它到底给我回了个啥呀？',
      ]
      for (const [i, n] of rows.entries()) {
        const y = 386 + i * 97
        if (i === 1)
          box(c, x + 381, y - 44, 249 * go(t, 15.84), 89, sky, 13)
        show(c, go(t, 11.22 + 0.3 * i), () => label(c, n, x + 89, y, 50, i === 1
          ? blue
          : ink))
      }
      show(c, go(t, 12.48) * (1 - p), () => {
        chip(c, '改成平时说话的语气', x + 558, 852, 534, ink, white, 78)
        cursor(c, x + 858 - 217 * go(t, 13.06, 1.38), 680, step(t, 14.27, 0.5))
      })
    })
  }
  show(c, p, () => {
    route(c, 1118, 481, 1271, t - 16.6)
    card(c, 1305, 257, 503, 470, ink)
    mid(c, '分镜 03', 1556, 343, 41, sky)
    const q = go(t, 17.47, 0.8)
    for (let i = 0; i < 4; i++) {
      wrap(c, () => {
        label(c, 'GET   /api/products', 1364, 424 + i * 64, 35, white, 'left', 428, mono)
      }, 0, 0, 1, 1 - q)
    }
    show(c, q, () => chip(c, '✓   请求成功', 1555, 515, 382, mint, ink, 86))
    show(c, go(t, 18.44), () => mid(c, '只留这一条', 1555, 652, 38, white))
  })
}
function timeline(c: C, t: number) {
  bg(c, t)
  head(c, '01', '从文稿到配音', '花生 AI    /    轨道示意')
  const p = go(t, 1.52, 0.89)
  const track = go(t, 10.06, 1.23)
  card(c, 154, 232, 1612, 597)
  const y = mix(487, 346, p)
  chip(c, '文稿', 331, y, 204, blue)
  label(c, '真出了问题，翻开日志一看，就四个字——请求成功。', 515, y, 47, ink, 'left', 1159)
  show(c, p, () => {
    line(c, 234, 436, 1687, 436, sky)
    mid(c, '配音', 330, 533, 44, gray)
    mid(c, '字幕', 330, 701, 44, gray)
    box(c, 508, 476, 1146, 113, ink, 17)
    const q = step(t, 2.71, 3.27)
    for (let i = 0; i < 132; i++) {
      const h = 9 + 76 * Math.abs(Math.sin(i * 0.8) * Math.cos(i * 0.21))
      box(c, 534 + i * 8.35, 532 - h / 2, 5, h, i < q * 132
        ? mint
        : gray, 2)
    }
    for (const [i, n] of ['真出了问题', '翻开日志一看', '就四个字', '请求成功'].entries()) {
      show(c, go(t, 3.79 + i * 0.51), () => {
        box(c, 507 + i * 289, 649, 277, 100, sky, 13)
        mid(c, n, 645 + i * 289, 699, 35, blue, 261)
      })
    }
    const x = 530 + 1102 * step(t, 5.1, 4.83)
    line(c, x, 456, x, 766, fire, 6)
  })
  if (track) {
    wrap(c, () => {
      card(c, 151, 218, 1615, 620, ink)
      mid(c, 'Codex 制作画面', 960, 363, 74, white)
      for (let i = 0; i < 3; i++) {
        const x = 261 + i * 480
        show(c, go(t, 10.66 + i * 0.24), () => {
          box(c, x, 475, 436, 233, blue, 22)
          mid(c, `0${i + 1}`, x + 219, 585, 83, white, 311, mono)
        })
      }
    }, 0, 206 * (1 - track), 1, track)
  }
}
function swap(c: C, s: Frame) {
  const t = s.time
  bg(c, t)
  head(c, '02', 'Codex 制作的分镜', 'Flash Debug    /    30 镜')
  const p = go(t, 0.87, 2.15)
  const z = go(t, 5.8, 0.88)
  const w = 1070
  const h = w * 1080 / 1920 * 6 / 5
  const top = 182
  const x = 960 - w / 2
  show(c, p * (1 - z), () => {
    pic(c, s.images.grid, x, top, w, h, 9)
    const y = top + 3 * h / 6
    focus(c, x + 2 * w / 5, y, w / 5, h / 6, 1, fire)
    show(c, go(t, 3.18), () => {
      chip(c, '第 18 镜', 1696, y + 56, 260, ink)
      line(c, 1071, y + 56, 1560, y + 56, blue)
      chip(c, '花生导出', 1696, 804, 260, blue)
    })
  })
  if (p < 1)
    pic(c, s.images.nil, mix(0, x + 2 * w / 5, p), mix(0, top + h / 2, p), mix(1920, w / 5, p), mix(1080, h / 6, p))
  show(c, z, () => {
    const i = t < 8.46
      ? 0
      : t < 10.39
        ? 1
        : 2
    const img = s.images[['trace', 'nil', 'after'][i]]
    const k = 1 + 0.05 * step(t, [6.2, 8.46, 10.39][i], 2)
    cut(c, 324, 182, 1272, 715, 22, () => pic(c, img, 960 - 636 * k, 540 - 358 * k, 1272 * k))
    chip(c, `镜 ${17 + i}`, 191, 244, 172, blue)
    for (let j = 0; j < 3; j++) {
      box(c, 126, 335 + j * 73, 126, 53, j === i
        ? blue
        : sky, 9)
    }
  })
}
const draw: Draw = (c, s) => {
  if (s.props.id === '05')
    story(c, s)
  else if (s.props.id === '06')
    timeline(c, s.time)
  else swap(c, s)
}
export default draw
