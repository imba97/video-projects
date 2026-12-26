import type { C } from './ink.ts'
import { makeScene2D } from '@motion-canvas/2d'
import { createSignal, easeInOutCubic, linear } from '@motion-canvas/core'
import { registerScenes } from '../../tools/render/playback.ts'
import { computer, server } from './hardware.ts'
import { arrive, at, blue, box, dot, ink, label, lime, mono, orange, path, phase, pop, Print, star, stock, white } from './ink.ts'
import { laptop } from './travel.ts'

// 花生 68–77 段，起点 05:04.584，字幕 161–181。时间为 1.4 倍配音下的镜内秒数。
const beats = {
  ssh: 3.51,
  service: 7.28,
  google: 13.35,
  proxy: 17.48,
  tunnel: 21.71,
  port: 24.42,
  attach: 26.77,
  send: 30.06,
  request: 34.59,
  forward: 36.7,
  outside: 39.50,
  reply: 41.60,
  receive: 42.55,
}
const end = 43.735
const green = '#16816a'

function route(d: string) {
  const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  curve.setAttribute('d', d)
  return {
    shape: new Path2D(d),
    length: curve.getTotalLength(),
    curve,
  }
}

const ssh = route('M602 562 H1350')
const tunnel = route('M1350 705 H602')
const upstream = route('M368 480 V370 Q368 318 420 318 H849')

function road(c: C, r: ReturnType<typeof route>, color: string, q: number, reverse = false) {
  if (q <= 0)
    return
  c.save()
  c.setLineDash([r.length * q, r.length + 5])
  c.strokeStyle = color
  c.lineWidth = 9
  c.stroke(r.shape)
  c.restore()
  for (const step of [0.24, 0.74]) {
    const p = r.curve.getPointAtLength(step * r.length)
    const next = r.curve.getPointAtLength(step * r.length + 1)
    const angle = Math.atan2(next.y - p.y, next.x - p.x) * 180 / Math.PI
    at(c, p.x, p.y, () => path(c, 'M-13 -15 L5 0 L-13 15', color, 9), angle + (reverse ? 180 : 0), phase(q, step, 0.1))
  }
}

function letter(c: C, r: ReturnType<typeof route>, t: number, start: number, duration: number, text: string, reverse = false) {
  const q = phase(t, start, duration)
  if (q === 0 || q === 1)
    return
  const point = r.curve.getPointAtLength(r.length * easeInOutCubic(reverse
    ? 1 - q
    : q))
  at(c, point.x, point.y, () => {
    box(c, -91, -34, 182, 68, 12, white, ink, 5)
    box(c, -73, -17, 54, 35, 4, reverse ? lime : orange, ink, 4)
    path(c, 'M-71 -14 L-46 5 L-21 -14', ink, 4)
    label(c, text, 33, 1, 35, ink, 'center')
  }, 0, Math.min(1, q * 10, (1 - q) * 10))
}

function devices(c: C, t: number) {
  at(c, 368, 631, () => laptop(c, () => {
    box(c, -330, -216, 660, 432, 0, blue, ink, 0)
    label(c, 'Codex', 0, -69 * arrive(t, beats.proxy - 0.25, 0.35), 91, white, 'center')
    at(c, 0, 66, () => {
      box(c, -197, -53, 394, 106, 18, lime)
      label(c, '本机代理', 0, 1, 62, ink, 'center')
    }, 0, pop(t, beats.proxy))
  }), 0, 0.62)
  label(c, '随身笔记本', 368, 880, 46, ink, 'center')

  at(c, 1547, 616, () => {
    computer(c, t)
    box(c, -155, -118, 274, 182, 25, ink, ink, 0)
    const focus = phase(t, beats.attach, 0.45) * (1 - phase(t, beats.send - 0.4, 0.4))
    label(c, 'Codex', -18, -31 - focus * 23, 56, white, 'center')
    at(c, -17, 20, () => path(c, 'M0 -19 V28 M-13 14 L0 28 L13 14', lime, 7), 0, focus)
    at(c, -12, 106, () => {
      box(c, -150, -35, 300, 73, 15, orange, ink, 6)
      label(c, '转发端口', 0, 3, 42, ink, 'center')
    }, 0, pop(t, beats.port))
  }, 0, 0.91)
  label(c, '远程开发机', 1547, 880, 46, ink, 'center')
  at(c, 968, 318, () => {
    at(c, 0, 0, () => server(c, t), 0, 0.57)
    label(c, 'Codex 服务端', 142, -1, 48)
  }, 0, pop(t, beats.service))
  at(c, 1592, 318, () => label(c, '/  Google', 0, 0, 46, blue, 'center'), 0, arrive(t, beats.google) * (1 - arrive(t, 15.3)))
}

function highlight(c: C, t: number, start: number, x: number, y: number, w: number, h: number) {
  const q = phase(t, start, 1.48)
  if (!q || q === 1)
    return
  c.save()
  c.globalAlpha = Math.sin(q * Math.PI)
  const pad = 7 + q * 12
  box(c, x - pad, y - pad, w + 2 * pad, h + 2 * pad, 26, 'transparent', blue, 6)
  c.restore()
}

function diagram(c: C, t: number) {
  const replying = t >= beats.reply
  const tint = replying ? green : orange
  road(c, ssh, blue, arrive(t, beats.ssh, 2))
  road(c, tunnel, tint, arrive(t, beats.tunnel, 2.4), replying)
  road(c, upstream, tint, arrive(t, beats.outside - 0.5, 1.3), replying)
  at(c, 975, 483, () => label(c, 'SSH 连接', 0, 0, 40, blue, 'center'), 0, arrive(t, beats.ssh))
  at(c, 975, 788, () => label(c, 'Hobo 代理转发', 0, 0, 40, ink, 'center'), 0, arrive(t, beats.tunnel))
  devices(c, t)
  highlight(c, t, 1.1, 1375, 466, 360, 320)
  highlight(c, t, 11.35, 1410, 509, 248, 160)
  highlight(c, t, 19, 246, 639, 244, 66)
  highlight(c, t, 28, 1401, 681, 271, 67)
  highlight(c, t, beats.request, 1410, 509, 248, 160)
  letter(c, ssh, t, beats.send + 0.45, 2.65, '消息')
  letter(c, tunnel, t, beats.forward, 2.64, '请求')
  letter(c, upstream, t, beats.outside, 1.97, '请求')
  letter(c, upstream, t, beats.reply, 0.95, '回复', true)
  letter(c, tunnel, t, beats.receive, 1, '回复', true)
  at(c, 1749, 446, () => star(c, 0, 0, 1, lime), 0, pop(t, 43.35, 0.29))
}

function heading(t: number) {
  if (t < beats.proxy)
    return '开发机上的 Codex 怎么联网？'
  if (t < beats.port)
    return '借用笔记本上的代理'
  if (t < beats.send)
    return '让 Codex 使用转发端口'
  if (t < beats.request)
    return '消息先到开发机'
  if (t < beats.outside)
    return '请求通过 SSH 回到笔记本'
  return t < beats.reply
    ? '本机代理把请求发往服务端'
    : '回复沿原路返回开发机'
}

const scene = makeScene2D(function* (view) {
  const time = createSignal(0)
  const layer = new Print((c) => {
    const t = time()
    stock(c)
    label(c, heading(t), 117, 111, 71)
    label(c, 'HOBO   /   原理示意', 1798, 118, 34, blue, 'right', mono)
    path(c, 'M120 183 H1800', ink, 4)
    diagram(c, t)
    path(c, 'M120 1010 H1800', '#d7c5a7', 4)
    dot(c, 120 + 1680 * t / end, 1010, 8, blue)
  })
  layer.position([-960, -540])
  view.add(layer)
  yield* time(end, end, linear)
})
registerScenes([scene])
