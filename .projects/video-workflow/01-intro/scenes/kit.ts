import type { Frame } from '../../../tools/render/studio/frame.ts'

export type { Draw, Frame } from '../../../tools/render/studio/frame.ts'
export type C = CanvasRenderingContext2D
export const ink = '#111f3f'
export const blue = '#174fff'
export const gray = '#566985'
export const paper = '#f2f6fd'
export const sky = '#dce7ff'
export const mint = '#adffcf'
export const white = '#fff'
export const fire = '#ff7947'
export const mono = 'Consolas'
export const mix = (a: number, b: number, p: number) => a + (b - a) * p
export const step = (t: number, a = 0, d = 1) => Math.max(0, Math.min(1, (t - a) / d))
export function go(t: number, a = 0, d = 0.52) {
  const u = step(t, a, d)
  return u * u * (3 - 2 * u)
}
export function pop(t: number, a = 0, d = 0.5) {
  const u = step(t, a, d) - 1
  return 1 + 2.38 * u ** 3 + 1.38 * u * u
}
export function wrap(c: C, draw: () => void, x = 0, y = 0, k = 1, alpha = 1, r = 0) {
  if (alpha <= 0 || k <= 0)
    return
  c.save()
  c.translate(x, y)
  c.scale(k, k)
  if (r)
    c.rotate(r)
  c.globalAlpha *= Math.min(1, alpha)
  draw()
  c.restore()
}
export function show(c: C, p: number, draw: () => void, dy = 38) {
  wrap(c, draw, 0, (1 - p) * dy, 1, p)
}
export function box(c: C, x: number, y: number, w: number, h: number, color: string, r = 0, border = '', lw = 2) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  if (color) {
    c.fillStyle = color
    c.fill()
  }
  if (border) {
    c.strokeStyle = border
    c.lineWidth = lw
    c.stroke()
  }
}
export function cut(c: C, x: number, y: number, w: number, h: number, r: number, draw: () => void) {
  wrap(c, () => {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.clip()
    draw()
  })
}
export function card(c: C, x: number, y: number, w: number, h: number, color = white, r = 32) {
  wrap(c, () => {
    c.shadowColor = '#0d2b6325'
    c.shadowBlur = 36
    c.shadowOffsetY = 14
    box(c, x, y, w, h, color, r)
  })
}
export function dot(c: C, x: number, y: number, r: number, color: string) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}
export function line(c: C, x: number, y: number, a: number, b: number, color = sky, width = 4) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(a, b)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
export function label(c: C, str: string, x: number, y: number, size = 48, color = ink, align: CanvasTextAlign = 'left', max = 1850, font = 'Arial', bold = 700) {
  c.fillStyle = color
  c.textAlign = align
  c.textBaseline = 'middle'
  c.font = `${bold} ${size}px ${font}, "Microsoft YaHei", sans-serif`
  c.fillText(str, x, y, max)
}
export function mid(c: C, str: string, x: number, y: number, size = 48, color = ink, max = 1830, font = 'Arial') {
  label(c, str, x, y, size, color, 'center', max, font)
}
export function chip(c: C, str: string, x: number, y: number, w: number, color = blue, fg = white, h = 63) {
  box(c, x - w / 2, y - h / 2, w, h, color, h / 2)
  mid(c, str, x, y + 1, h * 0.52, fg, w - 28)
}
export function bg(c: C, t: number, dark = false) {
  box(c, 0, 0, 1920, 1080, dark ? ink : paper)
  c.beginPath()
  for (let x = -36 + t * 3 % 48; x < 1920; x += 48) {
    for (let y = 22; y < 1080; y += 48)c.rect(x, y, 3, 3)
  }
  c.fillStyle = dark ? '#304367' : '#c6d6ef'
  c.fill()
}
export function head(c: C, num: string, name: string, meta: string, dark = false) {
  box(c, 88, 66, 82, 62, dark ? mint : blue, 15)
  mid(c, num, 129, 99, 36, dark ? ink : white, 70, mono)
  label(c, name, 194, 99, 44, dark ? white : ink)
  label(c, meta, 1826, 100, 30, dark ? sky : gray, 'right', 690, mono)
}
export function pic(c: C, img: HTMLImageElement, x: number, y: number, w: number, h = w * img.height / img.width, r = 0) {
  const k = Math.max(w / img.width, h / img.height)
  cut(c, x, y, w, h, r, () => c.drawImage(img, x + (w - k * img.width) / 2, y + (h - k * img.height) / 2, k * img.width, k * img.height))
}
export function cursor(c: C, x: number, y: number, click = 0, k = 1) {
  if (click > 0 && click < 1) {
    wrap(c, () => dot(c, x, y, 16 + click * 64, blue), 0, 0, 1, (1 - click) * 0.6)
  }
  wrap(c, () => {
    const p = new Path2D('M0 0 L16 62 L30 44 L48 71 L61 62 L43 36 L65 30 Z')
    c.lineWidth = 10
    c.strokeStyle = white
    c.stroke(p)
    c.fillStyle = ink
    c.fill(p)
  }, x, y, k * (1 - 0.22 * Math.sin(click * Math.PI)))
}
export function focus(c: C, x: number, y: number, w: number, h: number, p = 1, color = blue) {
  wrap(c, () => box(c, x, y, w, h, '', 14, color, 6), 0, 0, 1, p)
}
export function bar(c: C, x: number, y: number, w: number, title: string, dark = false) {
  const color = dark ? '#24375a' : '#e5ecfc'
  box(c, x, y, w, 73, color, 19)
  box(c, x, y + 36, w, 37, color)
  for (const [i, a] of [fire, '#ffc556', '#32cb85'].entries())dot(c, x + 36 + i * 31, y + 37, 9, a)
  mid(c, title, x + w / 2, y + 38, 29, dark ? sky : gray, w - 270, mono)
}
export interface Words { num: number, text: string, at: number, chars: number[], end: number }
export function words(s: Frame, n: number) {
  return (s.props.content as Words[]).find(w => w.num === n)!
}
export function at(s: Frame, n: number, key: string) {
  const w = words(s, n)
  const i = w.text.indexOf(key)
  if (i < 0)
    throw new Error(`${n} 缺少 ${key}`)
  return w.chars[w.text.slice(0, i).replace(/[^\p{L}\p{N}]/gu, '').length]
}
export function route(c: C, x: number, y: number, end: number, t: number, color = blue) {
  const d = Math.sign(end - x)
  const a = mix(x, end, go(t, 0, 0.5))
  if (t <= 0)
    return
  line(c, x, y, a, y, color, 6)
  line(c, a, y, a - 17 * d, y - 15, color, 6)
  line(c, a, y, a - 17 * d, y + 15, color, 6)
  dot(c, mix(x, a, step(t % 1.3, 0, 1.3)), y, 10, color)
}
export function title(c: C, title: string, x: number, y: number, t: number, w = 1400, size = 74) {
  show(c, go(t, 0, 0.42), () => mid(c, title, x, y, size, ink, w))
}
