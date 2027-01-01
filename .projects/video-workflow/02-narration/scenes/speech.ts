import type { C } from '../../01-intro/scenes/kit.ts'
import { bg, blue, box, card, fire, go, gray, ink, label, line, mid, mint, mix, sky, step, white, wrap } from '../../01-intro/scenes/kit.ts'
import { appear, bars, play, title } from './graphics.ts'

function correction(c: C, n: number, t: number) {
  const showOld = n === 14 || (n === 13 && t >= 1.25)
  const plus = n < 15
    ? 0
    : n === 15
      ? go(t, 0.36, 0.33)
      : 1
  const stack = n === 16
    ? go(t, 1.28, 0.62)
    : 0
  const y = 414 + 185 * stack
  const dark = n === 13 || (n === 16 && t < 1.3)
  if (dark)
    bg(c, t, true)
  const fg = dark ? white : ink
  const accent = dark ? mint : blue
  if (n <= 14 || (n === 16 && t > 1.3)) {
    const prefix = n === 16
      ? '改词后'
      : '原句'
    title(c, prefix, dark)
  }
  function phrase(y: number, p: number, first: boolean) {
    const start = 470
    for (const [i, ch] of [...'再调一次接口。'].entries()) {
      const x = start + (i + (i >= 2
        ? p
        : 0)) * 142
      const special = i === 1 && (showOld || first || p > 0)
      mid(c, ch, x, y, 133, special
        ? (p ? accent : fire)
        : fg)
    }
    if (p)
      wrap(c, () => mid(c, '用', 0, 0, 133, accent), start + 284, y, Math.max(0.01, p), p)
  }
  phrase(y, plus, false)
  if (n === 13 || (n === 16 && t < 1.29)) {
    const at = n === 13
      ? 1.148
      : 0.088
    const end = n === 13
      ? 2.083
      : 1.083
    bars(c, n, at, end, 400, 716, 1120, 116, mint, 134)
    if (t >= at && t <= end)
      play(c, 400 + 1120 * step(t, at, end - at), 716, 84)
  }
  if (n === 14) {
    mid(c, 'tiáo', 612, 559, 71, fire)
    appear(c, t, 0.55, () => {
      line(c, 784, 565, 949, 565, gray, 5)
      mid(c, '调用   diào', 1232, 559, 71, blue)
    })
    appear(c, t, 2.35, () => mid(c, '调节', 612, 679, 55, gray))
  }
  if (n === 15) {
    box(c, 677 + 142 * plus, 326, 7, 172, fire, 3)
  }
  if (n === 16) {
    wrap(c, () => {
      phrase(314, 0, true)
      mid(c, 'tiáo', 612, 427, 60, fire)
      mid(c, 'diào', 612, 724, 60, blue)
      box(c, 696, 682, 116, 8, blue, 4)
    }, 0, 0, 1, stack)
    appear(c, t, 4.8, () => mid(c, '意思不变，换个说法', 960, 862, 54, gray))
  }
}

function sentence(c: C, n: number, t: number) {
  const lines = [
    '虽然我们俩打开的是同一个页面，',
    '用的也是同一个账号，',
    '甚至连手机的型号都一样，',
    '但是我俩进这个页面的方式不一样。',
  ]
  if (n === 17 && t < 4.55) {
    mid(c, '每个字都念对了', 960, 373, 96)
    appear(c, t, 2.38, () => mid(c, '连起来呢？', 960, 577, 118, blue))
    return
  }
  const split = n === 19
    ? go(t, 2.27, 0.6)
    : 0
  const tracks = n === 19
    ? go(t, 3.46, 0.69)
    : 0
  const scale = mix(1, 0.61, tracks)
  wrap(c, () => {
    const focus = n === 18
      ? go(t, 4.39, 0.44) - go(t, 9.59, 0.41)
      : 0
    const bracket = n === 18
      ? go(t, 0.55, 2.48)
      : 0
    if (bracket) {
      line(c, 262, 250, 262, 250 + 438 * bracket, blue, 7)
      line(c, 262, 250, 307, 250, blue, 7)
      if (bracket > 0.98)
        line(c, 262, 688, 307, 688, blue, 7)
    }
    for (const [i, s] of lines.entries()) {
      const y = 251 + i * 146 + (i === 3
        ? 118 * split
        : 0)
      const on = n === 17
        ? go(t, [4.72, 7.58, 9.18, 11.04][i], 0.36)
        : 1
      const accent = i === 0 || i === 3
      wrap(c, () => {
        if (i === 2 && focus)
          box(c, 325, y - 57, 931 * focus, 114, '#ffe2d5', 16)
        if (accent)
          label(c, s.slice(0, 2), 343, y, 75, blue)
        label(c, s.slice(accent ? 2 : 0), 343 + (accent ? 150 : 0), y, 75, ink)
        if (n === 18 && i === 2 && t >= 6.36 && t < 10)
          box(c, 1247, y - 47, 7, 94, fire, 3)
      }, 0, (1 - on) * 26, 1, on * (i === 2
        ? 1
        : 1 - 0.68 * focus))
    }
    if (split)
      line(c, 326, 674, 1558, 674, fire, 6 * split)
  }, -56 * tracks, 6 * tracks, scale)
  if (n === 19) {
    for (const i of [0, 1]) {
      const p = go(t, i ? 5.86 : 3.75, 0.54)
      const join = go(t, 7.79, 0.74)
      const x = mix(1425, i ? 1320 : 600, join)
      const y = mix(i ? 520 : 288, 742, join)
      wrap(c, () => {
        card(c, -329, -86, 658, 172, ink, 28)
        bars(c, 17, i ? 11.143 : 5.42, i ? 13.018 : 10.863, -294, 0, 588, 124)
      }, x, y, 0.96 + 0.04 * p, p)
    }
    appear(c, t, 8.75, () => play(c, 960, 742, 117))
  }
}

function pauses(c: C, n: number, t: number) {
  bg(c, t, true)
  const short = n === 24
  const trim = n < 23
    ? 0
    : n === 23
      ? go(t, 0.48, 1.46)
      : 1
  const listen = n === 21 || (short && t < 5.08)
  const zoom = n === 22
    ? go(t, 2.79, 1.12)
    : n === 23
      ? 1 - go(t, 2.71, 0.84)
      : 0
  const gap = mix(0.98, 0.28, trim)
  const px = 264 + 178 * zoom
  const center = 960
  const a = center - gap * px / 2
  const b = center + gap * px / 2
  const cy = 554
  const head = short ? 2.213 : 2.913
  const status = [
    '分两段生成',
    '直接拼接',
    '停顿从哪儿来？',
    '剪掉多余的空白',
    '修剪后',
  ][n - 20]
  title(c, status, true)
  const sentence = ['虽然这两个按钮看起来一模一样，', '但是点下去以后发出去的请求完全不同。']
  if (n === 20) {
    for (let i = 0; i < 2; i++) {
      const x = i ? 1394 : 526
      card(c, x - 421, 236, 842, 211, '#21375f')
      mid(c, i ? '但是点下去以后' : '虽然这两个按钮', x, 296, 54, mint)
      mid(c, i ? '发出去的请求完全不同。' : '看起来一模一样，', x, 385, 54, white)
    }
  }
  else if (listen) {
    mid(c, t < head
      ? sentence[0]
      : sentence[1], 960, 312, 78, white)
  }
  const from = a - 1.845 * px
  const to = b + 2.62 * px
  const blocks = go(t, 1.39, 0.64)
  const opening = n === 20
    ? (1 - blocks) * 90
    : 0
  const move = short
    ? go(t, 7.12, 0.56) * 22
    : 0
  const leftOffset = -opening + move
  const rightOffset = opening - move
  const reveal = n === 22
    ? go(t, 3.57, 0.4)
    : 0
  const showGap = n === 22 || n === 23
  const y = n === 20
    ? 647
    : cy
  for (const i of [0, 1]) {
    const dx = i ? rightOffset : leftOffset
    const muted = showGap && n === 22 && ((!i && t > 6.25 && t < 8.4) || (i && t >= 3.55 && t < 6.25))
    wrap(c, () => {
      const x = i
        ? center + 4
        : from - 20
      const size = i
        ? to - center + 16
        : center - from + 16
      box(c, x, y - 129, size, 258, muted ? '#293c61' : '#1d4fa7', 20)
      if (showGap) {
        const amount = i
          ? b - center
          : center - a
        box(c, i
          ? center + 4
          : a, y - 126, amount - 4, 252, '#ef9467', 4)
      }
      bars(c, 21, i ? 2.913 : 0.088, i ? 5.533 : 1.933, i ? b : from, y, (i ? 2.62 : 1.845) * px, 201, mint, i ? 153 : 107)
    }, dx, 0)
  }
  if (listen && t >= 0.088 && t <= (short ? 4.833 : 5.533))
    play(c, from + (t - 0.088) * px, cy, 149)
  if (showGap) {
    const p = n === 22
      ? go(t, 0.79, 0.28)
      : 1
    wrap(c, () => {
      mid(c, `≈ ${gap.toFixed(2)} 秒`, center, 285, 91, white)
      line(c, a, 385, b, 385, fire, 5)
      for (const x of [a, b])line(c, x, 367, x, 403, fire, 5)
    }, 0, 0, 1, p)
    if (reveal) {
      wrap(c, () => {
        label(c, '前段尾部', 866, 799, 55, t > 6.25 && t < 8.4
          ? sky
          : mint, 'right')
        label(c, '后段开头', 1054, 799, 55, t >= 3.55 && t < 6.25
          ? sky
          : mint)
        line(c, 960, 703, 960, 846, fire, 4)
      }, 0, 0, 1, reveal)
    }
  }
  if (short && t >= 5.08) {
    appear(c, t, 5.08, () => mid(c, '调整间隔', 960, 295, 80, white))
    appear(c, t, 6.84, () => {
      for (const d of [-1, 1]) {
        const x = 960 + d * (115 - move)
        line(c, x, 803, x - d * 66, 803, fire, 8)
        for (const sign of [-1, 1])line(c, x - d * 66, 803, x - d * 44, 803 + sign * 21, fire, 8)
      }
    })
  }
}
export function speech(c: C, n: number, t: number) {
  if (n < 17)
    correction(c, n, t)
  else if (n < 20)
    sentence(c, n, t)
  else pauses(c, n, t)
}
