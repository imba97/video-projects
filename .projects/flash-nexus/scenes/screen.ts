import type { Pen } from './art.ts'
import { accent, amber, ease, grad, ink, layer, lift, path, rect, silver, stroke, text, traffic, white } from './art.ts'

export const images: Record<string, HTMLImageElement> = {}
export const example = 'demo.imba97.dev'
export const quick = '…trycloudflare.com'
export function marker(c: Pen, label: string, x = 640, y = 57) {
  const w = label.length * 20 + 48
  rect(c, x - w / 2, y - 17, w, 34, 4, '#252624', '#77756d')
  text(c, label, x, y - 1, 19, silver, w - 22, 600)
}
export function type(s: string, t: number, start: number, duration: number) {
  const progress = Math.min(1, Math.max(0, (t - start) / duration))
  return s.slice(0, Math.floor(s.length * progress))
}
export function cursor(c: Pen, x: number, y: number, t: number, tap: number, scale = 1) {
  const p = ease(t, tap, 0.45)
  const down = Math.sin(Math.PI * ease(t, tap - 0.06, 0.26))
  layer(c, x, y, scale, 1, () => {
    if (p > 0 && p < 1) {
      c.save()
      c.globalAlpha *= 1 - p
      const r = 12 + 40 * p
      rect(c, -r, -r, r * 2, r * 2, r, '#ff642447', accent, 4)
      c.restore()
    }
    layer(c, 0, 0, 1 - down * 0.17, 1, () => lift(c, () => path(c, 'M0 0L4 36L13 28L22 46L31 41L21 24L34 21Z', white, ink, 2.8), 9, 4))
  })
}
export function touch(c: Pen, x: number, y: number, t: number, tap: number, until = 1) {
  const p = ease(t, tap, 0.54)
  const down = Math.sin(Math.PI * ease(t, tap - 0.12, 0.34))
  layer(c, x, y, 1, until, () => {
    if (p > 0 && p < 1) {
      const r = 21 + 36 * p
      layer(c, 0, 0, 1, 1 - p, () => rect(c, -r, -r, r * 2, r * 2, r, '', accent, 4))
    }
    const r = 23 - down * 6
    rect(c, -r, -r, r * 2, r * 2, r, '#17181887', white, 3)
    rect(c, -9, -9, 18, 18, 9, '#ffffffde')
  })
}
function meals(c: Pen, name: string, x: number, y: number, w: number, h: number, r: number, swap = 1) {
  c.save()
  c.beginPath()
  c.roundRect(x, y, w, h, [0, 0, r, r])
  c.clip()
  const img = images[name]
  const ih = img.width * h / w
  c.drawImage(img, 0, (img.height - ih) / 2, img.width, ih, x, y, w, h)
  if (swap < 1) {
    const u = 1 - swap
    rect(c, x, y, w, h, 0, `rgba(255,249,234,${u})`)
    rect(c, x, y, w * swap, 5, 0, accent)
  }
  c.restore()
}
export function desktop(c: Pen, x: number, y: number, z: number, name = 'wide', selected = 0, swap = 1) {
  layer(c, x, y, z, 1, () => {
    lift(c, () => rect(c, -385, -235, 770, 470, 21, '#e6e4de', '#b9b7af', 3), 46, 27)
    traffic(c, -350, -204, 0.82)
    rect(c, -195, -222, 390, 38, 10, white)
    if (selected > 0)
      rect(c, -101, -218, 202 * selected, 30, 4, '#ffb880')
    text(c, 'localhost:5173', 0, -203, 23, ink, 310, 700)
    reload(c, 164, -204, 0.53)
    text(c, '•••', 341, -205, 23, ink)
    meals(c, name, -380, -172, 760, 402, 16, swap)
  })
}
export function mobile(c: Pen, x: number, y: number, z: number, name = 'narrow', url = quick, load = 1) {
  layer(c, x, y, z, 1, () => {
    lift(c, () => rect(c, -184, -290, 368, 580, 42, grad(c, -152, -245, 183, 220, '#d7d9d5', '#666a69', '#abaea9', '#454845')), 32, 18)
    rect(c, -181, -287, 362, 574, 39, '#0d0f10')
    rect(c, -170, -276, 340, 552, 30, '#eae8e1')
    text(c, '9:41', -119, -257, 16, ink)
    text(c, '5G', 133, -257, 16, ink)
    for (let i = 0; i < 4; i++)rect(c, 86 + i * 7, -248 - (5 + i * 4), 5, 5 + i * 4, 1, ink)
    rect(c, -45, -268, 90, 21, 11, ink)
    rect(c, -159, -236, 318, 36, 12, white)
    text(c, url, -10, -218, 20, ink, 251, 700)
    reload(c, 132, -218, 0.5)
    meals(c, name, -170, -192, 340, 459, 25, load)
    rect(c, -54, 257, 108, 6, 3, ink)
  })
}
export function headline(c: Pen, first: string, second: string, t: number, x = 89, when = 0.7, w = 586) {
  const p = ease(t, 0, 0.46)
  const q = ease(t, when, 0.43)
  layer(c, x, 267 + 28 * (1 - p), 1, p, () => text(c, first, 0, 0, 58, white, w, 750, 'left'))
  layer(c, x, 369 + 28 * (1 - q), 1, q, () => text(c, second, 0, 0, 66, accent, w, 800, 'left'))
}
export function message(c: Pen, x: number, y: number, s: string, me: boolean, p: number, maxWidth = 570) {
  const isUrl = s.includes('.')
  const size = isUrl ? 33 : 32
  const w = Math.min(maxWidth, s.length * (isUrl ? 18 : 32) + 68)
  layer(c, x + (me
    ? -w
    : 0), y + (1 - p) * 24, 0.935 + 0.065 * p, p, () => {
    lift(c, () => rect(c, 0, -37, w, 74, 14, me ? accent : '#353939', me ? '' : '#656967', 1.6), 15, 7, '#00000030')
    const edge = me ? w : 0
    layer(c, edge, 9, 1, 1, () => {
      c.scale(me
        ? 1
        : -1, 1)
      path(c, 'M-4 -4L11 14H-4Z', me ? accent : '#353939')
    })
    text(c, s, w / 2, 0, size, me ? ink : white, w - 36, 700)
    if (isUrl)
      stroke(c, 25, 21, w - 25, 21, ink, 1.6)
  })
}
export function editor(c: Pen, x: number, y: number, w: number, title: string, lines: string[], t: number, delay: number, duration: number) {
  const h = 139 + lines.length * 53
  lift(c, () => rect(c, x, y, w, h, 10, '#202223', '#666863', 2))
  text(c, title, x + 32, y + 39, 27, accent, w - 100, 800, 'left')
  stroke(c, x + 26, y + 70, x + w - 26, y + 70, '#494b4a', 2)
  const letters = type(lines.join(''), t, delay, duration).length
  let remaining = letters
  for (const [i, line] of lines.entries()) {
    const content = line.slice(0, Math.max(0, remaining))
    const cursor = remaining >= 0 && remaining < line.length
      ? '▏'
      : ''
    text(c, content + cursor, x + 30, y + 113 + 53 * i, w > 770
      ? 46
      : 32, white, w - 54, 650, 'left')
    remaining -= line.length
  }
  const ready = ease(t, delay + duration - 0.06, 0.32)
  rect(c, x + 30, y + h - 26, (w - 60) * letters / lines.join('').length, 4, 1, ready > 0.5
    ? accent
    : amber)
}

export function reload(c: Pen, x: number, y: number, k: number) {
  layer(c, x, y, k, 1, () => {
    path(c, 'M14 4A15 15 0 1 1 11 -10', '', ink, 3.8)
    path(c, 'M1 -7L16 -4L16 -19Z', ink)
  })
}
export function wipe(c: Pen, p: number, outgoing: () => void, incoming: () => void) {
  const x = 1280 * (1 - p)
  if (p < 1) {
    c.save()
    c.beginPath()
    c.rect(0, 0, x, 625)
    c.clip()
    outgoing()
    c.restore()
  }
  if (p > 0) {
    c.save()
    c.beginPath()
    c.rect(x, 0, 1280 - x, 625)
    c.clip()
    incoming()
    c.restore()
  }
  if (p > 0 && p < 1)
    rect(c, x - 3, 0, 6, 624, 0, accent)
}
