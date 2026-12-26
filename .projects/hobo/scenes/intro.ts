import type { C } from './ink.ts'
import { makeScene2D } from '@motion-canvas/2d'
import { all, createSignal, delay, easeInOutCubic, easeOutBack, easeOutCubic, linear } from '@motion-canvas/core'
import { computer, suitcase } from './hardware.ts'
import { arrive, at, blue, box, dot, folio, ink, label, lime, mono, orange, phase, pop, Print, star, stock, white, wipe } from './ink.ts'

function wordmark(c: C) {
  c.transform(1, 0, -0.13, 1, 0, 0)
  const family = 'Arial Black, Arial'
  label(c, 'Hobo', -301, 15, 223, ink, 'left', family, 900)
  label(c, 'Hobo', -307, 5, 223, blue, 'left', family, 900)
}

function artwork(c: C, t: number) {
  const r = 319 + Math.sin(t * 1.85) * 5
  dot(c, 0, 0, r + 4, ink)
  dot(c, 0, 0, r, blue)
  c.save()
  c.clip()
  for (let i = 0; i < 32; i++) {
    const y = i * 22 - 340
    for (let j = 0; j < 32; j++)
      dot(c, j * 22 - 340, y, (i + 2) * 0.14, '#ffffff36')
  }
  c.restore()
  const trail = new Path2D('M-245 122 C-535 30 -302 -154 -238 -15 S-466 138 -338 -89 Q-220 -290 164 -196 C418 -130 458 209 222 245')
  c.save()
  c.setLineDash([14, 18])
  c.lineDashOffset = -t * 62
  c.lineWidth = 6
  c.strokeStyle = ink
  c.stroke(trail)
  c.restore()
  at(c, -66, -25 + 10 * Math.sin(t * 2.3), () => computer(c, t, t > 2.5), -7 + Math.sin(t * 2) * 1.6, 1.21)
  star(c, -270, -244, 1.12, orange, t * 12)
  star(c, 322, 28, 0.8, lime, 15 - t * 13)
  star(c, -302, 246, 0.68, white, -6)
  at(c, 198, -228, () => {
    box(c, -135, -49, 270, 98, 46, lime)
    label(c, 'remote-home', 0, 4, 36, ink, 'center', mono)
  }, 10, pop(t, 1.25))
  at(c, 121, 184 + 6 * Math.cos(t * 2.3), () => suitcase(c), 9 + 3 * Math.sin(t * 2.3), 1.15 * pop(t, 2.45))
}

function copy(c: C, t: number) {
  const lines = ['换台服务器，', 'Git 还得重配？']
  lines.forEach((text, i) => {
    const p = arrive(t, 0.18 + i * 0.74)
    at(c, 122, 511 + i * 116, () => {
      c.beginPath()
      c.rect(-6, -65, 830, 123)
      c.clip()
      label(c, text, 0, 142 * (1 - p), 95, ink)
    })
  })
  const p = arrive(t, 2.66, 0.72)
  at(c, 125, 799, () => {
    c.globalAlpha = p
    box(c, -4, -46, 655, 90, 12, lime, ink, 5)
    label(c, '把本机的 Git 身份带到远端', 24, 2, 48)
  }, -1.7, p)
}

export const intro = makeScene2D(function* (view) {
  const time = createSignal(0)
  const base = new Print((c) => {
    stock(c)
    folio(c, 1, 'REMOTE DEVELOPMENT')
    copy(c, time())
  })
  const logo = new Print(wordmark)
  const hero = new Print(c => artwork(c, time()))
  const turn = new Print(c => wipe(c, easeInOutCubic(phase(time(), 5.77, 0.43)), blue))
  // 平面版式与运动图层共享左上角坐标。
  base.position([-960, -540])
  turn.position([-960, -540])
  logo.position([-568, -228])
  logo.scale(0.86)
  hero.position([515, 20])
  hero.scale(0.86)
  hero.rotation(-10)
  view.add([base, logo, hero, turn])
  yield* all(
    time(6.2, 6.2, linear),
    logo.scale(1, 0.6, easeOutBack),
    logo.x(-529, 0.55, easeOutCubic),
    hero.rotation(0, 0.97, easeOutBack),
    hero.scale(1, 0.82, easeOutBack),
    hero.x(439, 0.87, easeOutCubic),
    delay(3.25, hero.scale(1.055, 2.6, easeInOutCubic)),
  )
})
