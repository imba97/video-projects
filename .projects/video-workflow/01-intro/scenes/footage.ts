import type { C, Draw, Frame } from './kit.ts'
import { bar, bg, blue, box, card, chip, cursor, cut, dot, fire, focus, go, head, ink, label, line, mid, mint, mix, mono, pic, show, step, white, wrap } from './kit.ts'

function plan(c: C, s: Frame) {
  const t = s.time
  bg(c, t, true)
  const next = go(t, 11.81, 0.77)
  const request = go(t, 18.9, 0.7)
  head(c, '02', '把操作录下来', 'Flash Debug   /   录屏', true)
  if (next < 1) {
    wrap(c, () => {
      const k = go(t, 2.52, 1.13)
      const w = mix(1214, 1604, k)
      const y = mix(490, 472, k)
      pic(c, s.images.bug, 960 - w / 2, y - 291, w, 582, 23)
      const ts = [4.54, 6.38, 7.44, 8.59]
      for (const [i, name] of ['前端报错', '筛选来源', '搜索接口', '查看响应'].entries()) {
        const x = 330 + i * 419
        const a = go(t, ts[i])
        show(c, a, () => {
          if (i)
            line(c, x - 279, 829, x - 146, 829, '#7e99ff')
          chip(c, name, x, 829, 289, i === 0
            ? fire
            : mint, ink, 83)
        })
      }
      const p = step(t, 9.29, 2.45)
      if (p > 0)
        cursor(c, 339 + 1252 * p, 871 - 29 * Math.sin(p * 3 * Math.PI), 0, 0.77)
    }, 0, -30 * next, 1, 1 - next)
  }
  if (next > 0) {
    show(c, next, () => {
      const r = go(t, 19.18, 0.95)
      const w = mix(1038, 1532, r)
      card(c, 960 - w / 2, 222, w, 247)
      label(c, 'Codex', 1032 - w / 2, 285, 36, blue)
      const str = '先按这个分镜把这四组素材补录一下，录完我先看看。'
      const q = step(t, 19.18, 3.13)
      label(c, request < 0.5
        ? '帮我录一下这段操作。'
        : str.slice(0, Math.floor(q * str.length)), 1032 - w / 2, 376, 58, ink, 'left', w - 146)
      if (!r) {
        const a = go(t, 13.11, 0.8)
        show(c, a, () => {
          pic(c, s.images.bug, 601, 495, 718, 402, 19)
          chip(c, 'REC', 698, 559, 149, fire, ink)
          dot(c, 655, 559, 7 + Math.sin(t * 8) * 3, ink)
        })
      }
      for (const [i, name] of ['长列表', '筛选与搜索', '多种格式', '多选复制'].entries()) {
        const x = 145 + i * 418
        show(c, go(t, 19.17 + i * 0.31), () => {
          pic(c, s.images['ABCD'[i]], x, 550, 380, 214, 16)
          mid(c, `${'ABCD'[i]}   ${name}`, x + 190, 835, 37, i === 1
            ? mint
            : white)
          if (i === 1)
            focus(c, x - 8, 542, 396, 230, go(t, 21.36), mint)
        })
      }
      show(c, go(t, 21.43), () => cursor(c, mix(1310, 804, go(t, 21.56, 0.8)), 706, step(t, 22.46, 0.5)))
      const z = go(t, 23.14, 1.36)
      if (z)
        pic(c, s.images.B, mix(563, 0, z), mix(550, 0, z), mix(380, 1920, z), mix(214, 1080, z), 16 * (1 - z))
    })
  }
}
function script(c: C, s: Frame) {
  const t = s.time
  bg(c, t)
  head(c, '02', '脚本控制浏览器', 'list.ts   /   录制脚本摘录')
  const p = go(t, 1.96, 0.94)
  const q = go(t, 6.04, 1.34)
  const x = mix(323, 96, p)
  wrap(c, () => {
    card(c, x, 249, 1254, 555, ink)
    bar(c, x, 249, 1254, 'list.ts', true)
    const rows = ['await ptr.click(filter(\'web\'),.35)', 'await page.keyboard.type(\'/api/products\',{delay:152})', 'await ptr.click(row(\'商品列表响应\'),.58,true)']
    for (const [i, str] of rows.entries()) {
      show(c, go(t, 0.34 + i * 0.37), () => {
        label(c, str, x + 68, 424 + i * 130, 39, i ? white : mint, 'left', 1110, mono)
      })
    }
  }, 0, 0, 1 - p * 0.25, 1 - q)
  const w = mix(775, 1920, q)
  show(c, p, () => {
    const y = 540 - w * 9 / 32
    const start = mix(1053, 0, q)
    pic(c, s.images.log, start, y, w, w * 0.5625, 22 * (1 - q))
    if (q < 0.96)
      chip(c, '录屏节选', start + 176, y + 68, 227, fire, ink)
    cursor(c, start + mix(0.6, 0.083, go(t, 4.67, 2.98)) * w, y + w * mix(0.31, 0.23, go(t, 4.67, 2.98)), 0, 0.73)
  })
}
function raw(c: C, s: Frame) {
  const t = s.time
  bg(c, t, true)
  head(c, '02', '找到同一秒的响应', 'B   /   录屏节选', true)
  if (t < 2.85) {
    const a = go(t, 0.19, 0.72)
    const n = Math.round(step(t, 0.91, 1.84) * 22)
    const y = mix(0, 248, a)
    const k = mix(1, 1.66, a)
    const down = go(t, 1.82, 0.62)
    cut(c, 0, y * 0.72, 1920, 1080 - y * 1.32, 0, () => {
      const top = mix(80, 54 - 648 * down, a)
      c.drawImage(s.images.log, 0, top - 80 * k, 1920 * k, 1080 * k)
      c.drawImage(s.images[`web${n}`], 0, top, 760 * k, 910 * k)
    })
    show(c, a, () => {
      box(c, 1196, 179, 724, 775, ink)
      chip(c, 'Web', 1541, 431, 362, mint, ink, 101)
      show(c, go(t, 1.96), () => chip(c, 'Error', 1541, 625, 362, fire, ink, 101))
    })
  }
  else if (t < 6.69) {
    const n = Math.round(step(t, 3.08, 1.61) * 18)
    const z = go(t, 5.38, 0.74)
    const k = mix(1.49, 2.34, z)
    const x = mix(96, 27, z)
    const y = mix(203, -122, z)
    cut(c, 88, 192, 1744, 619, 27, () => {
      c.drawImage(s.images[`search${n}`], x, y, k * 1160, k * 394)
      focus(c, x + 59 * k, y + 308 * k, 821 * k, 54 * k, go(t, 4.45) * (1 - z), mint)
      focus(c, x + 57 * k, y + 310 * k, 118 * k, 53 * k, z, fire)
    })
    show(c, z, () => chip(c, '10:16:21', 960, 833, 413, fire, ink, 89))
  }
  else if (t < 8.56) {
    const n = Math.round(mix(10, 15, step(t, 6.8, 1.44)))
    cut(c, 80, 190, 1760, 687, 28, () => {
      c.drawImage(s.images[`resp${n}`], -618, -600, 3234, 1819)
      focus(c, 97, 435, 1466, 125, go(t, 6.84), mint)
    })
  }
  else {
    const a = go(t, 9.49, 1.05)
    const size = mix(1920, 995, a)
    const left = 960 - size / 2
    pic(c, s.images.json, left, mix(0, 158, a), size, size * 9 / 16, 21 * a)
    show(c, a, () => {
      for (let i = 0; i < 10; i++) {
        const x = 179 + i * 157
        pic(c, s.images[[
          'web6',
          'web20',
          'error',
          'search5',
          'search12',
          'search16',
          'resp12',
          'resp15',
          'json',
          'json',
        ][i]], x, 754, 152, 101, 10)
      }
      const pos = 183 + 1556 * step(t, 10.02, 3.28)
      focus(c, 169, 746, 1585, 118, 1, mint)
      line(c, pos, 727, pos, 889, fire, 6)
    })
  }
}
function mark(c: C, s: Frame) {
  const t = s.time
  const p = go(t, 1.64, 1.9)
  bg(c, t, true)
  const size = mix(995, 1920, p)
  pic(c, s.images.json, 960 - size / 2, mix(158, 0, p), size, size * 9 / 16, 21)
  show(c, 1 - p, () => chip(c, '原始录屏', 960, 817, 307, white, ink, 82))
  if (p > 0) {
    wrap(c, () => {
      pic(c, s.images.code, 0, 0, 1920)
      const a = go(t, 8.21, 0.73)
      const on = go(t, 4.66, 0.46)
      const y = mix(495, 562, a)
      const w = mix(631, 434, a)
      focus(c, 331, y, w, 72, on, a < 0.5
        ? mint
        : fire)
      cursor(c, mix(1366, 364 + w, go(t, 3.83, 0.98)), y + 39, 0, 0.8)
      show(c, go(t, 9.14), () => chip(c, 'items: null', 1418, 600, 443, fire, ink, 100))
    }, 0, 0, 1, p)
  }
}
const draw: Draw = (c, s) => [plan, script, raw, mark][Number(s.props.id) - 7](c, s)
export default draw
