import type { C } from './ink.ts'
import { makeScene2D } from '@motion-canvas/2d'
import { all, createSignal, delay, easeInOutCubic, easeOutBack, linear } from '@motion-canvas/core'
import { imprint } from './hardware.ts'
import { arrive, at, box, dot, folio, ink, label, lime, mono, orange, paper, path, phase, Print, stock, tick, white, wipe } from './ink.ts'

const steps: [number, string, string][] = [
  [0.4, 'hobo collect', '收集本机配置'],
  [1.65, 'hobo add remote-home', '登记服务器'],
  [2.95, 'hobo diff remote-home', '预览改动'],
  [6.15, 'hobo deploy remote-home --apply', '确认后部署'],
]

function procedure(c: C, t: number) {
  const current = steps.findLastIndex(([start]) => t >= start)
  const p = arrive(t, 0, 0.55)
  label(c, '先看改动，再部署', 120, 251 + 30 * (1 - p), 82, white)
  const y = 415
  const dy = 134
  const progress = steps.slice(1).reduce((total, [start]) => total + arrive(t, start, 0.5), 0)
  path(c, `M158 ${y} v${dy * 3}`, '#ffffff64', 5)
  path(c, `M158 ${y} v${dy * progress}`, lime, 6)
  steps.forEach(([start, cmd, caption], index) => {
    const n = arrive(t, start, 0.45)
    const on = current === index
    const done = current > index || (index === 3 && t > 7.4)
    at(c, 158, y + dy * index, () => {
      dot(c, 0, 0, 32, ink)
      dot(c, 0, 0, 27, done
        ? lime
        : on ? orange : white)
      if (done)
        tick(c, 0, 0, 0.7)
      else
        label(c, String(index + 1), 0, 2, 33, ink, 'center', mono)
      c.globalAlpha = n
      label(c, caption, 65, -34, 30, on ? lime : paper)
      label(c, cmd, 65 + 60 * (1 - n), 20, 47, white, 'left', mono)
      if (n === 1 && on && !done && Math.floor(t * 4) % 2 === 0)
        box(c, 75 + c.measureText(cmd).width, -4, 17, 46, 0, lime, ink, 0)
    })
  })
}

function receipt(c: C, t: number) {
  const reveal = arrive(t, 3.04, 1.62)
  const h = 210 + 408 * reveal
  box(c, -346, -30, 692, 76, 34, ink, ink, 6)
  box(c, -335, -35, 670, 62, 31, '#06205c', ink, 5)
  dot(c, -303, -2, 9, t < 2.95
    ? orange
    : lime)
  c.save()
  c.beginPath()
  c.rect(-300, 0, 610, h + 26)
  c.clip()
  at(c, 0, 0, () => {
    let edge = `M-280 -5 H280 V${h}`
    for (let x = 280; x > -280; x -= 28)
      edge += ' l-14 12 -14 -12'
    edge += 'Z'
    at(c, 10, 10, () => path(c, edge, ink, 4, ink))
    path(c, edge, ink, 5, paper)
    label(c, '配置示意', -236, 65, 37)
    label(c, 'GIT CONFIG', 237, 66, 28, ink, 'right', mono)
    c.setLineDash([10, 11])
    path(c, 'M-236 115 H236', ink, 3)
    c.setLineDash([])
    const alias = arrive(t, 1.65)
    label(c, alias ? '目标   remote-home' : '本机   Git', -236, 166, 37, ink, 'left', mono)
    const data = [
      ['user.name', 'imba97'],
      ['user.email', 'me@example.com'],
      ['init.defaultBranch', 'main'],
    ]
    data.forEach(([field, value], i) => {
      const n = arrive(t, 3.34 + i * 0.43)
      at(c, 0, 236 + i * 100, () => {
        c.globalAlpha = n
        label(c, field, -235, 0, 30, '#465774', 'left', mono)
        label(c, `+ ${value}`, -235, 44, 40, '#116044', 'left', mono)
      })
    })
    c.setLineDash([10, 11])
    path(c, 'M-236 527 H236', ink, 3)
    c.setLineDash([])
    label(c, '~/.gitconfig', -236, 566, 30, ink, 'left', mono)
    for (let i = 0; i < 31; i++) {
      box(c, 85 + 5 * i, 550, i % 3 === 1
        ? 4
        : 2, 34, 0, ink, ink, 0)
    }
  })
  c.restore()
  const hit = arrive(t, 7.17, 0.26)
  if (hit > 0) {
    c.globalAlpha = hit
    imprint(c, '已部署', 141, 478, -13, 1.65 - 0.89 * hit)
  }
}

export const deploy = makeScene2D(function* (view) {
  const time = createSignal(0)
  const bg = new Print((c) => {
    stock(c, true)
    folio(c, 2, 'DEPLOYMENT')
    procedure(c, time())
  })
  const slip = new Print(c => receipt(c, time()))
  const turn = new Print(c => wipe(c, easeInOutCubic(phase(time(), 8.87, 0.43)), paper))
  bg.position([-960, -540])
  turn.position([-960, -540])
  slip.position([494, -275])
  slip.rotation(2.5)
  slip.scale(0)
  view.add([bg, slip, turn])
  yield* all(
    time(9.3, 9.3, linear),
    delay(0.28, slip.scale(1, 0.62, easeOutBack)),
    delay(7.28, slip.rotation(-1, 0.13).to(2.5, 0.36, easeOutBack)),
  )
})
