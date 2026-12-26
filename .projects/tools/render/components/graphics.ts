export type Canvas = CanvasRenderingContext2D
export interface Rect { x: number, y: number, w: number, h: number }
export interface Point { x: number, y: number }
export const theme = {
  ink: '#15233b',
  cream: '#fff4dc',
  paper: '#fffcf0',
  blue: '#204cce',
  orange: '#ff713d',
  lime: '#bafa90',
  light: '#eaf0ff',
  sans: '"Microsoft YaHei", sans-serif',
  mono: 'Consolas, "Microsoft YaHei", monospace',
}
export type Theme = typeof theme

export function group(c: Canvas, draw: () => void) {
  c.save()
  try {
    draw()
  }
  finally {
    c.restore()
  }
}

export function panel(c: Canvas, r: Rect, fill: string, border = '', radius = 18, width = 5) {
  c.beginPath()
  c.roundRect(r.x, r.y, r.w, r.h, radius)
  c.fillStyle = fill
  c.fill()
  if (border) {
    c.strokeStyle = border
    c.lineWidth = width
    c.stroke()
  }
}

export function label(c: Canvas, text: string, p: Point, color: string, size: number, font = theme.sans, align: CanvasTextAlign = 'center') {
  c.fillStyle = color
  c.font = `bold ${size}px ${font}`
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(text, p.x, p.y)
}

export function device(c: Canvas, r: Rect, kind: 'laptop' | 'phone' | 'monitor' | 'server', paint: (screen: Rect) => void, t = theme) {
  group(c, () => {
    const { x, y, w, h } = r
    const pad = Math.max(8, w * 0.045)
    const face = { ...r, h: h * (kind === 'phone' || kind === 'server'
      ? 1
      : 0.83) }
    if (kind === 'monitor') {
      panel(c, {
        x: x + w * 0.4,
        y: y + h * 0.79,
        w: w * 0.2,
        h: h * 0.18,
      }, t.paper, t.ink, 5)
      panel(c, {
        x: x + w * 0.25,
        y: y + h * 0.93,
        w: w * 0.5,
        h: h * 0.07,
      }, t.paper, t.ink, 9)
    }
    panel(c, face, t.paper, t.ink, Math.min(w, h) * 0.09)
    if (kind === 'laptop') {
      panel(c, {
        x: x - w * 0.05,
        y: y + h * 0.82,
        w: w * 1.1,
        h: h * 0.12,
      }, t.light, t.ink, 14)
    }
    const screen = {
      x: x + pad,
      y: y + pad,
      w: w - pad * 2,
      h: face.h - pad * 2,
    }
    panel(c, screen, t.ink, '', 10)
    c.clip()
    if (kind === 'server') {
      for (let i = 1; i <= 3; i++) {
        const top = screen.y + screen.h * (i - 0.5) / 3
        panel(c, {
          x: screen.x + pad,
          y: top - 6,
          w: screen.w * 0.52,
          h: 12,
        }, t.light, '', 4)
        panel(c, {
          x: screen.x + screen.w - pad * 1.6,
          y: top - 7,
          w: 14,
          h: 14,
        }, t.lime, '', 7)
      }
    }
    paint(screen)
  })
}

// 连接线先铺轨，再沿同一条曲线移动请求。交换起点和终点即可表现返回。
export function connection(c: Canvas, a: Point, b: Point, progress: number, color = theme.blue, bend = 0) {
  group(c, () => {
    const p = Math.max(0, Math.min(1, progress))
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + bend }
    c.beginPath()
    c.moveTo(a.x, a.y)
    c.quadraticCurveTo(mid.x, mid.y, b.x, b.y)
    c.lineWidth = 8
    c.lineCap = 'round'
    c.strokeStyle = color
    c.stroke()
    const lerp = (s: number, m: number, e: number) => s * (1 - p) ** 2 + 2 * p * (1 - p) * m + e * p * p
    c.translate(lerp(a.x, mid.x, b.x), lerp(a.y, mid.y, b.y))
    c.rotate(Math.atan2((1 - p) * (mid.y - a.y) + p * (b.y - mid.y), (1 - p) * (mid.x - a.x) + p * (b.x - mid.x)))
    c.fillStyle = color
    c.fill(new Path2D('M-22 -22 L24 0 L-22 22 L-12 0Z'))
  })
}

export function annotation(c: Canvas, r: Rect, title: string, progress = 1, t = theme) {
  group(c, () => {
    c.globalAlpha *= Math.max(0, Math.min(1, progress))
    panel(c, r, '#ffbf301a', t.orange, 10, 6)
    c.font = `bold 30px ${t.sans}`
    const w = c.measureText(title).width + 36
    const x = Math.max(8, Math.min(1912 - w, r.x))
    const y = r.y > 76
      ? r.y - 65
      : r.y + r.h + 9
    panel(c, { x, y, w, h: 54 }, t.orange, t.ink, 10, 4)
    label(c, title, { x: x + w / 2, y: y + 27 }, t.ink, 30, t.sans)
  })
}

export function transition(c: Canvas, kind: 'fade' | 'wipe', amount: number, draw: () => void) {
  const k = Math.max(0, Math.min(1, amount))
  group(c, () => {
    if (kind === 'fade') {
      c.globalAlpha *= k
    }
    else {
      c.beginPath()
      c.rect(0, 0, 1920 * k, 1080)
      c.clip()
    }
    draw()
  })
}

export function subtitle(c: Canvas, text: string, t = theme) {
  if (!text)
    return
  group(c, () => {
    c.font = `bold 51px ${t.sans}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    c.lineWidth = 10
    c.strokeStyle = t.ink
    c.fillStyle = '#fff'
    const lines: string[] = []
    for (const part of text.split('\n')) {
      let line = ''
      for (const char of part) {
        if (c.measureText(line + char).width > 1660) {
          lines.push(line)
          line = ''
        }
        line += char
      }
      lines.push(line)
    }
    if (lines.length > 2)
      throw new Error('字幕超过两行，请拆分字幕')
    lines.forEach((line, i) => {
      const y = 994 - 66 * (lines.length - i - 1)
      c.strokeText(line, 960, y)
      c.fillText(line, 960, y)
    })
  })
}
