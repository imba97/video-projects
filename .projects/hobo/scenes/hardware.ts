import type { C } from './ink.ts'
import { at, box, dot, ink, label, lime, mono, orange, paper, path, white } from './ink.ts'

export function computer(c: C, t: number, happy = true) {
  box(c, -140, 120, 300, 66, 20, ink)
  box(c, -170, 108, 294, 71, 18, '#e7c998')
  box(c, -185, -161, 396, 300, 36, '#d0ab7b')
  box(c, -200, -161, 353, 300, 36, white)
  box(c, -171, -132, 295, 206, 27, '#c09c76')
  box(c, -160, -122, 284, 195, 26, ink)
  const blink = Math.min(1, Math.abs(t % 3.1 - 1.4) * 16)
  const look = 9 * Math.sin(t * 1.9)
  for (const x of [-54, 23])
    box(c, x + look, -47 - blink * 20, 16, 6 + blink * 37, 8, lime, ink, 0)
  at(c, look, 0, () => path(c, happy ? 'M-37 -9 Q-14 15 11 -9' : 'M-32 0 Q-14 -17 5 -1', lime, 8))
  path(c, 'M-135 -89 H-91 M-79 -89 H-68', '#63738c', 6)
  dot(c, -144, 102, 11, ink)
  dot(c, -144, 102, 6, orange)
  box(c, -55, 96, 146, 11, 5, ink, ink, 0)
  for (let i = 0; i < 5; i++)
    path(c, `M174 ${18 + i * 16} h16`, ink, 5)
  path(c, 'M-140 155 H-95 M-80 155 H-74', ink, 6)
}

export function suitcase(c: C) {
  box(c, -59, -143, 118, 71, 17, '#d99f60')
  box(c, -39, -123, 78, 50, 6, paper)
  box(c, -174, -96, 355, 217, 24, ink)
  box(c, -184, -106, 343, 217, 24, orange)
  box(c, -168, -90, 310, 184, 18, '#ff8249', '#c54228', 3)
  for (const x of [-131, 96]) {
    box(c, x, -106, 28, 217, 5, '#e9b56c', ink, 5)
    box(c, x - 5, -32, 38, 49, 6, white, ink, 5)
    path(c, `M${x + 9} -10 h10`, ink, 5)
  }
  at(c, -5, 0, () => {
    box(c, -78, -45, 156, 90, 13, white, ink, 5)
    path(c, 'M-44 -18 V19 M-44 8 Q-14 8 -14 -13', ink, 5)
    for (const [x, y] of [
      [-44, -19],
      [-44, 19],
      [-14, -14],
    ]) {
      dot(c, x, y, 9, ink)
      dot(c, x, y, 4, orange)
    }
    label(c, 'Git', 4, 3, 38, ink)
  }, -9)
}

export function server(c: C, t: number) {
  box(c, -153, -153, 341, 332, 26, ink)
  for (let i = 0; i < 3; i++) {
    const y = -170 + i * 111
    box(c, -174, y, 357, 108, 22, '#dfbc8f')
    box(c, -183, y, 327, 108, 22, white)
    box(c, -155, y + 26, 156, 56, 11, ink)
    for (let j = 0; j < 6; j++)
      path(c, `M${-133 + j * 22} ${y + 42} v24`, '#697386', 6)
    for (let j = 0; j < 2; j++) {
      dot(c, 49 + j * 47, y + 55, 17, ink)
      dot(c, 49 + j * 47, y + 55, 10, j === 0 || Math.sin(t * 6 + i) > 0
        ? lime
        : '#536072')
    }
  }
}

export function key(c: C) {
  path(c, 'M-12 -12 H62 L77 2 L61 17 H47 V7 H30 V17 H-15', ink, 6, '#ffd664')
  dot(c, -32, 0, 37, ink)
  dot(c, -32, 0, 31, '#ffd664')
  dot(c, -42, 0, 11, ink)
}

export function imprint(c: C, text: string, x: number, y: number, angle: number, scale: number) {
  at(c, x, y, () => {
    const dye = '#c23720'
    box(c, -156, -53, 312, 106, 12, '#fff4dcf5', dye, 8)
    box(c, -144, -41, 288, 82, 6, 'transparent', dye, 3)
    label(c, text, 0, 4, 49, dye, 'center', mono)
  }, angle, scale)
}
