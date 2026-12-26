import type { C } from './ink.ts'
import { computer, key } from './hardware.ts'
import { at, blue, box, dot, ink, label, lime, orange, path, star, stock, white } from './ink.ts'
import { laptop } from './travel.ts'

function layer() {
  const canvas = document.createElement('canvas')
  canvas.width = 1920
  canvas.height = 1080
  const c = canvas.getContext('2d')!
  c.lineJoin = 'round'
  c.lineCap = 'round'
  return c
}

function desk(c: C) {
  stock(c)
  path(c, 'M-20 940 Q450 827 960 885 Q1520 822 1940 935 V1110 H-20Z', ink, 7, '#ffcf86')
  path(c, 'M-10 1010 H174 M103 1036 H248 M1669 1020 H1801 M1846 1020 H1960', '#d99456', 8)
  for (const dir of [-1, 1]) {
    at(c, 960 + dir * 851, dir === 1
      ? 621
      : 457, () => {
      path(c, 'M-162 0 H149 Q139 -38 73 -33 Q22 -133 -52 -49 Q-109 -54 -114 -19 Q-159 -29 -162 0Z', ink, 5, white)
      path(c, 'M-61 27 H28 M58 27 H87', ink, 5)
    }, 0, 0.87)
  }
  star(c, 139, 262, 1.25, orange, -10)
  star(c, 1764, 171, 1.05, white, 13)
  star(c, 1797, 345, 0.68, blue, 10)
  star(c, 211, 695, 0.72, white, -14)
}

function headline(c: C) {
  const size = 118
  const x = 960 - size * 5.38
  at(c, x + size * 5.96, 210, () => box(c, -125, -59, 250, 135, 15, lime, ink, 0), -4)
  const text = '远程开发，私钥怎么办？'
  for (const [i, character] of [...text].entries()) {
    const px = x + size * i
    const color = i >= 5 && i < 7
      ? blue
      : ink
    c.font = '900 118px "Microsoft YaHei", sans-serif'
    c.strokeStyle = color
    c.lineWidth = 4
    c.textBaseline = 'middle'
    c.strokeText(character, px, 211)
    c.fillStyle = color
    c.fillText(character, px, 211)
  }
}

function artwork(c: C) {
  headline(c)
  for (const dir of [-1, 1]) {
    const x = 960 + dir * 523
    const y = 532
    const bend = x - dir * 54
    const line = `M${x} 637 V730 Q${x} 787 ${bend} 787 H960`
    path(c, line, ink, 19)
    path(c, line, blue, 10)
    at(c, x, y, () => computer(c, dir < 0
      ? 0.9
      : 2.55), dir * 8, 0.64)
    for (let j = 0; j < 3; j++)
      at(c, x + dir * 105, y - 122, () => path(c, 'M0 -23 V-55', ink, 10), dir * (12 + 24 * j))
  }
  at(c, 960, 639, () => {
    laptop(c, () => {
      box(c, -330, -216, 660, 432, 0, blue, ink, 0)
      for (let i = -10; i <= 10; i++) {
        for (let j = -7; j <= 7; j++)
          dot(c, i * 32, j * 32, 2.3, '#ffffff36')
      }
      label(c, 'Hobo', 0, -26, 221, ink, 'center', 'Arial Black, Arial', 900)
      label(c, 'Hobo', -6, -37, 221, white, 'center', 'Arial Black, Arial', 900)
    })
  }, 0, 0.99)
  at(c, 1117, 831, () => key(c), -20, 3.32)
  star(c, 1166, 692, 0.65, orange, 10)
  star(c, 710, 767, 0.82, lime, -10)
}

const background = layer()
desk(background)
const foreground = layer()
artwork(foreground)
background.drawImage(foreground.canvas, 0, 0)
document.body.append(background.canvas, foreground.canvas)
