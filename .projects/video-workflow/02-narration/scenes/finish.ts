import type { C } from '../../01-intro/scenes/kit.ts'
import { bg, blue, box, card, cut, fire, go, gray, ink, label, line, mid, mint, mix, sky, step, white, wrap } from '../../01-intro/scenes/kit.ts'
import { appear, arrow, bars, play, tile, title } from './graphics.ts'

function film(c: C, x: number, y: number, replace: number) {
  card(c, x - 212, y - 139, 424, 278, ink, 25)
  cut(c, x - 190, y - 117, 380, 186, 13, () => {
    for (let i = 0; i < 2; i++) {
      const u = x + (i - replace) * 390
      box(c, u - 190, y - 117, 380, 186, i ? blue : '#496089')
      mid(c, i ? '新画面' : '原画面', u, y - 25, 45, white)
    }
  })
  bars(c, 3, 0, 2.5, x - 190, y + 103, 380, 35, mint, 69)
}

function history(c: C, n: number, t: number) {
  if (n === 32) {
    title(c, '视频工作流')
    for (let i = 0; i < 4; i++) {
      const x = 332 + i * 419
      if (i)
        arrow(c, x - 248, 426, x - 177, go(t, 0.43 + i * 0.48, 0.38))
      tile(c, x, 426, 317, ['配音', '画面', '合成', '收尾'][i], t < 2.4
        ? i === 0
        : i >= 2)
    }
    const p = go(t, 0.31, 1.1)
    for (let j = 0; j < 9; j++) {
      const x = mix(232 + j * 182, 332, p)
      wrap(c, () => bars(c, j + 1, 0, 1.8, -76, 0, 152, 78, blue, 20), x, mix(717, 494, p), 1 - p, 1 - p)
    }
    appear(c, t, 3.82, () => {
      for (let i = 0; i < 2; i++) {
        const x = 1170 + i * 419
        line(c, x, 525, x, 645, gray, 4)
        mid(c, i ? '云素材库' : '花生', x, 706, 53, gray)
      }
    })
    return
  }
  if (n === 33) {
    title(c, t < 7.56
      ? 'Flash Debug  /  最早的做法'
      : '现在  /  本地合成')
    const old = 1 - go(t, 10.84, 1.01)
    const now = go(t, 7.56, 0.68)
    wrap(c, () => {
      tile(c, 363, 374, 376, 'Codex')
      arrow(c, 603, 374, 715, go(t, 1.96, 0.54))
      appear(c, t, 2.26, () => tile(c, 957, 374, 373, '花生', true))
      arrow(c, 1194, 374, 1273, go(t, 3.31, 0.41))
      appear(c, t, 3.52, () => film(c, 1529, 374, go(t, 5.69, 0.65)))
      if (t >= 10.8)
        line(c, 774, 449, 774 + 352 * go(t, 10.8, 0.29), 322, fire, 9)
    }, 0, -55 * (1 - old), 1, old * (1 - 0.63 * now))
    wrap(c, () => {
      tile(c, 363, 701, 462, '配音  +  画面')
      arrow(c, 639, 701, 718)
      tile(c, 957, 701, 373, '本地合成', true)
      arrow(c, 1194, 701, 1274, go(t, 9.26, 0.47))
      appear(c, t, 9.46, () => film(c, 1529, 701, 1))
    }, 0, 30 * (1 - now) - 209 * (1 - old), 1, now)
    return
  }
  title(c, '本地分镜')
  const p = go(t, 1.82, 0.91)
  const x = mix(628, 960, p)
  card(c, x - 470, 223, 940, 580)
  label(c, '分镜', x - 379, 321, 55, blue)
  for (let i = 0; i < 3; i++) {
    const y = 456 + 117 * i
    box(c, x - 390, y - 45, 780, 89, '#edf3ff', 14)
    label(c, `镜头 0${i + 1}`, x - 354, y, 42)
    bars(c, i + 1, 0, 2.2, x - 106, y, 430, 55, blue)
  }
  wrap(c, () => {
    arrow(c, 1144, 514, 1300, 1 - p, gray)
    tile(c, 1535, 514, 365, '云素材库')
  }, 0, 0, 1, 1 - p)
}

function archive(c: C, t: number, img: HTMLImageElement) {
  bg(c, t, true)
  const shrink = go(t, 1.66, 0.92)
  const zip = go(t, 7.46, 0.72)
  wrap(c, () => {
    const w = mix(1640, 838, shrink)
    const h = w * 0.49
    const x = mix(960, 574, shrink)
    cut(c, x - w / 2, 502 - h / 2, w, h, 25, () => c.drawImage(img, x - w / 2, 502 - h / 2, w, w * 9 / 16))
    for (const [i, name] of ['录屏', '截图', '配音', '字幕', '成片'].entries()) {
      const y = 218 + 134 * i
      appear(c, t, [2.22, 2.78, 3.51, 4.49, 5.65][i], () => {
        box(c, 1120, y - 52, 574, 105, i === 4
          ? blue
          : '#20375e', 20)
        mid(c, name, 1408, y, 48, white)
      })
    }
  }, zip * 510, zip * 283, 1 - zip * 0.54, 1 - zip)
  wrap(c, () => {
    box(c, 673, 204, 574, 388, '#f4b643', 30)
    box(c, 673, 159, 263, 156, '#f4b643', 27)
    box(c, 673, 264, 574, 334, '#ffd779', 36)
    for (let i = 0; i < 7; i++)box(c, 946 + 24 * (i % 2), 212 + i * 20, 28, 17, ink, 3)
    mid(c, 'ZIP', 960, 465, 126)
    mid(c, 'Flash Share', 960, 744, 78, white)
  }, 0, (1 - zip) * 90, 1, zip)
}
function draft(c: C, t: number, images: Record<string, HTMLImageElement>) {
  bg(c, t, true)
  const p = go(t, 0, 0.81)
  wrap(c, () => {
    card(c, 157, 118, 1606, 742, white, 38)
    label(c, '投稿草稿 · 示意', 1018, 258, 45, gray)
    label(c, '人声克隆更好了', 1018, 370, 73)
    line(c, 1018, 458, 1643, 458, sky, 4)
    for (const [i, k] of ['标题', '封面'].entries()) {
      const x = 1015 + 257 * i
      label(c, k, x + 68, 562, 50)
      box(c, x, 538, 48, 48, '', 12, blue, 4)
      appear(c, t, 2.76 + i * 0.7, () => mid(c, '✓', x + 25, 564, 44, blue))
    }
    appear(c, t, 1.64, () => {
      box(c, 1018, 670, 378, 98, blue, 24)
      mid(c, '已存草稿', 1207, 719, 52, white)
    })
  }, 0, 0, 1, p)
  const w = mix(1120, 683, p)
  const h = w * 9 / 16
  c.drawImage(images.wide, mix(655, 588, p) - w / 2, mix(486, 420, p) - h / 2, w, h)
  const tall = mix(562, 233, p)
  const x = mix(1550, 784, p)
  const y = mix(486, 606, p)
  box(c, x - tall / 2 - 7, y - tall * 2 / 3 - 7, tall + 14, tall * 4 / 3 + 14, white)
  c.drawImage(images.tall, x - tall / 2, y - tall * 2 / 3, tall, tall * 4 / 3)
}

function outro(c: C, n: number, t: number) {
  const reveal = n === 40
    ? step(t, 0.088, 1.98)
    : 0
  const ask = n === 40
    ? go(t, 2.51, 0.46)
    : 0
  const ready = n === 40
    ? 1
    : go(t, 4.39, 0.76)
  for (let i = 0; i < 2; i++) {
    const x = i ? 1370 : 550
    const active = i === 1 && n === 40 && t < 2.23
    mid(c, i ? '现在' : '开头', x, 174, 75, active ? blue : ink)
    card(c, x - 372, 288, 744, 332, ink, 31)
    const wave = i ? reveal : 1
    line(c, x - 326, 453, x + 326, 453, '#435576', 3)
    if (i && n === 39) {
      wrap(c, () => mid(c, '?', x, 451, 125, mint), 0, 0, 1, 1 - ready)
    }
    if (wave > 0) {
      cut(c, x - 328, 322, 656 * wave, 276, 0, () => {
        bars(c, i ? 40 : 1, i ? 0.088 : 0.18, i ? 2.068 : 2.095, x - 326, 454, 652, 207, mint, 93)
      })
    }
    if (active)
      play(c, x - 326 + 652 * reveal, 454, 128)
  }
  if (n === 39 && t < 4.4) {
    appear(c, t, 0.4, () => mid(c, t > 3.38
      ? '你们觉得呢？'
      : '你会怎么选？', 960, 780, 70, gray))
  }
  wrap(c, () => mid(c, 'Hello 各位好，我是 imba久期。', 960, 780, 78), 0, 0, 1, ready * (1 - ask))
  wrap(c, () => mid(c, '你更喜欢哪一个？', 960, 780, 86, blue), 0, 0, 1, ask)
}
export function finish(c: C, n: number, t: number, images: Record<string, HTMLImageElement>) {
  if (n <= 34) {
    history(c, n, t)
  }
  else if (n === 35) {
    archive(c, t, images.share)
  }
  else if (n === 36) {
    tile(c, 474, 434, 540, '成片  +  封面')
    arrow(c, 811, 434, 1088, go(t, 0.23, 0.69))
    appear(c, t, 0.84, () => tile(c, 1380, 434, 460, '投稿', true))
    mid(c, 'ZIP 留作归档', 474, 662, 48, gray)
  }
  else if (n === 38) {
    draft(c, t, images)
  }
  else {
    outro(c, n, t)
  }
}
