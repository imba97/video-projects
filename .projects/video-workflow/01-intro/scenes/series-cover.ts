import type { C } from './kit.ts'
import { blue, box, dot, fire, ink, line, mint, paper, white, wrap } from './kit.ts'

interface Cover {
  episode: string
  lead: string
  subject: string
  symbol: (c: C) => void
}
function surface() {
  const canvas = document.createElement('canvas')
  canvas.width = 1920
  canvas.height = 1080
  document.body.append(canvas)
  return canvas.getContext('2d')!
}

function type(c: C, value: string, x: number, top: number, width: number, height: number, color: string, latin = false) {
  c.font = latin ? '900 200px Arial Black, Arial' : '900 200px "Noto Sans SC", "Microsoft YaHei"'
  c.textBaseline = 'alphabetic'
  const b = c.measureText(value)
  const k = Math.min(width / (b.actualBoundingBoxLeft + b.actualBoundingBoxRight), height / (b.actualBoundingBoxAscent + b.actualBoundingBoxDescent))
  wrap(c, () => {
    c.fillStyle = color
    c.fillText(value, b.actualBoundingBoxLeft, b.actualBoundingBoxAscent)
  }, x, top, k)
}

function background(c: C) {
  box(c, 0, 0, 1920, 1080, paper)
  for (let y = 0; y < 1080; y += 44) {
    for (let x = 14; x < 1920; x += 44)
      dot(c, x, y, 2.8, '#c4d5f2')
  }
  // 时间线延伸到画面之外，居中裁切后依然是一条连续轨道。
  box(c, 0, 843, 1920, 237, '#e4edff')
  line(c, 0, 843, 1920, 843, '#afc6fa', 3)
  for (let i = 0; i <= 64; i++) {
    const x = i * 30
    line(c, x, 844, x, i % 4
      ? 859
      : 876, '#89a8e4', 3)
  }
  const stops = [-30, 262, 504, 1054, 1575, 1720, 1960]
  for (let i = 0; i < stops.length - 1; i++) {
    const x = stops[i]
    const w = stops[i + 1] - x - 13
    box(c, x, 901, w, 88, i === 2
      ? blue
      : '#9ab9ff', 15)
    if (i === 2) {
      for (let j = 0; j < 17; j++) {
        for (const y of [910, 972])
          box(c, x + 12 + j * 31, y, 16, 8, '#b1ccff', 2)
      }
      for (let j = 0; j < 5; j++) {
        const left = x + 12 + 104 * j
        box(c, left, 925, 96, 40, '#4b79ff', 5)
        dot(c, left + 20 + j * 14, 945, 12, white)
      }
    }
    if (i === 3) {
      box(c, x, 901, w, 88, ink, 15)
      for (let j = 0; j < 49; j++) {
        const h = 10 + 57 * Math.abs(Math.sin(j * 1.3) * Math.cos(j * 0.23))
        box(c, x + 11 + j * 10, 945 - h / 2, 6, h, mint, 3)
      }
    }
  }
  box(c, -10, 1003, 801, 53, '#c7d9ff', 12)
  box(c, 806, 1003, 1160, 53, '#c7d9ff', 12)
  line(c, 821, 852, 821, 1080, fire, 9)
  c.fillStyle = fire
  c.fill(new Path2D('M793 826H849V863L821 890L793 863Z'))
}

export function jacket({ episode, lead, subject, symbol }: Cover) {
  background(surface())
  const c = surface()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  box(c, 341, 99, 489, 99, ink, 18)
  type(c, '视频工作流迭代', 367, 117, 437, 65, white)
  box(c, 842, 99, 213, 99, blue, 18)
  type(c, `EP. ${episode}`, 867, 122, 165, 56, white, true)
  type(c, lead, 337, 267, 743, 217, ink)
  type(c, subject, 331, 532, 1258, 240, blue)
  wrap(c, () => symbol(c), 1341, 329, 0.94)
}
