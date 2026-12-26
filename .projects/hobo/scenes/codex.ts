import type { C } from './ink.ts'
import { makeScene2D } from '@motion-canvas/2d'
import { createSignal, easeInOutCubic, linear } from '@motion-canvas/core'
import { arrive, at, blue, box, dot, ink, label, mono, paper, path, phase, Print, sans, stock, wipe } from './ink.ts'
import { laptop, travel } from './travel.ts'

function row(c: C, name: string, y: number, p: number) {
  at(c, 463, y + 15 * (1 - p), () => {
    c.globalAlpha = p
    const black = '#242424'
    path(c, 'M0 35 H767', '#ececec', 1)
    box(c, 4, -10, 26, 20, 4, '#fff', black, 1.9)
    path(c, 'M9 -4 l5 4 -5 4 M18 4 h6', black, 1.7)
    label(c, name, 48, 1, 18, black, 'left', sans, 600)
    for (let i = 0; i < 3; i++)
      dot(c, 735 + i * 6, 0, 1.4, black)
  })
}

function connections(c: C, t: number) {
  const first = arrive(t, 6.13, 0.52)
  const second = arrive(t, 7.74, 0.52)
  const vanish = arrive(t, 5.77, 0.36)
  c.save()
  c.globalAlpha = vanish
  c.fillStyle = '#fff'
  c.fillRect(739, 247, 222, 128)
  box(c, 1181, 197, 48, 26, 13, '#171717', ink, 0)
  label(c, '添加', 1205, 211, 13, '#fff', 'center')
  c.restore()
  if (first > 0)
    row(c, 'remote-home', 274, first)
  if (second > 0)
    row(c, 'remote-fedora', 344, second)
  const focus = arrive(t, 8.44, 0.45)
  if (focus > 0) {
    c.save()
    c.globalAlpha = focus
    path(c, 'M446 247 h-9 v119 h9', blue, 3)
    label(c, '两台开发机', 458, 419, 23, blue, 'left', mono)
    c.restore()
  }
}

function cursor(c: C, t: number) {
  const p = easeInOutCubic(phase(t, 4.08, 1.21))
  const a = arrive(t, 4, 0.3) * (1 - arrive(t, 5.71, 0.36))
  const click = phase(t, 5.39, 0.46)
  at(c, 1053 - p * 198, 426 - p * 81 - 43 * Math.sin(p * Math.PI), () => {
    c.globalAlpha = a
    c.strokeStyle = blue
    c.lineWidth = 2
    c.beginPath()
    c.arc(0, 0, 7 + click * 27, 0, Math.PI * 2)
    c.globalAlpha *= click > 0
      ? 1 - click
      : 0
    c.stroke()
    c.globalAlpha = a
    path(c, 'M0 0 L0 21 L5.2 15.9 L10 25 L14 23 L9.4 14 L17 14Z', '#fff', 1.5, '#141414')
  }, -10, 0.98 - Math.sin(Math.PI * click) * 0.14)
}

export function codexShot(screen: HTMLImageElement, timed = false) {
  return makeScene2D(function* (view) {
    const time = createSignal(0)
    const layer = new Print((c) => {
      const elapsed = time()
      const t = timed
        ? (elapsed < 10.25
            ? elapsed * 0.25
            : 2.5625 + (elapsed - 10.25) * 1.17)
        : elapsed
      stock(c)
      const pull = easeInOutCubic(phase(t, 2.62, 1.33))
      const focus = easeInOutCubic(phase(t, 4.04, 1.18))
      if (pull < 1) {
        c.save()
        c.globalAlpha = 1 - pull
        travel(c, timed ? elapsed : t)
        c.restore()
      }
      const scale = 0.93 + 1.03 * pull
      const x = 1321 - 361 * pull
      const y = 511 + 33 * pull + 44 * (1 - arrive(t, 0.23))
      at(c, x, y, () => {
        laptop(c, () => {
          // 将用户原图置于屏幕内，按原图像素定位叠加图层。
          const detail = easeInOutCubic(phase(t, 6.88, 1.54))
          const zoom = (1 + 0.69 * focus) * (1 + 0.62 * detail)
          const pixel = 660 * zoom / 1440
          const origin = -330 - (416 * focus - 36 * detail) * pixel
          at(c, origin, -216 - (32 * focus + 132 * detail) * pixel, () => {
            c.drawImage(screen, 0, 0, 1440, 943)
            connections(c, t)
            cursor(c, t)
          }, 0, pixel)
        })
        if (timed && elapsed >= 6.55 && elapsed < 10.45) {
          c.globalAlpha = arrive(elapsed, 6.55) * (1 - arrive(elapsed, 10, 0.45))
          box(c, -328, -216, 656, 432, 7, ink, ink, 0)
          label(c, '$ pnpm build', -260, -88, 46, paper, 'left', mono)
          box(c, -262, 1, 516, 26, 10, '#4c627f', ink, 0)
          box(c, -262, 1, 30 + 230 * arrive(elapsed, 6.72, 3.8), 26, 10, '#bafa90', ink, 0)
          label(c, `正在构建${'.'.repeat(Math.floor(elapsed * 3) % 4)}`, -259, 88, 32, paper)
        }
      }, 0, scale)
      c.save()
      c.globalAlpha = arrive(t, 3.88, 0.36)
      label(c, 'Codex   /   SSH 连接示意', 960, 31, 32, ink, 'center', mono)
      c.restore()
      wipe(c, easeInOutCubic(phase(t, 10.36, 0.52)), paper)
    })
    layer.position([-960, -540])
    view.add(layer)
    const duration = timed ? 17.4 : 10.9
    yield* time(duration, duration, linear)
  })
}
