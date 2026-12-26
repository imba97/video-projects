import type { C } from './ink.ts'
import { makeScene2D } from '@motion-canvas/2d'
import { createSignal, easeInOutCubic, linear } from '@motion-canvas/core'
import { registerScenes } from '../../tools/render/playback.ts'
import { arrive, at, blue, box, dot, ink, label, lime, mono, orange, path, phase, Print, stock, white } from './ink.ts'

const alias = 'remote-home'
const motion = (t: number, start: number) => easeInOutCubic(phase(t, start, 0.96))

function pill(c: C, x: number, y: number) {
  box(c, x - 167, y - 40, 334, 80, 13, lime, ink, 5)
  label(c, alias, x, y + 2, 47, ink, 'center', mono)
}

export function list(c: C, t: number) {
  box(c, 132, 278, 560, 422, 27, ink)
  box(c, 120, 266, 560, 422, 27, white)
  label(c, 'Codex', 166, 343, 53)
  label(c, 'SSH', 632, 344, 36, blue, 'right', mono)
  path(c, 'M165 404 H636 M165 531 H636', '#c7c7bc', 3)
  for (const y of [467, 596]) {
    at(c, 199, y, () => {
      box(c, -29, -21, 58, 42, 7, white, ink, 4)
      path(c, 'M-16 -9 L-7 0 L-16 9 M0 9 H14', ink, 4)
    })
  }
  label(c, alias, 275, 469, 47, ink, 'left', mono)
  label(c, 'remote-fedora', 275, 598, 44, '#636c7c', 'left', mono)
  c.globalAlpha = arrive(t, 0.24, 0.38)
  pill(c, 418, 467)
  c.globalAlpha = 1
}

export function config(c: C, t: number) {
  const p = arrive(t, 1.02, 0.62)
  at(c, 779, 266 + 63 * (1 - p), () => {
    c.globalAlpha = p
    box(c, 12, 12, 1008, 422, 26, blue)
    box(c, 0, 0, 1008, 422, 26, ink)
    for (const [i, color] of [orange, '#ffd566', lime].entries())
      dot(c, 53 + 34 * i, 60, 10, color)
    label(c, '~/.ssh/config', 166, 63, 45, white, 'left', mono)
    label(c, '配置示例', 952, 64, 30, '#bcc8e0', 'right')
    path(c, 'M44 116 H964', '#4e5d75', 3)
    label(c, 'Host', 54, 190, 49, '#b6ccff', 'left', mono)
    const lines: [string, string, string, number][] = [
      ['HostName', '192.0.2.10', '地址', 4.32],
      ['User', 'demo', '用户名', 5.55],
    ]
    lines.forEach(([field, value, hint, start], i) => {
      const y = 276 + i * 81
      const n = arrive(t, start, 0.42)
      c.save()
      c.globalAlpha = p * arrive(t, 2.65 + i * 0.14)
      label(c, field, 159, y, 46, '#b6ccff', 'left', mono)
      label(c, value, 159 + (field.length + 1) * 25.3, y, 46, white, 'left', mono)
      c.globalAlpha *= n
      path(c, `M705 ${y} h62`, orange, 4)
      label(c, hint, 799, y, 35, '#ffb793')
      c.restore()
    })
  })
}

export function copyAlias(c: C, t: number) {
  const fly = motion(t, 1.84)
  const reuse = motion(t, 7.22)
  if (fly > 0)
    pill(c, 418 + fly * 717, 467 - 13 * fly - 88 * Math.sin(Math.PI * fly))
  const command = arrive(t, 6.6, 0.65)
  if (command > 0) {
    at(c, 960, 835 + 38 * (1 - command), () => {
      c.globalAlpha = command
      box(c, -390, -71, 780, 141, 22, blue)
      label(c, 'hobo add', -306, 1, 53, white, 'left', mono)
    })
  }
  // 从 Host 右侧绕过两行配置，落到命令中再展开别名。
  if (reuse > 0 && reuse < 1) {
    const route = new Path2D('M1293 454 H1380 Q1440 454 1440 512 V672 Q1440 729 1380 729 H1157 Q1097 729 1097 789 V835')
    c.save()
    c.setLineDash([800 * reuse, 1000])
    c.strokeStyle = lime
    c.lineWidth = 8
    c.globalAlpha = 1 - phase(reuse, 0.85, 0.15)
    c.stroke(route)
    c.restore()
  }
  const reveal = arrive(t, 7.91, 0.34)
  at(c, 1097, 835, () => pill(c, 0, 0), 0, reveal)
}

const shot = makeScene2D(function* (view) {
  const time = createSignal(0)
  const sheet = new Print((c) => {
    const t = time()
    stock(c)
    label(c, 'SSH 别名', 118, 139, 83)
    label(c, 'HOBO   /   SSH CONFIG', 1799, 150, 32, blue, 'right', mono)
    path(c, 'M120 208 H1800', ink, 4)
    list(c, t)
    config(c, t)
    copyAlias(c, t)
  })
  sheet.position([-960, -540])
  view.add(sheet)
  yield* time(10, 10, linear)
})
registerScenes([shot])
