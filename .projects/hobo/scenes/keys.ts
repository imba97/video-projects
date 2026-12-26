import type { C } from './ink.ts'
import { makeScene2D } from '@motion-canvas/2d'
import { createSignal, easeInOutCubic, linear } from '@motion-canvas/core'
import { computer, key } from './hardware.ts'
import { arrive, at, blue, box, dot, ink, label, lime, mono, orange, path, phase, pop, Print, stock, white } from './ink.ts'
import { laptop } from './travel.ts'

export function remote(c: C, i: number, t: number) {
  const top = i === 0
  const action = pop(t, top ? 0.63 : 1.83, 0.65)
  at(c, 1232, top ? 389 : 752, () => {
    at(c, 0, 0, () => computer(c, t + i, t < 7.2 || t > 11.5), 0, 0.74)
    label(c, top ? '公司' : '家里', 203, -50, 54)
    label(c, top ? '公司项目' : '个人项目', 203, 34, 42, blue)
  }, 0, action)
}

export function line(c: C, i: number, t: number) {
  const y = i === 0
    ? 389
    : 752
  const p = arrive(t, 0.36 + i * 1.18, 0.83)
  c.save()
  c.beginPath()
  c.rect(656, 190, 505 * p, 746)
  c.clip()
  const d = `M669 570 H765 Q848 570 848 ${i === 0
    ? 487
    : 653} V${i === 0
    ? 436
    : 705} Q848 ${y} 903 ${y} H1116`
  path(c, d, blue, 10)
  c.setLineDash([12, 24])
  c.lineDashOffset = -69 * t
  path(c, d, '#9ccfff', 4)
  c.restore()
}

export function local(c: C, t: number) {
  at(c, 395, 545, () => {
    laptop(c, () => {
      box(c, -330, -216, 660, 432, 0, blue, ink, 0)
      label(c, 'Codex', 0, -34, 102, white, 'center', 'Arial Black, Arial', 900)
      label(c, 'SSH', 0, 74, 58, lime, 'center', mono)
    })
  }, 0, 0.755)
  label(c, '出差带的轻薄本', 399, 840, 45, ink, 'center')
  const happy = arrive(t, 11.45, 0.42)
  at(c, 633, 680, () => {
    dot(c, 0, 0, 104, ink)
    dot(c, 0, 0, 97, happy > 0.6
      ? lime
      : orange)
    at(c, -4, 0, () => key(c), -33, 1.11)
  }, 0, pop(t, 4.16))
}

export function copy(c: C, i: number, t: number) {
  const y = i === 0
    ? 389
    : 752
  const start = 5.55 + i * 1.36
  const p = easeInOutCubic(phase(t, start, 1.36))
  const shrink = 1 - arrive(t, 11.01, 0.41)
  const s = pop(t, start, 0.41) * shrink
  at(c, 633 + p * 692, 680 + (y + 64 - 680) * p - 98 * Math.sin(p * Math.PI), () => {
    dot(c, 0, 0, 78, ink)
    dot(c, 0, 0, 71, orange)
    at(c, -3, 0, () => key(c), -33, 0.85)
  }, -26 * Math.sin(p * Math.PI), s)
}

export function headline(c: C, t: number) {
  const stages: [number, string, string][] = [
    [0, '一台轻薄本，两台开发机', 'SSH 远程开发'],
    [3.38, '连上了，拉代码、签名怎么办？', 'Git 身份验证和提交签名'],
    [5.42, '每台都拷一份私钥？', '手动复制示意'],
    [8.38, '这几份私钥，以后怎么管？', '手动复制示意'],
    [11.03, '私钥能不能只留在笔记本上？', 'Hobo'],
  ]
  const [start, title, tag] = stages.findLast(([time]) => t >= time) ?? stages[0]
  const p = arrive(t, start, 0.4)
  at(c, 110, 135 + (1 - p) * 32, () => {
    c.globalAlpha = p
    label(c, title, 0, 0, 78, ink)
    const first = start === 0
    const last = start > 11
    label(c, tag, 1690, 0, last ? 72 : 34, blue, 'right', last ? 'Arial Black, Arial' : mono)
    path(c, 'M0 78 H1690', ink, 4)
    if (!first) {
      const text = start < 5.4
        ? 'SSH 认证     /     GPG 签名'
        : last ? '只向可信设备转发' : 'SSH 私钥     /     GPG 私钥'
      box(c, 0, 109, 619, 91, 14, last ? lime : white, ink, 5)
      label(c, text, 310, 158, 39, ink, 'center', mono)
    }
  })
}

export const keyShot = makeScene2D(function* (view) {
  const time = createSignal(0)
  const sheet = new Print((c) => {
    const t = time()
    stock(c)
    headline(c, t)
    for (const i of [0, 1]) {
      line(c, i, t)
      remote(c, i, t)
    }
    local(c, t)
    copy(c, 0, t)
    copy(c, 1, t)
  })
  sheet.position([-960, -540])
  view.add(sheet)
  yield* time(14.45, 14.45, linear)
})
