import type { Pen } from './art.ts'
import { accent, crosshair, dot, grad, layer, lift, path, rect, stroke, white } from './art.ts'

const tau = 2 * Math.PI
const bolt = 'M-188 11L50 -105L17 -23H184L-54 100L-16 14Z'
const lead = '一个随时启动的'
const subject = '内网穿透工具'

function label(c: Pen, s: string, x: number, y: number, size: number, color: string, max: number, chinese = false, left = false) {
  c.font = chinese
    ? `900 ${size}px "Noto Sans CJK SC"`
    : `bold ${size}px "Liberation Mono"`
  c.textAlign = left ? 'left' : 'center'
  c.textBaseline = 'middle'
  c.letterSpacing = `${-size * (chinese ? 0.034 : 0.068)}px`
  c.fillStyle = color
  c.fillText(s, x, y, max)
  c.letterSpacing = '0px'
}

function dial(c: Pen, x: number, y: number, k: number) {
  layer(c, x, y, k, 1, () => {
    for (const r of [313, 341, 407, 502, 612, 734]) {
      c.setLineDash(r === 407 || r === 612
        ? [3, 12]
        : [])
      rect(c, -r, -r, r * 2, r * 2, r, '', r === 313
        ? '#fff2d543'
        : '#f7f2e724', r === 407
        ? 2.6
        : 1.25)
    }
    c.setLineDash([])
    for (let i = 0; i < 144; i++) {
      const angle = tau * i / 144
      if (Math.cos(angle) < -0.76)
        continue
      const major = i % 6 === 0
      const hot = i % 36 === 0 || (i >= 120 && i < 130)
      layer(c, 0, 0, 1, 1, () => {
        const len = major
          ? 31
          : i % 3
            ? 10
            : 17
        rect(c, 340, -1.7, len, major ? 5 : 3, 0, hot
          ? accent
          : major ? '#f7f4e2cc' : '#f7f4e27d')
      }, angle)
    }
    for (const a of [-0.64, 1.16, 4.35]) {
      c.beginPath()
      c.arc(0, 0, 405, a, a + 0.21)
      c.strokeStyle = accent
      c.lineWidth = 4
      c.stroke()
      dot(c, 405 * Math.cos(a), 405 * Math.sin(a), 5, accent)
    }
  })
}

function backdrop(c: Pen, w: number, h: number, x: number, y: number, vertical: boolean) {
  rect(c, 0, 0, w, h, 0, '#151719')
  const g = c.createRadialGradient(x, y, 0, x, y, vertical ? 657 : 797)
  g.addColorStop(0, '#b54511')
  g.addColorStop(0.25, '#602c16')
  g.addColorStop(0.63, '#2a1f1a')
  g.addColorStop(1, '#151719')
  rect(c, 0, 0, w, h, 0, g)
  for (let i = 16; i < w; i += 28) {
    for (let j = 16; j < h; j += 28)
      dot(c, i, j, 1.55, '#ffefdb30')
  }
  dial(c, x, y, vertical ? 1.13 : 1)
  const fade = c.createLinearGradient(0, vertical ? 758 : 714, 0, vertical ? 955 : 843)
  fade.addColorStop(0, '#15171900')
  fade.addColorStop(1, '#151719db')
  rect(c, 0, 0, w, h, 0, fade)
  const m = vertical ? 53 : 74
  for (const u of [m, w - m]) {
    for (const v of [65, h - 65])crosshair(c, u, v, 16, white)
  }
  for (let i = 0; i < (vertical ? 12 : 6); i++)layer(c, m + 51 + 18 * i, 54, 1, 1, () => rect(c, 0, 0, 10, 26, 0, accent), 0.38)
  label(c, 'NX / 01', w - m - (vertical ? 133 : 91), 67, 30, '#d6d4ce', 175)
  const count = vertical ? 36 : 72
  for (let i = 0; i <= count; i++) {
    const u = m + 54 + (w - 2 * m - 108) * i / count
    const major = i % 6 === 0
    rect(c, u, h - 74, major ? 4 : 2, major ? 23 : 11, 0, major ? accent : '#a6a59e99')
  }
  const image = c.getImageData(0, 0, w * 2, h * 2)
  let seed = 97
  for (let i = 0; i < image.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    const n = (seed / 4294967296 - 0.5) * 14
    for (let j = 0; j < 3; j++)image.data[i + j] += n
  }
  c.putImageData(image, 0, 0)
}

function ring(c: Pen, x: number, r: number, i: number) {
  layer(c, x, 0, 1, 1, () => {
    const edge = (dx: number, dy: number, width: number, fill: CanvasGradient | string) => {
      c.beginPath()
      c.ellipse(dx, dy, r * 0.515, r, 0, 0, tau)
      c.lineWidth = width
      c.strokeStyle = fill
      c.stroke()
    }
    const rim = grad(c, 0, -r, 0, r, '#fff1ce', '#ff9c48', '#e0410b', '#ff6c20', '#ffbc52')
    const depth = grad(c, 0, -r, 0, r, '#ca5c31', '#9b2600', '#ff7214', '#92300a', '#d23900')
    lift(c, () => edge(-1, 0, 12, '#fb4504'), 30, 0, '#ff5617cc')
    for (let j = 6; j >= 1; j--)edge(-j, j * 0.31, 15, depth)
    edge(0, 0, 14, rim)
    edge(2, 0, 4, grad(c, 0, -r, 0, r, '#fffced', '#ffd897', '#ff7d20', '#ffbe64'))
    if (i === 0 || i === 4) {
      for (let a = 0; a < 48; a++) {
        const rad = tau * a / 48
        const u = Math.cos(rad)
        const v = Math.sin(rad)
        stroke(c, (r * 0.515 - 5) * u, (r - 5) * v, (r * 0.515 + 6) * u, (r + 6) * v, '#8f321964', 1.1)
      }
    }
  }, 0.26)
}

function tunnel(c: Pen, x: number, y: number, k: number) {
  layer(c, x, y, k, 1, () => {
    for (const i of [0, 1, 2, 3, 4]) {
      const r = [146, 127, 118, 127, 146][i]
      ring(c, (i - 2) * 54, r, i)
    }
    c.lineJoin = 'round'
    lift(c, () => path(c, bolt, '#141415', '#101112', 13), 32, 14, '#210b04cb')
    const side = grad(c, -100, 18, 119, 55, '#be4812', '#ff7637', '#982702')
    for (let j = 9; j > 0; j--)layer(c, 0, j, 1, 1, () => path(c, bolt, side, '#211813', 2))
    const light = grad(c, -126, -47, 135, 21, '#fffef5', '#fff0cb', '#ffac52', '#ff6d1d', '#ff5017')
    path(c, bolt, light, '#171718', 4)
    path(c, 'M-176 10L45 -101L-1 -3Z', '#fffcee7a')
    path(c, 'M-49 95L0 -4L173 -21Z', '#ff510e45')
    path(c, 'M-168 4L45 -100L14 -21L161 -21', '', '#fff7dfbd', 1.8)
  }, -0.19)
}

export function draw(vertical: boolean) {
  const w = vertical ? 1080 : 1920
  const h = vertical ? 1440 : 1080
  const canvas = document.createElement('canvas')
  canvas.width = w * 2
  canvas.height = h * 2
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.scale(2, 2)
  const x = vertical ? 540 : 1314
  const y = vertical ? 459 : 443
  const art = () => {
    tunnel(c, x, y, vertical ? 2.17 : 1.63)
    if (vertical) {
      label(c, 'Flash Nexus', 540, 927, 162, white, 951)
      label(c, lead, 540, 1090, 91, white, 930, true)
      label(c, subject, 540, 1232, 142, accent, 957, true)
    }
    else {
      label(c, 'Flash', 304, 335, 233, white, 653, false, true)
      label(c, 'Nexus', 304, 556, 233, accent, 653, false, true)
      label(c, lead + subject, 960, 848, 101, white, 1322, true)
    }
  }
  art()
  const layer = canvas.toDataURL()
  backdrop(c, w, h, x, y, vertical)
  art()
  return {
    layer,
    image: canvas.toDataURL(),
  }
}
