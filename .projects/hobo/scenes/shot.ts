import type { C } from './ink.ts'
import { makeScene2D } from '@motion-canvas/2d'
import { createSignal, easeInOutCubic, linear } from '@motion-canvas/core'
import { at, blue, box, dot, ink, label, lime, path, phase, pop, Print, stock, white } from './ink.ts'

export function portable(c: C, t: number, status = '保持在线') {
  const lid = easeInOutCubic(phase(t, 9.86, 1.04))
  const angle = lid * Math.PI / 2
  const top = 160 - 354 * Math.cos(angle) + 55 * Math.sin(angle)
  const side = 271 + Math.sin(angle) * 35
  path(c, 'M-271 160 H271 L315 215 V230 Q315 238 306 238 H-306 Q-315 238 -315 230 V215Z', ink, 7, '#adbdd4')
  path(c, 'M-271 160 H271 L315 215 H-315Z', ink, 6, white)
  for (let i = -5; i <= 5; i++)
    path(c, `M${i * 45 - 13} 187 h26`, ink, 7)
  if (top < 154) {
    box(c, -271, top, 542, 160 - top, 21, '#abb6c9')
    if (top < 112) {
      box(c, -255, top + 15, 510, 132 - top, 10, blue, ink, 4)
      c.save()
      c.clip()
      label(c, 'Codex', 0, top + 122, 76, white, 'center')
      at(c, 0, top + 225, () => {
        box(c, -148, -35, 296, 70, 35, lime, ink, 5)
        dot(c, -102, 0, 10, ink)
        label(c, status, 21, 1, 38, ink, 'center')
      }, 0, pop(t, 4.64))
      c.restore()
    }
  }
  if (lid > 0) {
    path(c, `M-271 160 L${-side} ${top} H${side} L271 160`, ink, 6)
    path(c, `M${-side} ${top} H${side}`, ink, 10)
    if (top >= 154)
      path(c, `M-271 156 H271 L${side} ${top} H${-side} Z`, ink, 6, '#dbe5f5')
  }
  path(c, 'M-65 217 H65', ink, 10)
}

export function makeShot(seconds: number, draw: (c: C, t: number) => void) {
  return makeScene2D(function* (view) {
    const t = createSignal(0)
    const sheet = new Print((c) => {
      stock(c)
      draw(c, t())
    })
    sheet.position([-960, -540])
    view.add(sheet)
    yield* t(seconds, seconds, linear)
  })
}
