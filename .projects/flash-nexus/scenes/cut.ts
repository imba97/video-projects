import type { Pen } from './art.ts'
import { diagram, hero } from './architecture.ts'
import { accent, clamp, ease, ink, layer, rect, text, white } from './art.ts'
import { operations } from './operations.ts'
import { images } from './screen.ts'
import { sharing } from './sharing.ts'

export interface Shot { n: number, start: number, end: number, ms: number, cues: { localStart: number, localEnd: number, text: string }[] }
let rows: Shot[]
let c: Pen
let scale = 1
export async function init(source: Record<string, string>, timeline: { shots: Shot[] }, [w, h]: number[]) {
  rows = timeline.shots
  const canvas = document.querySelector('canvas')!
  canvas.width = w
  canvas.height = h
  scale = w / 1280
  c = canvas.getContext('2d', { alpha: false, willReadFrequently: true })!
  await Promise.all(Object.entries(source).map(async ([name, bytes]) => {
    const img = new Image()
    img.src = `data:image/png;base64,${bytes}`
    await img.decode()
    images[name] = img
  }))
  await document.fonts.ready
}
// Anchors link the approved motion to the corresponding words, in seconds.
const cues: Record<number, [number, number[][]]> = {
  5: [
    0,
    [
      [0, 0],
      [0.7, 0.66],
      [1.6, 1.31],
      [2.67, 1.42],
      [4.16, 2.04],
      [5.56, 3.54],
      [5.78, 4.04],
    ],
  ],
  6: [
    0,
    [
      [0, 4.04],
      [1.64, 7.02],
      [4.02, 9.96],
    ],
  ],
  7: [
    0,
    [
      [0, 9.96],
      [0.8, 10.76],
      [4.97, 14.93],
    ],
  ],
  13: [
    1,
    [
      [0, 0],
      [1.62, 0.48],
      [2.75, 1.33],
      [3.99, 1.79],
    ],
  ],
  14: [
    1,
    [
      [0, 1.79],
      [1.82, 2.26],
      [4.35, 3.3],
      [5.7, 4.27],
    ],
  ],
  15: [
    1,
    [
      [0, 4.27],
      [1.49, 5.07],
      [3.38, 6.45],
      [5.54, 8],
    ],
  ],
  27: [
    2,
    [
      [0, 0],
      [1.8, 0.18],
      [3.45, 0.32],
    ],
  ],
  28: [
    2,
    [
      [0, 0.32],
      [3.9, 0.45],
      [5.38, 2.65],
      [7.99, 3.62],
      [8.7, 4.39],
      [11.36, 7.49],
    ],
  ],
  34: [
    3,
    [
      [0, 0],
      [0.85, 1.92],
      [2.4, 3.68],
      [4.26, 5.61],
      [5.6, 5.78],
      [7.75, 8],
    ],
  ],
  37: [
    4,
    [
      [0, 0],
      [1.99, 1],
    ],
  ],
  38: [
    4,
    [
      [0, 1],
      [1.69, 1.22],
      [2.77, 2],
      [5.17, 2.55],
      [6.5, 3.31],
      [8.9, 4.13],
    ],
  ],
  39: [
    4,
    [
      [0, 4.13],
      [1.12, 4.86],
      [3.02, 5.31],
    ],
  ],
  40: [
    4,
    [
      [0, 5.31],
      [1.2, 6.08],
      [4.27, 6.82],
      [5.5, 7.6],
      [9.17, 10],
    ],
  ],
}
function architecture(n: number, t: number) {
  const [part, track] = cues[n]
  let u = track.at(-1)![1]
  for (let i = 1; i < track.length; i++) {
    const [a, x] = track[i - 1]
    const [b, y] = track[i]
    if (t <= b) {
      u = x + (y - x) * clamp((t - a) / (b - a))
      break
    }
  }
  diagram(c, part, u)
  if (n === 28) {
    const a = ease(t, 0.18, 0.46) * (1 - ease(t, 4.33, 0.64))
    layer(c, 458, 343, 1, a, () => {
      rect(c, -227, -52, 454, 104, 7, ink, '#ffaf66', 2)
      text(c, t < 2.47
        ? 'imba97.dev'
        : 'demo.imba97.dev', 0, 0, 43, white, 412)
    })
  }
}
function subtitle(row: Shot, t: number) {
  const s = row.cues.find(x => x.localEnd > t * 1000) ?? row.cues.at(-1)!
  c.font = '600 34px "Noto Sans CJK SC",sans-serif'
  c.letterSpacing = '0px'
  const width = Math.min(1158, c.measureText(s.text).width + 64)
  rect(c, 640 - width / 2, 633, width, 66, 5, '#0b0d0ef9')
  rect(c, 640 - width / 2, 642, 5, 48, 1, accent)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = white
  c.fillText(s.text, 640, 664, 1084)
}
export function paint(n: number, frame: number, frames: number) {
  const row = rows[n - 1]
  const t = frame / 30
  const p = frame / frames
  c.setTransform(scale, 0, 0, scale, 0, 0)
  c.imageSmoothingQuality = 'high'
  c.save()
  c.beginPath()
  c.rect(0, 0, 1280, 624)
  c.clip()
  if (cues[n]) {
    architecture(n, t)
  }
  else if (n === 42) {
    hero(c, t, true)
  }
  else if ([
    1,
    2,
    3,
    4,
    11,
    12,
    16,
    17,
    18,
    19,
    20,
    21,
    23,
    25,
    35,
    41,
    43,
  ].includes(n)) {
    sharing(c, n, t)
  }
  else {
    operations(c, n, t)
  }
  c.restore()
  rect(c, 0, 624, 1280, 96, 0, '#141617')
  for (let i = 0; i <= 50; i++) {
    const x = 42 + 23.92 * i
    const current = (row.start + row.ms * p) / rows.at(-1)!.end
    rect(c, x, 710, 2, i % 5
      ? 4
      : 9, 0, i / 50 < current
      ? accent
      : '#ffffff43')
  }
  subtitle(row, t)
}
