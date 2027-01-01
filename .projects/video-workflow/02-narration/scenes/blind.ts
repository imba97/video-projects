import type { C } from '../../01-intro/scenes/kit.ts'
import { blue, box, card, cut, go, gray, ink, label, line, mid, mint, mix, sky, white, wrap } from '../../01-intro/scenes/kit.ts'
import { appear, bars, tile, title } from './graphics.ts'

function pointer(c: C, x: number, y: number, click = 0) {
  wrap(c, () => {
    const path = new Path2D('M0 0L4 66L21 49L37 79L53 71L36 41L60 39Z')
    c.strokeStyle = white
    c.lineWidth = 9
    c.stroke(path)
    c.fillStyle = ink
    c.fill(path)
  }, x, y, 1 - 0.2 * click)
}
// Source coordinates are in the original 1416 px screenshots.
function page(c: C, image: HTMLImageElement, sx: number, sy: number, zoom: number, x = 960, y = 489, w = 1590, h = 812) {
  card(c, x - w / 2, y - h / 2, w, h, white, 32)
  cut(c, x - w / 2, y - h / 2, w, h, 32, () => {
    c.drawImage(image, x - sx * zoom, y - sy * zoom, image.width * zoom, image.height * zoom)
  })
}
export function blind(c: C, n: number, t: number, img: Record<string, HTMLImageElement>) {
  if (n === 5) {
    const p = go(t, 0, 0.65)
    wrap(c, () => page(c, img.first, 708, 388 + 50 * go(t, 0.6, 2.3), 1.14), 0, 90 * (1 - p), 1, p)
  }
  else if (n === 6) {
    const shuffle = go(t, 6.8, 0.76)
    const level = go(t, 5.48, 0.85)
    const web = go(t, 8.18, 0.46)
    wrap(c, () => {
      mid(c, '同一段稿子', 960, 179, 80)
      for (let i = 0; i < 3; i++) {
        const x = 421 + 539 * i
        const enter = go(t, [1.53, 2.65, 3.8][i], 0.48)
        const joined = 1 - Math.abs(shuffle * 2 - 1)
        const width = 448
        wrap(c, () => {
          card(c, -width / 2, -185, width, 370, ink)
          mid(c, shuffle > 0.5
            ? 'ABC'[i]
            : ['阿里百炼', 'MiniMax HD', 'MiniMax Turbo'][i], 0, -83, 49, white)
          bars(c, 1 + i, 0.17, 2.09, -181, 55, 362, 145 * mix([0.3, 1.2, 0.66][i], 1, level), mint, 52)
        }, mix(x, 960, joined), 558 + (1 - enter) * 44, 1 - 0.13 * joined, enter * (1 - 0.98 * joined))
      }
      appear(c, t, 5.44, () => mid(c, shuffle > 0.5
        ? '随机排序'
        : '统一响度', 960, 848, 49, blue))
    }, 0, -30 * web, 1, 1 - web)
    wrap(c, () => page(c, img.first, 708, 623, 1.14), 0, 25 * (1 - web), 1, web)
  }
  else if (n === 7 || n === 8) {
    const k = n === 7
      ? go(t, 0, 0.64)
      : go(t, 0, 0.56)
    const stops = [0.38, 1.49, 2.25, 3.08]
    const pos = stops.reduce((v, at, i) => v + (i
      ? 249 * go(t, at - 0.13, 0.27)
      : 0), 327)
    const focus = k * (1 - go(t, 4.23, 0.58))
    const z = n === 7
      ? mix(1.14, 1.32, k)
      : mix(1.32, 1.49, k) + focus * 1.24
    const sx = n === 7
      ? mix(708, 623, k)
      : mix(mix(623, 699, k), pos, focus)
    const sy = n === 7
      ? mix(623, 551, k) + 253 * go(t, 2.98, 1.08)
      : mix(804, 473, k)
    const playing = n === 8 || t >= 2.75
    page(c, playing ? img.playing : img.first, sx, sy, z, 960, 489, 1590, n === 7
      ? 812
      : 812 - k * 350)
    const x = (u: number) => 960 + (u - sx) * z
    const y = (v: number) => 489 + (v - sy) * z
    if (n === 7) {
      const a = go(t, 1.98, 0.72)
      const b = go(t, 2.94, 0.47)
      const d = go(t, 3.68, 0.54)
      const py = 353 + 147 * a + 242 * b + 242 * d
      const px = 172 - 19 * a + Math.sin(a * Math.PI) * 95
      pointer(c, x(px), y(py), Math.max(0, 1 - Math.abs(t - 2.75) * 7))
    }
    else {
      const current = Math.max(0, stops.filter(at => t >= at).length - 1)
      const names = ['音色像不像我', '语气', '停顿', '英文发音']
      wrap(c, () => mid(c, t > 4.32
        ? '分开打分'
        : names[current], 960, 156, 73, blue), 0, 0, 1, k)
      wrap(c, () => box(c, x(pos - 120), y(419), 240 * z, 111 * z, '#174fff0f', 16, blue, 5), 0, 0, 1, k * (1 - go(t, 4.45, 0.3)))
    }
  }
  else if (n === 9) {
    const flip = go(t, 1.48, 0.64)
    mid(c, '第一轮', 960, 203, 53, gray)
    wrap(c, () => {
      c.scale(Math.abs(Math.cos(Math.PI * flip)), 1)
      card(c, -445, -194, 890, 388, flip > 0.5
        ? ink
        : blue, 46)
      mid(c, flip > 0.5
        ? 'MiniMax HD'
        : 'A', 0, 0, flip > 0.5
        ? 113
        : 178, flip > 0.5
        ? mint
        : white)
    }, 960, 500)
  }
  else if (n === 10) {
    const reveal = go(t, 3.2, 0.7)
    const h = 836
    const center = 1078 - 396 * reveal
    const scroll = 879 + 68 * go(t, 0.45, 2.58)
    page(c, img.second, 708, scroll, 0.668, center, 485, 940, h)
    for (let i = 0; i < 5; i++) {
      const y = 485 + (472 + 242 * i - scroll) * 0.668
      const x = center - 557
      appear(c, t, 0.18 + i * 0.34, () => {
        box(c, x - 57, y - 48, 114, 96, sky, 21)
        mid(c, 'ABCDE'[i], x, y, 58, blue)
      })
    }
    wrap(c, () => {
      card(c, 1120, 160, 676, 650, ink, 38)
      mid(c, 'MiniMax HD', 1458, 280, 70, white)
      line(c, 1190, 362, 1726, 362, '#395171')
      ;['语速', '情绪'].forEach((s, i) => {
        label(c, s, 1195, 466 + i * 131, 48, sky)
        appear(c, t, 3.77 + 0.97 * i, () => label(c, i ? '自动' : '1.2 ×', 1722, 466 + i * 131, 69, mint, 'right'))
      })
      appear(c, t, 5.04, () => mid(c, '✓   设为默认', 1458, 733, 43, white))
    }, 55 * (1 - reveal), 0, 1, reveal)
  }
  else if (n === 11) {
    const p = go(t, 4.2, 0.64)
    wrap(c, () => {
      mid(c, '同一段试听稿', 960, 218, 80)
      for (const i of [0, 1]) {
        const x = mix(i ? 1340 : 580, 960, p)
        line(c, 960, 332, x, 458, blue, 5)
        tile(c, x, 537, 608, i ? '新模型' : 'MiniMax HD', !i)
        appear(c, t, i ? 2 : 0, () => bars(c, 1, 0.15, 2.12, x - 260, 725, 520, 122, blue))
      }
    }, 0, 0, 1, 1 - p)
    wrap(c, () => page(c, img.first, 708, 510, 1.14), 0, 0, 1, p)
  }
  else {
    title(c, '两分钟测试稿')
    const lines = [
      '一刷新，东西全没了？',
      '二十条商品，一条都没少。',
      '虽然我们俩打开的是同一个页面……但是……',
      '这事儿是怎么发现的呢？',
      '这时候，两个页面上都有数据。',
      '那到底是哪一步出了问题？',
      '我把两个请求的参数放在一起……',
      '那我把这一行删了，再调一次接口。',
      '看到这儿……',
    ]
    card(c, 217, 207, 1486, 672)
    for (const [i, s] of lines.entries()) {
      const y = 263 + i * 70
      const on = (i === 7 && t > 5.35) || (i === 2 && t > 6.47)
      appear(c, t, 0.26 + i * 0.21, () => {
        if (on)
          box(c, 248, y - 31, 1424, 62, blue, 14)
        label(c, `0${i + 1}`, 297, y, 33, on ? white : gray)
        label(c, s, 430, y, 40, on ? white : ink)
        if (on) {
          label(c, i === 7
            ? '多音字'
            : '断句', 1616, y, 38, mint, 'right')
        }
      })
    }
  }
}
