import type { C, Draw } from '../../01-intro/scenes/kit.ts'
import { bg, blue, box, card, dot, fire, go, gray, ink, line, mid, mint, mix, sky, white, wrap } from '../../01-intro/scenes/kit.ts'

export const trackStart = 6.8
export const trackEnd = 11.04
const left = 566
const width = 1155
const xAt = (time: number) => left + width * (time - trackStart) / (trackEnd - trackStart)
const lane = (i: number) => 403 + 270 * i

function symbol(c: C, row: number, x: number, y: number, color: string, time: number) {
  wrap(c, () => {
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.lineWidth = 4
    c.strokeStyle = color
    if (row === 1) {
      for (let i = -3; i <= 3; i++) {
        const h = (26 - 6 * Math.abs(i)) * (0.74 + 0.26 * Math.sin(15 * time + i * 2))
        line(c, i * 8, -h, i * 8, h, color, 5)
      }
      return
    }
    c.stroke(new Path2D([
      'M-17 -22H5L17 -10V22H-17Z M5 -22V-10H17 M-8 0H8 M-8 10H4',
      '',
      'M-23 -18H23V18H-23Z M-23 -5H23 M-12 -18L-20 -5 M3 -18L-5 -5 M18 -18L10 -5',
      'M-21 -16H21V16H-21Z M-5 -7L7 0L-5 7Z',
    ][row]))
  }, x, y)
}

function flow(c: C, i: number, t: number, right: number, expand: number, start: number) {
  const x = i ? 1370 : 550
  const progress = go(t, start, i ? 1.08 : 2.46)
  const active = i
    ? right
    : 1 - right
  const y = 290 + 522 * progress
  wrap(c, () => {
    mid(c, i ? '本期' : '上期', x, 145, 75, active > 0.5
      ? blue
      : ink)
    line(c, x, 290, x, 812, '#cad8eb', 7)
    line(c, x, 290, x, y, blue, 7)
    dot(c, x, y, 11, fire)
    const names = [
      '稿件',
      '',
      '分镜合成',
      i ? '成片与投稿' : '成片',
    ]
    for (const j of [0, 2, 3]) {
      const cy = 290 + j * 174
      const on = progress >= j / 3 && progress > 0
      card(c, x - 310, cy - 60, 620, 120, white, 24)
      symbol(c, j, x - 232, cy, on ? blue : gray, t)
      mid(c, names[j], x, cy, 50, ink)
    }
  }, 0, 0, 1, (1 - expand) * (1 - 0.42 * go(t, start + (i ? 0.88 : 3), 0.46)))
}

function editor(c: C, time: number, change: number, peaks: number[]) {
  const lower = time >= change
  const split = xAt(change)
  const cursor = xAt(time)
  const y = lane(lower ? 1 : 0)
  card(c, 96, 132, 1728, 720, ink, 46)
  for (let tick = 68; tick <= 112; tick++) {
    const x = xAt(tick / 10)
    const major = tick % 10 === 0
    line(c, x, 246, x, major ? 216 : 232, '#8c9fbe', major ? 4 : 2)
    if (major) {
      mid(c, `00:${String(tick / 10).padStart(2, '0')}`, x, 184, 30, sky)
      line(c, x, 249, x, 800, '#243659', 2)
    }
  }
  for (const i of [0, 1]) {
    const cy = lane(i)
    const on = i === Number(lower)
    const x = i ? split : left
    const length = i
      ? left + width - split
      : split - left
    box(c, left, cy - 101, width, 202, '#203354', 22)
    box(c, x, cy - 101, length, 202, on ? blue : '#30486f', 20)
    const count = peaks.length
    for (let n = 0; n < count; n++) {
      const px = left + (n + 0.5) * width / count
      if (px < x || px >= x + length)
        continue
      const h = 2 + peaks[n] * 79
      box(c, px - 2.5, cy - h, 5, h * 2, on ? mint : '#8198bc', 2.5)
    }
  }
  // The cursor moves horizontally in real time and jumps between lanes on the edit.
  line(c, cursor, y - 119, cursor, y + 114, fire, 7)
  wrap(c, () => {
    c.fillStyle = fire
    c.fill(new Path2D('M-19 -21H19V0L0 18L-19 0Z'))
  }, cursor, y - 113)
  if (lower) {
    const pulse = go(time, change, 0.38)
    wrap(c, () => {
      c.beginPath()
      c.arc(split, y, 16 + pulse * 84, 0, Math.PI * 2)
      c.strokeStyle = white
      c.lineWidth = 5
      c.stroke()
    }, 0, 0, 1, 1 - pulse)
  }
}

const opening: Draw = (c, { time: t, actions, props }) => {
  const { change, compare, right, zoom } = actions
  const expand = go(t, zoom - 0.23, 0.63)
  const focus = go(t, right - 0.08, 0.32)
  const lower = t >= change
  bg(c, t)
  if (expand < 1) {
    flow(c, 0, t, focus, expand, compare)
    flow(c, 1, t, focus, expand, right)
  }
  const reveal = go(expand, 0.28, 0.72)
  wrap(c, () => editor(c, t, change, props.peaks as number[]), 0, 30 * (1 - reveal), 1, reveal)
  for (const i of [0, 1]) {
    const x = mix(i ? 1370 : 550, 335, i
      ? go(expand, 0.32, 0.68)
      : expand)
    const y = mix(464, lane(i), go(expand, 0, 0.7))
    const w = mix(620, 376, expand)
    const h = mix(120, 202, expand)
    const active = i === Number(lower)
    const highlight = !i || t >= right || lower
    const fill = expand > 0.65
      ? (active ? blue : '#203354')
      : (highlight ? blue : white)
    const color = fill === white
      ? ink
      : (expand > 0.65 && !active
          ? '#a2b6d6'
          : white)
    card(c, x - w / 2, y - h / 2, w, h, fill, 23)
    const name = i
      ? (lower ? 'MiniMax HD' : '配音')
      : '阿里百炼'
    symbol(c, 1, x - w / 2 + mix(78, 46, expand), y, color, active ? t : 0)
    mid(c, name, x + 39 * expand, y, mix(53, 46, expand), color, w - 136)
  }
}
export default opening
