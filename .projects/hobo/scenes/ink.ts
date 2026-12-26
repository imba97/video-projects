import { Node } from '@motion-canvas/2d'
import { easeOutBack, easeOutCubic } from '@motion-canvas/core'

export type C = CanvasRenderingContext2D
export const ink = '#15233b'
export const paper = '#fff4dc'
export const white = '#fffcf0'
export const blue = '#204cce'
export const lime = '#bafa90'
export const orange = '#ff713d'
export const mono = 'Consolas, "Microsoft YaHei"'
export const sans = 'Arial, "Microsoft YaHei"'

export class Print extends Node {
  constructor(private paint: (ctx: C) => void) {
    super({})
  }

  protected override draw(ctx: C) {
    ctx.save()
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    this.paint(ctx)
    ctx.restore()
  }
}

export function phase(t: number, start: number, length = 0.55) {
  return Math.max(0, Math.min(1, (t - start) / length))
}
export function arrive(t: number, start: number, length = 0.55) {
  return easeOutCubic(phase(t, start, length))
}
export function pop(t: number, start: number, length = 0.55) {
  return easeOutBack(phase(t, start, length))
}

export function at(c: C, x: number, y: number, paint: () => void, rotation = 0, scale = 1) {
  if (scale <= 0.001)
    return
  c.save()
  c.translate(x, y)
  c.rotate(rotation * Math.PI / 180)
  c.scale(scale, scale)
  paint()
  c.restore()
}

export function label(c: C, value: string, x: number, y: number, size: number, color = ink, align: CanvasTextAlign = 'left', family = sans, weight = 700) {
  c.fillStyle = color
  c.textBaseline = 'middle'
  c.textAlign = align
  c.font = `${weight} ${size}px ${family}`
  c.fillText(value, x, y)
}

export function box(c: C, x: number, y: number, w: number, h: number, r: number, fill: string, stroke = ink, width = 7) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = fill
  c.fill()
  if (width) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke()
  }
}

export function path(c: C, d: string, color = ink, width = 7, fill?: string) {
  const p = new Path2D(d)
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (width) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke(p)
  }
}

export function dot(c: C, x: number, y: number, radius: number, color: string) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, radius, 0, Math.PI * 2)
  c.fill()
}

export function star(c: C, x: number, y: number, scale: number, color = orange, angle = 0) {
  at(c, x, y, () => path(c, 'M0 -48 Q5 -4 39 0 Q5 5 0 48 Q-5 5 -39 0 Q-5 -4 0 -48Z', ink, 4, color), angle, scale)
}

const textures = new Map<boolean, HTMLCanvasElement>()
export function stock(c: C, dark = false) {
  let tile = textures.get(dark)
  if (!tile) {
    tile = document.createElement('canvas')
    tile.width = tile.height = 240
    const ctx = tile.getContext('2d')!
    ctx.fillStyle = dark ? blue : paper
    ctx.fillRect(0, 0, 240, 240)
    for (let i = 0; i < 240; i += 24) {
      for (let j = 0; j < 240; j += 24)
        dot(ctx, i + 12, j + 12, 1.45, dark ? '#ffffff32' : '#88653336')
    }
    let seed = 32
    const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let n = 0; n < 9200; n++) {
      ctx.fillStyle = n % 2
        ? '#00000009'
        : '#ffffff0b'
      ctx.fillRect(rng() * 240, rng() * 240, 1.7, 1.7)
    }
    textures.set(dark, tile)
  }
  c.fillStyle = c.createPattern(tile, 'repeat')!
  c.fillRect(0, 0, 1920, 1080)
}

export function folio(c: C, id: number, category: string) {
  const color = id === 2
    ? white
    : ink
  label(c, 'HOBO', 117, 96, 38, color, 'left', 'Arial Black, Arial', 900)
  path(c, 'M267 77 L254 111', id === 2
    ? lime
    : orange, 6)
  label(c, category, 292, 96, 27, color, 'left', mono)
  label(c, `0${id}   /   03`, 1800, 96, 29, color, 'right', mono)
  path(c, 'M120 140 H1800', color, 3)
}

export function tick(c: C, x: number, y: number, scale: number, color = ink) {
  at(c, x, y, () => path(c, 'M-18 0 L-4 14 L21 -15', color, 9), 0, scale)
}

export function wipe(c: C, progress: number, fill: string) {
  if (progress < 0.001)
    return
  const x = 2120 - progress * 2450
  at(c, x, 0, () => {
    path(c, 'M0 -20 H2510 V1100 H-205Z', ink, 6, orange)
    path(c, 'M95 -20 H2510 V1100 H-110Z', ink, 6, fill)
  })
}
