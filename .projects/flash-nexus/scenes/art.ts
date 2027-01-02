export type Pen = CanvasRenderingContext2D
export const ink = '#141618'
export const white = '#f6f4e9'
export const silver = '#d1d0c9'
export const accent = '#ff6424'
export const amber = '#ffc072'
export const rust = '#b3370a'
export const clamp = (p: number) => Math.min(1, Math.max(0, p))
export function ease(t: number, a: number, d = 0.55) {
  const p = clamp((t - a) / d)
  return p * p * (3 - 2 * p)
}
export function pop(t: number, a: number, d = 0.78) {
  const p = clamp((t - a) / d) - 1
  return 1 + 2.24 * p ** 3 + 1.24 * p * p
}
export function layer(c: Pen, x: number, y: number, k: number, alpha: number, paint: () => void, angle = 0) {
  if (k <= 0 || alpha <= 0)
    return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(k, k)
  c.globalAlpha *= clamp(alpha)
  paint()
  c.restore()
}
export function lift(c: Pen, paint: () => void, blur = 38, down = 19, color = '#00000078') {
  c.save()
  c.shadowColor = color
  c.shadowBlur = blur
  c.shadowOffsetY = down
  paint()
  c.restore()
}
type Paint = string | CanvasGradient
export function rect(c: Pen, x: number, y: number, w: number, h: number, r: number, fill: Paint, edge = '', lw = 2) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = lw
    c.stroke()
  }
}
export function text(c: Pen, str: string, x: number, y: number, size: number, color: Paint = white, max = 1220, weight = 750, align: CanvasTextAlign = 'center', mono = false) {
  c.textAlign = align
  c.textBaseline = 'middle'
  c.font = `${weight} ${size}px "Liberation Mono","Noto Sans CJK SC",sans-serif`
  c.letterSpacing = mono
    ? '0px'
    : `${-size * 0.041}px`
  c.fillStyle = color
  c.fillText(str, x, y, max)
  c.letterSpacing = '0px'
}
export function stroke(c: Pen, x: number, y: number, u: number, v: number, color: Paint, w = 4) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.lineWidth = w
  c.strokeStyle = color
  c.stroke()
}
export function path(c: Pen, d: string, fill: Paint, line: Paint = '', width = 3) {
  const p = new Path2D(d)
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (line) {
    c.strokeStyle = line
    c.lineWidth = width
    c.stroke(p)
  }
}
export function dot(c: Pen, x: number, y: number, r: number, color: Paint, ry = r) {
  c.beginPath()
  c.ellipse(x, y, r, ry, 0, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill()
}
export function grad(c: Pen, x: number, y: number, u: number, v: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, u, v)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}
// The grain is baked once so it stays fixed while the elements move.
let plate: HTMLCanvasElement | undefined
function panel() {
  if (plate)
    return plate
  const surface = document.createElement('canvas')
  surface.width = 1280
  surface.height = 720
  const c = surface.getContext('2d', { willReadFrequently: true })!
  rect(c, 0, 0, 1280, 720, 0, '#17191a')
  const glow = c.createRadialGradient(930, 322, 0, 930, 322, 420)
  glow.addColorStop(0, '#9f421d40')
  glow.addColorStop(1, '#9f421d00')
  rect(c, 0, 0, 1280, 720, 0, glow)
  for (let x = 16; x < 1280; x += 24) {
    for (let y = 16; y < 720; y += 24)
      dot(c, x, y, 1.35, '#ffffff29')
  }
  const pixels = c.getImageData(0, 0, 1280, 720)
  const buf = pixels.data
  let seed = 97
  for (let i = 0; i < buf.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const d = (seed / 4294967296 - 0.5) * 10
    for (let j = 0; j < 3; j++)buf[i + j] += d
  }
  c.putImageData(pixels, 0, 0)
  for (const x of [53, 1227]) {
    for (const y of [52, 668])
      crosshair(c, x, y, 12, white)
  }
  for (let i = 0; i < 12; i++)
    layer(c, 91 + i * 15, 49, 1, 1, () => rect(c, 0, 0, 8, 21, 0, accent), 0.39)
  for (let i = 0; i < 50; i++) {
    rect(c, 97 + 22 * i, 659, 2, i % 5 === 0
      ? 19
      : 8, 0, i % 5 === 0
      ? accent
      : '#646262')
  }
  plate = surface
  return plate
}
export function backdrop(c: Pen, section = 1) {
  c.drawImage(panel(), 0, 0)
  text(c, `NX / ${String(section).padStart(2, '0')}`, 1190, 59, 22, '#c4c4c4', 220, 700, 'right', true)
  c.lineCap = 'butt'
  c.lineJoin = 'round'
}
export function dial(c: Pen, x: number, y: number, r: number, count = 17) {
  for (let i = 0; i < count; i++) {
    layer(c, x, y, 1, 1, () => rect(c, r, 0, i % 4 === 0
      ? 25
      : 11, 3, 0, i === Math.floor(count / 2)
      ? accent
      : '#888581'), (i - (count - 1) / 2) * 0.091)
  }
}
export function orbit(c: Pen, x: number, y: number, t: number, r = 245) {
  for (let i = 0; i < 5; i++) {
    const rad = r + i * 61 + 18 * Math.sin(t * 1.4 - i * 0.45)
    c.save()
    if (i % 2)
      c.setLineDash([2, 10])
    rect(c, x - rad, y - rad, rad * 2, rad * 2, rad, '', i % 2
      ? '#ff945555'
      : '#f7ead91a', 1.5)
    c.restore()
  }
  dial(c, x, y, r + 24, 49)
}
export function arc(c: Pen, x: number, y: number, u: number, v: number, k: number, col: string, bend: number, phase = 0) {
  const dx = u - x
  const dy = v - y
  const a = x + dx * k
  const b = y + dy * k - 4 * bend * k * (1 - k)
  c.save()
  c.lineWidth = 4.5
  c.setLineDash([15, 10])
  c.lineDashOffset = -phase * 28
  c.strokeStyle = col
  c.globalAlpha *= 0.94
  c.beginPath()
  c.moveTo(x, y)
  c.quadraticCurveTo(x + dx / 2, (y + v) / 2 - 2 * bend, u, v)
  c.stroke()
  c.restore()
  layer(c, a, b, 1, 1, () => path(c, 'M-23 -14 L5 0 L-23 14 L-16 0 Z', col), Math.atan2(dy - 4 * bend * (1 - 2 * k), dx))
  return [a, b]
}
export function crosshair(c: Pen, x: number, y: number, r: number, color: string) {
  rect(c, x - r, y - 1.25, r * 2, 2.5, 0, color)
  rect(c, x - 1.25, y - r, 2.5, r * 2, 0, color)
}
export function traffic(c: Pen, x: number, y: number, k = 1) {
  for (const [i, color] of [accent, '#b8b9b3', '#747673'].entries())dot(c, x + i * 25 * k, y, 7 * k, color)
}
