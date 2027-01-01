import type { C } from '../../01-intro/scenes/kit.ts'
import { blue, box, card, cut, fire, go, gray, ink, label, line, mid, mint, mix, sky, white, wrap } from '../../01-intro/scenes/kit.ts'
import { appear, bars, play, title } from './graphics.ts'

function nine(c: C, y: number, focus: number, active: boolean, update: number) {
  for (let i = 0; i < 9; i++) {
    const x = 216 + i * 186
    const select = i === focus
    const strong = select && active
    card(c, x - 83, y - 111, 166, 222, strong ? blue : white, 23)
    mid(c, String(i + 1).padStart(2, '0'), x, y - 48, 46, strong ? white : gray)
    const newWave = select && update > 0
    bars(c, newWave
      ? 16
      : i + 1, 0.06, newWave ? 1.12 : 1.9, x - 64, y + 40, 128, 65, strong ? mint : blue, 22)
    if (newWave && update < 1)
      play(c, x - 65 + update * 130, y + 40, 44)
  }
}

function local(c: C, n: number, t: number) {
  if (n === 25) {
    title(c, '局部渲染')
    const audio = go(t, 6.14, 0.67)
    const selected = go(t, 1.65, 0.58)
    for (let i = 0; i < 5; i++) {
      const x = 328 + i * 316
      const cy = 488 - 106 * audio
      const redo = i === 2
        ? go(t, 3.81, 1.48)
        : 0
      card(c, x - 143, cy - 143, 286, 286, white, 24)
      box(c, x - 119, cy - 114, 238, 144, sky, 12)
      box(c, x - 119, cy - 114, 238 * redo, 144, blue, 12)
      mid(c, '▶', x, cy - 44, 53, redo > 0.5
        ? white
        : blue)
      mid(c, `镜头 0${i + 5}`, x, cy + 85, 43)
      wrap(c, () => {
        box(c, x - 143, 579, 286, 172, ink, 22)
        bars(c, 5 + i, 0.15, 2.2, x - 118, 666, 236, 94)
      }, 0, 34 * (1 - audio), 1, audio)
    }
    wrap(c, () => box(c, 803, 329 - 106 * audio, 314, 318 + 229 * audio, '', 26, blue, 7), 0, 0, 1, selected)
    return
  }
  title(c, '测试稿  /  九段配音')
  const on = n === 27 || t > 4.1
  const redo = n === 27
    ? go(t, 1.23, 1.28)
    : 0
  const plus = n === 27
    ? go(t, 0.24, 0.38)
    : 0
  nine(c, 353, 7, on, redo)
  if (n === 26 && t < 3.96) {
    mid(c, '再调用一次接口。', 960, 666, 92)
    box(c, 778, 747, 100, 9, blue, 4)
  }
  else {
    const x = 1518
    line(c, x, 464, x, 550, blue, 6)
    card(c, 355, 541, 1254, 227)
    label(c, '08', 420, 659, 75, blue)
    label(c, '再调', 629, 659, 95)
    if (plus)
      wrap(c, () => mid(c, '用', 0, 0, 95, blue), 872, 659, plus, plus)
    label(c, '一次接口。', 830 + 95 * plus, 659, 95)
    if (n === 27)
      appear(c, t, 3.23, () => mid(c, '重新生成 1 段，复用 8 段', 960, 862, 49, blue))
  }
}

// The original recordings (05/06) start at 107.2 s into the test script.
// Keep the scale and crop fixed across edits so the shorter take is visible.
const old = 3.391
const fresh = 3.087
const unit = 540
const px = (s: number) => 1060 + (s - old) * unit
function audio(c: C, y: number, after: boolean, offset = 0) {
  const cutAt = px(after ? fresh : old)
  const left = 386
  const right = 1736
  cut(c, left, y - 89, right - left, 178, 23, () => {
    box(c, left, y - 89, cutAt - left - 7, 178, ink)
    box(c, cutAt, y - 89, right - cutAt, 178, blue)
    bars(c, after ? 42 : 41, old + (left - 1060) / unit, old + (right - 1060) / unit, left, y, right - left, 123, mint, 172)
  })
  play(c, cutAt + offset, y, 92)
}

function timing(c: C, n: number, t: number) {
  title(c, n === 29
    ? '测试稿  /  字幕留在原位的示意'
    : '测试稿  /  第八段与第九段')
  if (n === 31) {
    const p = go(t, 7.39, 1.18)
    const out = go(t, 10.97, 0.91)
    wrap(c, () => {
      const dx = -0.304 * unit * p
      mid(c, '第九段', 960, 242, 65)
      wrap(c, () => {
        card(c, 465, 377, 1124, 217, ink)
        bars(c, 41, old, old + 2, 489, 485, 1080, 146)
        for (const [j, w] of ['看到这儿，', '咱们', '再回头看'].entries()) {
          const width = [222, 418, 428][j]
          const x = [489, 719, 1145][j]
          box(c, x, 621, width, 97, blue, 13)
          mid(c, w, x + width / 2, 672, 43, white, width - 14)
        }
        play(c, 489, 539, 204)
      }, dx, 0)
      appear(c, t, 3.67, () => mid(c, t < 8
        ? '段内位置不变'
        : '音频和字幕一起提前 304 毫秒', 960, 845, 54, blue))
    }, 0, -45 * out, 1, 1 - out)
    wrap(c, () => nine(c, 497, 8, true, 0), 0, 50 * (1 - out), 1, out)
    return
  }
  if (n === 29) {
    const p = go(t, 0.34, 0.54)
    const x = mix(px(old), px(fresh), p)
    label(c, '配音', 160, 402, 54)
    cut(c, 348, 290, 1424, 240, 0, () => wrap(c, () => audio(c, 402, false), x - px(old), 0))
    label(c, '字幕', 160, 656, 54)
    box(c, px(old), 584, 623, 144, blue, 19)
    mid(c, '看到这儿，', px(old) + 311, 657, 63, white)
    line(c, x, 502, x, 728, fire, 6)
    if (p > 0)
      box(c, x, 584, px(old) - x, 144, '#ff794737', 6)
    return
  }
  const times = n === 30
  const show = go(t, times ? 3.87 : 1.24, 0.52)
  for (const i of [0, 1]) {
    const y = i ? 675 : 356
    const x = px(i ? fresh : old)
    wrap(c, () => {
      label(c, i ? '修改后' : '修改前', 137, y, 50, gray)
      audio(c, y, !!i)
      label(c, times ? '看到这儿，' : '第九段', x + 36, y - 145, 49, blue)
      if (!times)
        label(c, '第八段', 422, y - 145, 49, ink)
      if (times)
        appear(c, t, i ? 4.63 : 1.72, () => label(c, i ? '01:50.3' : '01:50.6', 1720, y - 145, 61, ink, 'right'))
    }, 0, 0, 1, i ? show : 1)
  }
  if (!times) {
    appear(c, t, 3.2, () => {
      line(c, px(fresh), 819, px(old), 819, fire, 6)
      for (const x of [
        px(old),
        px(fresh),
      ])line(c, x, 803, x, 835, fire, 5)
      mid(c, '短了约 0.3 秒', 969, 884, 54, blue)
    })
  }
}
export function edit(c: C, n: number, t: number) {
  if (n <= 27)
    local(c, n, t)
  else timing(c, n, t)
}
