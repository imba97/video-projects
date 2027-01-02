import type { Pen } from './art.ts'
import { accent, amber, dot, grad, ink, layer, lift, path, rect, rust, silver, stroke, text, traffic, white } from './art.ts'

export function bowl(c: Pen, x: number, y: number, k = 1) {
  layer(c, x, y, k, 1, () => {
    dot(c, 2, 75, 72, '#d685531f', 9)
    for (const x of [-42, -12, 20])layer(c, x, -83, 0.72, 0.75, () => path(c, 'M0 28C-20 6 12 6 0 -21', '', '#ed9261', 6))
    stroke(c, -10, 5, 77, -81, ink, 7)
    stroke(c, 6, 4, 96, -62, ink, 7)
    rect(c, -63, -49, 34, 56, 4, '#2f6548')
    for (let i = 0; i < 5; i++) {
      c.beginPath()
      c.arc(-32 + 17 * i, 4, 22, Math.PI, Math.PI * 2)
      c.strokeStyle = i % 2
        ? '#ffa63d'
        : '#ffc75b'
      c.lineWidth = 10
      c.stroke()
    }
    dot(c, 31, -19, 25, white)
    dot(c, 31, -19, 14, '#ffa124')
    path(c, 'M-83 0H83C76 45 47 71 0 73C-47 71 -76 45 -83 0Z', grad(c, -76, 7, 59, 70, '#ffad67', '#fa6950', '#e44737'))
    rect(c, -86, -4, 172, 12, 6, '#ad3c3a')
    rect(c, -32, 66, 64, 10, 5, ink)
    dot(c, -23, 28, 5, ink)
    dot(c, 23, 28, 5, ink)
    path(c, 'M-7 32Q0 45 7 32', '', ink, 4)
  }, -0.06)
}
export function phone(c: Pen, x: number, y: number, k: number, kind: 'web' | 'logs' | 'folder' | 'net' = 'web', angle = 0) {
  layer(c, x, y, k, 1, () => {
    lift(c, () => rect(c, -98, -174, 196, 353, 34, grad(c, -90, -172, 96, 171, '#f7f5ed', '#898c8b', '#424644')), 31, 16, '#0000008a')
    rect(c, -94, -171, 188, 344, 31, '#0b0c0d')
    rect(c, -86, -163, 172, 328, 24, kind === 'web'
      ? '#f7f3e8'
      : '#232626')
    rect(c, -34, -154, 68, 15, 10, '#0a0a0a')
    if (kind === 'web') {
      text(c, '今晚吃什么', 0, -95, 24, ink)
      bowl(c, 0, 2, 0.67)
      rect(c, -61, 95, 122, 32, 5, rust)
      text(c, '换一家', 0, 110, 17)
    }
    else if (kind === 'logs') {
      text(c, 'Flash Debug', 0, -94, 22)
      for (let i = 0; i < 6; i++) {
        const y = -42 + i * 27
        dot(c, -61, y, 4, i === 2
          ? amber
          : accent)
        rect(c, -46, y - 4, [101, 74, 95, 79, 87, 64][i], 8, 3, i === 2
          ? amber
          : '#ffffff86')
      }
    }
    else if (kind === 'folder') {
      folder(c, 0, -9, 0.51)
      text(c, '下载', 0, 97, 24, accent)
    }
    else {
      for (let j = 0; j < 3; j++) {
        c.beginPath()
        c.arc(0, 28, 24 + j * 23, -2.38, -0.76)
        c.lineWidth = 11
        c.strokeStyle = j === 2
          ? silver
          : accent
        c.stroke()
      }
      dot(c, 0, 30, 7, accent)
      text(c, '移动网络', 0, 99, 22)
    }
    rect(c, -29, 149, 58, 5, 3, kind === 'web'
      ? ink
      : white)
  }, angle)
}
export function laptop(c: Pen, x: number, y: number, k: number, kind: 'web' | 'logs' | 'folder' = 'web', angle = 0) {
  layer(c, x, y, k, 1, () => {
    lift(c, () => rect(c, -199, -133, 398, 253, 21, '#131414', '#a6a9a6', 4), 30, 20)
    rect(c, -187, -121, 374, 227, 4, kind === 'web'
      ? '#f7f3e8'
      : '#202224')
    if (kind === 'web') {
      text(c, '今晚吃什么', 0, -92, 21, ink)
      bowl(c, 0, -4, 0.64)
      rect(c, -94, 62, 87, 27, 4, '#ffdcbe')
      rect(c, 6, 62, 87, 27, 4, rust)
      text(c, '换一家', -50, 75, 15, rust)
      text(c, '就这家', 50, 75, 15, white)
    }
    else if (kind === 'logs') {
      traffic(c, -159, -96, 0.64)
      text(c, 'Flash Debug', -161, -59, 26, white, 300, 750, 'left')
      for (const [i, msg] of ['GET    /api/menu', 'POST   /api/orders', '200    OK'].entries()) {
        const y = -8 + i * 36
        rect(c, -165, y - 14, 326, 30, 6, i === 2
          ? '#4a2c20'
          : '#313335')
        text(c, msg, -147, y, 18, i === 2
          ? accent
          : silver, 290, 600, 'left', true)
      }
    }
    else { folder(c, 0, -14, 0.76) }
    path(c, 'M-224 112H224Q222 136 201 136H-201Q-222 136 -224 112Z', grad(c, 0, 112, 0, 137, '#f6f4e9', '#b6b7b1', '#676863'))
    rect(c, -40, 112, 80, 9, 4, '#7e7f7a')
  }, angle)
}
export function folder(c: Pen, x: number, y: number, k = 1) {
  layer(c, x, y, k, 1, () => {
    lift(c, () => path(c, 'M-122 -68Q-122 -96 -94 -96H-31L-5 -73H99Q124 -73 124 -44V75H-122Z', grad(c, -70, -96, 70, 80, '#ff8b38', '#b23a10')))
    for (const i of [-1, 1]) {
      layer(c, i * 11, -7 - i * 5, 1, 1, () => {
        rect(c, -86, -75, 172, 133, 8, white, '#d4d1c8')
        rect(c, -68, -59, 70, 8, 4, silver)
        rect(c, -68, -41, 110, 5, 3, '#cac8ba')
      }, i * 0.095)
    }
    path(c, 'M-129 -18Q-132 -40 -109 -40H109Q132 -40 129 -18L120 70Q118 93 92 93H-92Q-118 93 -120 70Z', grad(c, -72, -72, 72, 75, '#ffbe6d', '#ff761d', '#e54b0e'), '#ffbd83', 2)
    path(c, 'M-27 27L36 4L12 53L2 31L21 15L-2 28Z', '#ffffffc4')
  }, -0.072)
}

// Differentiate the two directions with a log slip and a folded document.
export function parcel(c: Pen, x: number, y: number, k: number, file: boolean) {
  layer(c, x, y, k, 1, () => {
    if (file) {
      lift(c, () => path(c, 'M-53 -68H21L56 -34V62Q56 74 44 74H-44Q-56 74 -56 62V-61Z', white))
      path(c, 'M21 -68V-45Q21 -34 32 -34H56Z', '#cfc8bd')
      rect(c, -69, -29, 85, 40, 8, '#b3370a')
      text(c, 'PNG', -27, -8, 25)
      rect(c, -37, 27, 68, 7, 4, '#babbb7')
      rect(c, -37, 42, 44, 7, 4, '#babbb7')
    }
    else {
      lift(c, () => rect(c, -106, -40, 212, 80, 5, '#1b1d1c', '#ff6a26', 2))
      dot(c, -78, 0, 8, accent)
      text(c, '200  OK', 15, 0, 32, accent, 140, 700, 'center', true)
    }
  }, file
    ? -0.17
    : 0.08)
}

export function browser(c: Pen, x: number, y: number, w: number, h: number, phone = false, vertical = false, url = 'localhost:5173', off = false) {
  const l = x - w / 2
  const top = y - h / 2
  lift(c, () => rect(c, l - 6, top - 6, w + 12, h + 12, phone ? 39 : 12, ink, '#a5a5a1', 3), 48, 22)
  rect(c, l, top, w, h, phone ? 34 : 8, '#f7f3e8')
  rect(c, l + 9, top + 10, w - 18, 54, 6, '#e0ded6')
  if (!phone) {
    for (let i = 0; i < 3; i++)dot(c, l + 28 + i * 20, top + 37, 6, [amber, silver, rust][i])
  }
  text(c, url, x + (phone ? 0 : 21), top + 38, phone ? 21 : 26, ink, w - (phone ? 38 : 181))
  if (phone)
    rect(c, x - 44, top + h - 19, 88, 6, 3, ink)
  if (off) {
    text(c, '连接已断开', x, y, 34, '#5c5d58')
    return
  }
  const k = phone ? 0.81 : 1
  text(c, '今晚吃什么', x, top + 119, 46 * k, ink)
  bowl(c, x, top + 237, k * 0.83)
  text(c, '豚骨拉面', x, top + 343, 33 * k, ink)
  for (const [i, s] of ['换一家', '就这家'].entries()) {
    const bw = vertical
      ? w - 56
      : phone
        ? (w - 34) / 2
        : 190
    const bx = vertical
      ? x
      : x + (i - 0.5) * (bw + (phone ? 6 : 22))
    const by = top + 418 + (vertical
      ? i * 79
      : 0)
    rect(c, bx - bw / 2, by - 31, bw, 62, 5, i ? rust : '#ffdebc')
    text(c, s, bx, by, phone ? 24 : 28, i ? white : rust)
  }
}
