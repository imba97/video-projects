import type { Draw, Frame } from '../../tools/render/studio/frame.ts'
import { easeInOutCubic, easeOutCubic } from '@motion-canvas/core/lib/tweening/timingFunctions.js'
import { spring } from 'remotion'
import { group, theme } from '../../tools/render/components/graphics.ts'

export type { Draw, Frame }
export type C = CanvasRenderingContext2D
export const ink = '#19172f'
export const violet = '#623bdf'
export const mint = '#64f6cd'
export const lilac = '#c2adff'
export const dark = '#111026'
export const white = '#ffffff'
export const gray = '#64617c'
export const sans = '"Liberation Sans","Noto Sans CJK SC",sans-serif'
export const mono = '"Liberation Mono","Noto Sans Mono CJK SC",monospace'
export const files = [
  '资料',
  '使用说明.md',
  '快捷键.png',
  '示例.ts',
  '补充说明.txt',
  '反馈.txt',
]
export const unit = (x: number) => Math.max(0, Math.min(1, x))
export const go = (t: number, a = 0, d = 0.48) => easeInOutCubic(unit((t - a) / d))
export const out = (t: number, a = 0, d = 0.48) => easeOutCubic(unit((t - a) / d))
export function pop(t: number, a = 0) {
  return spring({
    fps: 60,
    frame: Math.min(65, Math.max(0, (t - a) * 60)),
    config: { stiffness: 202, damping: 20, mass: 0.91 },
  })
}
export function at(c: C, x: number, y: number, z: number, paint: () => void, angle = 0, alpha = 1) {
  if (alpha <= 0 || z <= 0)
    return
  group(c, () => {
    c.globalAlpha *= unit(alpha)
    c.translate(x, y)
    c.rotate(angle)
    c.scale(z, z)
    paint()
  })
}
export function reveal(c: C, k: number, paint: () => void, x = 0, y = 38) {
  at(c, (1 - k) * x, (1 - k) * y, 1, paint, 0, k)
}
export function gradient(c: C, x: number, y: number, u: number, v: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, u, v)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}
export function rect(c: C, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient, stroke = '', sw = 2) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = sw
    c.stroke()
  }
}
export function lift(c: C, paint: () => void, blur = 42, y = 24, color = '#22154c35') {
  group(c, () => {
    c.shadowColor = color
    c.shadowBlur = blur
    c.shadowOffsetY = y
    paint()
  })
}
export function txt(c: C, text: string, x: number, y: number, size = 54, color = ink, align: CanvasTextAlign = 'center', weight = 750, font = sans, spacing = 0) {
  c.font = `${weight} ${size}px ${font}`
  c.textBaseline = 'middle'
  c.textAlign = align
  c.fillStyle = color
  c.letterSpacing = `${spacing}px`
  c.fillText(text, x, y)
  c.letterSpacing = '0px'
}
export function line(c: C, x: number, y: number, u: number, v: number, color: string, width = 3) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.stroke()
}
export function path(c: C, p: string, fill: string | CanvasGradient, stroke = '', sw = 3) {
  const shape = new Path2D(p)
  if (fill) {
    c.fillStyle = fill
    c.fill(shape)
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = sw
    c.stroke(shape)
  }
}
export function bg(c: C, night = false) {
  c.fillStyle = night
    ? gradient(c, 0, 0, 1860, 1120, '#171630', '#251b55', '#4b329b')
    : gradient(c, 0, 0, 1660, 1130, '#fcfaff', '#f1efff', '#d2ccff')
  c.fillRect(0, 0, 1920, 1080)
  const g = c.createRadialGradient(1590, 170, 0, 1590, 170, 1000)
  g.addColorStop(0, night ? '#8c65ff60' : '#c5ddffb8')
  g.addColorStop(1, '#a68aff00')
  c.fillStyle = g
  c.fillRect(0, 0, 1920, 1080)
}
export function track(c: C, x: number, y: number, u: number, v: number, k: number, color: string, bend = 120) {
  const dx = u - x
  const dy = v - y
  const point = (q: number) => [x + dx * q, y + dy * q - 4 * bend * q * (1 - q)]
  group(c, () => {
    c.setLineDash([9, 19])
    c.strokeStyle = color
    c.globalAlpha *= 0.45
    c.lineWidth = 5
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + dx / 2, (y + v) / 2 - 2 * bend, u, v)
    c.stroke()
  })
  const [a, b] = point(k)
  at(c, a, b, 1, () => path(c, 'M-31 -20 L4 0 L-31 20 L-19 0Z', color), Math.atan2(dy - 4 * bend * (1 - 2 * k), dx))
  return { x: a, y: b }
}
export function crop(c: C, im: HTMLImageElement, sx: number, sy: number, w: number, h: number, x: number, y: number, width: number, r = 26) {
  group(c, () => {
    rect(c, x, y, width, width * h / w, r, '#141720')
    c.clip()
    c.imageSmoothingQuality = 'high'
    c.drawImage(im, sx, sy, w, h, x, y, width, width * h / w)
  })
}
export function sheet(c: C, x: number, y: number, w: number, h: number, r = 34, color = white) {
  lift(c, () => rect(c, x, y, w, h, r, color), 55, 29)
  rect(c, x, y, w, h, r, '', '#ffffff66', 3)
}
export function note(c: C, label: string, night = false) {
  txt(c, label, 1820, 80, 31, night ? '#ded6ff' : gray, 'right', 550)
}
export function focus(c: C, x: number, y: number, w: number, h: number, k: number, col = mint) {
  at(c, x + w / 2, y + h / 2, 1.14 - 0.14 * k, () => {
    rect(c, -w / 2, -h / 2, w, h, 21, `${col}17`, col, 6)
  }, 0, k)
}
export function pointer(c: C, x: number, y: number, click = 0) {
  at(c, x, y, 1 - 0.17 * Math.sin(click * Math.PI), () => {
    if (click > 0 && click < 1)
      at(c, 0, 0, click, () => rect(c, -96, -96, 192, 192, 96, '', mint, 8), 0, 1 - click)
    lift(c, () => path(c, 'M0 0 L12 83 Q13 91 19 84 L36 65 L54 97 L73 86 L55 55 L84 50 Q90 49 84 44 Z', white, ink, 5), 15, 6, '#0004')
  })
}
export function doc(c: C, x: number, y: number, z: number, name: string, angle = 0) {
  const ext = name.split('.').at(-1)!.toUpperCase()
  const hue = ext === 'PDF'
    ? '#ed574d'
    : ext === 'ZIP'
      ? '#e49720'
      : ext === 'PNG'
        ? '#078eaf'
        : violet
  at(c, x, y, z, () => {
    lift(c, () => path(c, 'M-101 -160 H62 L133 -89 V128 Q133 160 101 160 H-101 Q-133 160 -133 128 V-128 Q-133 -160 -101 -160Z', white, '#dcd7f6', 2))
    path(c, 'M62 -160 L133 -89 H85 Q62 -89 62 -112Z', '#dbd5fa')
    rect(c, -148, -86, 148, 71, 14, hue)
    txt(c, ext, -74, -49, 46, white)
    for (let i = 0; i < 3; i++) {
      rect(c, -85, 14 + i * 21, i === 2
        ? 89
        : 170, 8, 4, '#dddeef')
    }
    txt(c, name, 0, 107, Math.min(29, 205 / name.length), ink, 'center', 650)
  }, angle)
}
export function folder(c: C, s: Frame, x: number, y: number, z: number, open: number, angle = 0) {
  at(c, x, y, z, () => {
    lift(c, () => path(c, 'M-292 -147 Q-292 -194 -245 -194 H-91 Q-71 -194 -57 -176 L-32 -145 H244 Q292 -145 292 -97 V154 Q292 200 246 200 H-246 Q-292 200 -292 154Z', gradient(c, 0, -194, 0, 194, '#9176ff', '#3c219e')), 60, 36)
    for (let i = 0; i < 3; i++) {
      at(c, (i - 1) * (22 + 54 * open), -30 - open * (40 + i * 14), 1, () => {
        lift(c, () => rect(c, -192, -107, 384, 243, 24, ['#d3cfff', '#e8e6ff', white][i]), 15, 3)
        rect(c, -161, -78, 102, 16, 7, lilac)
        rect(c, -161, -42, 277, 8, 4, '#dbd5fa')
      }, (i - 1) * (0.065 + 0.12 * open))
    }
    at(c, 0, 23 * open, 1, () => {
      path(c, 'M-310 -50 Q-314 -94 -267 -94 H258 Q311 -94 305 -44 L284 165 Q279 210 235 210 H-236 Q-281 210 -286 165Z', gradient(c, -177, -129, 60, 231, '#cbb9ff', '#926cff', '#5636da'), '#f0e7ffb3', 4)
      c.drawImage(s.images[0], -121, -69, 242, 242)
    })
  }, angle)
}
export function fileTag(c: C, x: number, y: number, name: string, k = 1) {
  at(c, x, y, k, () => {
    sheet(c, -197, -55, 394, 110, 25)
    rect(c, -171, -32, 63, 64, 14, violet)
    for (let j = 0; j < 3; j++)line(c, -155, -13 + j * 12, -126, -13 + j * 12, white, 4)
    txt(c, name, 31, 1, 40)
  })
}
export function finish(draw: Draw): Draw {
  return (c, s) => {
    draw(c, s)
    if (s.caption) {
      c.font = `bold 51px ${theme.sans}`
      const w = c.measureText(s.caption).width + 70
      rect(c, 960 - w / 2, 943, w, 96, 27, '#121228ed')
    }
  }
}
