import type { C } from './ink.ts'
import { arrive, at, blue, box, dot, ink, label, lime, mono, orange, paper, path, pop, star, white } from './ink.ts'

export function scenery(c: C, t: number) {
  // 固定窗框，远处山脉和近处立柱以不同速度掠过。
  box(c, -462, -360, 922, 522, 114, '#d8c6a7')
  box(c, -446, -346, 892, 488, 102, white)
  box(c, -424, -322, 848, 438, 85, '#8fd4ff')
  c.save()
  c.clip()
  dot(c, 228, -227, 58, '#ffcf53')
  for (let i = 0; i < 3; i++) {
    at(c, 420 - i * 389 - t * 23, -263 + i % 2 * 60, () => {
      path(c, 'M-95 0 H82 Q79 -24 36 -23 Q3 -82 -43 -27 Q-79 -28 -95 0Z', ink, 4, white)
    }, 0, 0.85)
  }
  for (let i = 0; i < 6; i++) {
    at(c, i * 368 - 620 - (t * 72) % 368, -42, () => {
      path(c, 'M-260 150 L-38 -132 Q-7 -164 27 -131 L280 150 Z', ink, 5, '#5d92bc')
      path(c, 'M-120 -27 L-38 -132 Q-7 -164 27 -131 L117 -31 L54 -61 L21 -43 L-12 -68 L-45 -44 L-79 -53Z', ink, 5, white)
    })
  }
  for (let i = 0; i < 9; i++)
    dot(c, i * 169 - 540 - (t * 172) % 169, 86, 150, '#67ae74')
  at(c, 620 - ((t * 515) % 1270), 0, () => {
    box(c, -10, -342, 20, 570, 4, '#45688a', ink, 4)
    path(c, 'M-40 -245 H42', ink, 10)
  })
  c.restore()
}

export function laptop(c: C, screen: () => void) {
  box(c, -354, -244, 708, 485, 24, '#9ba7bc', ink, 8)
  box(c, -341, -232, 682, 462, 15, ink)
  dot(c, 0, -226, 3, '#7e90a4')
  c.save()
  c.beginPath()
  c.roundRect(-330, -216, 660, 432, 6)
  c.clip()
  screen()
  c.restore()
  path(c, 'M-357 234 H357 L429 278 Q433 302 393 303 H-393 Q-430 302 -429 278Z', ink, 8, '#a6b7ca')
  path(c, 'M-357 234 H357 L429 278 H-429Z', ink, 7, white)
  path(c, 'M-91 278 H91 L79 289 H-79Z', ink, 3, ink)
  for (let i = -6; i <= 6; i++)
    path(c, `M${i * 48 - 16} 253 h32`, ink, 8)
}

export function coffee(c: C, t: number) {
  path(c, 'M-60 -81 H60 L43 92 H-43Z', ink, 7, white)
  path(c, 'M-57 -39 H57 L48 47 H-48Z', ink, 6, orange)
  box(c, -68, -98, 136, 23, 7, ink)
  box(c, -58, -109, 116, 15, 4, '#657997', ink, 5)
  star(c, 0, 4, 0.69, white)
  for (let i = 0; i < 2; i++) {
    const offset = Math.sin(t * 3 + i) * 9
    path(c, `M${-17 + i * 32} -136 q${offset + 18} -16 0 -32 t0 -32`, ink, 5)
  }
}

export function travel(c: C, t: number) {
  at(c, 1321, 505, () => scenery(c, t))
  path(c, 'M768 794 H1857', ink, 7)
  path(c, 'M805 813 H1170 M1535 813 H1794', ink, 4)
  at(c, 824, 699, () => coffee(c, t), 0, 0.98)
  at(c, 113, 206, () => {
    path(c, 'M0 0 H92', blue, 8)
    label(c, 'REMOTE DEVELOPMENT', 116, 2, 32, blue, 'left', mono)
  })
  const a = arrive(t, 0.12)
  label(c, '出差写代码，', 103, 363, 107)
  c.save()
  c.globalAlpha *= a
  label(c, '用哪台电脑？', 103, 510 + 62 * (1 - a), 107, blue)
  c.restore()
  at(c, 397, 702, () => {
    box(c, -282, -58, 564, 116, 16, lime)
    label(c, '我的轻薄本 + Codex', 0, 3, 53, ink, 'center')
  }, -3, pop(t, 1.19))
  star(c, 1785, 205, 0.96, orange, 5 * t)
  star(c, 808, 343, 0.65, paper, 12)
}
