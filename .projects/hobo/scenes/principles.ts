import type { C } from './ink.ts'
import { easeInOutCubic } from '@motion-canvas/core'
import { registerScenes } from '../../tools/render/playback.ts'
import { config, copyAlias, list } from './alias.ts'
import { computer, key, suitcase } from './hardware.ts'
import { arrive, at, blue, box, dot, ink, label, lime, mono, orange, paper, path, phase, pop, star, tick, white, wipe } from './ink.ts'
import { copy, line, local, remote } from './keys.ts'
import { makeShot } from './shot.ts'
import { parcel, station, tunnel } from './sign.ts'

function title(c: C, text: string, tag: string) {
  label(c, text, 115, 125, 76)
  label(c, tag, 1797, 136, 34, blue, 'right', mono)
  path(c, 'M120 203 H1800', ink, 4)
}

function badge(c: C, x: number, y: number, text: string, s: number, color = lime) {
  at(c, x, y, () => {
    c.font = '700 39px Arial, Microsoft YaHei'
    const w = c.measureText(text).width
    const width = Math.max(250, Math.min(820, w + 98))
    box(c, -width / 2, -43, width, 86, 15, color, ink, 5)
    label(c, text, 0, 2, 39, ink, 'center')
  }, 0, s)
}

function identity(c: C, t: number) {
  title(c, t < 4.4
    ? '两台开发机，分别配置'
    : '拉代码和签名，各用一把钥匙', 'Git   /   身份验证')
  for (const i of [0, 1]) {
    const x = 541 + i * 839
    at(c, x, 513, () => {
      box(c, -384, -229, 768, 530, 33, ink)
      box(c, -396, -240, 768, 532, 33, white)
      label(c, i ? '家里' : '公司', -289, -159, 40, blue)
      at(c, -8, 1, () => computer(c, t + i), 0, 0.79)
      const swap = arrive(t, 4.38, 0.62)
      if (swap > 0) {
        c.save()
        c.globalAlpha = swap
        box(c, -391, -235, 758, 521, 28, white, ink, 0)
        const start = i ? 11.05 : 6.65
        const show = arrive(t, start)
        label(c, i ? '02   /   提交代码' : '01   /   拉取代码', -321, -147, 51, ink)
        at(c, 256, -146, () => key(c), -28, pop(t, 4.52 + i * 0.36))
        at(c, -8, -1, () => {
          box(c, -312, -62, 624, 124, 14, ink)
          const cmd = i ? 'git commit -S' : 'git pull'
          label(c, `$ ${cmd.slice(0, Math.floor(cmd.length * phase(t, start, 1.1)))}`, -260, 1, 53, lime, 'left', mono)
        }, 0, show)
        badge(c, -7, 171, i ? 'GPG  ·  签名' : 'SSH  ·  认证', pop(t, i ? 12.36 : 8.36), i ? orange : lime)
        c.restore()
      }
    }, 0, pop(t, 0.13 + i * 1.25))
  }
  at(c, 971, 886, () => {
    dot(c, -364, 0, 30, blue)
    tick(c, -364, 0, 0.69, white)
    label(c, '验证提交签名，核对签名密钥', 33, 0, 48, ink, 'center')
  }, 0, pop(t, 14.14))
}

function copies(c: C, t: number) {
  const old = t < 17.597
  title(c, old
    ? (t < 8.6
        ? '每台都拷一份私钥？'
        : '私钥副本散落在各处')
    : '私钥只留在笔记本上', old ? '手动复制示意' : '请求转发示意')
  for (const i of [0, 1]) {
    line(c, i, 4 + t)
    c.save()
    const dim = arrive(t, 13.15) * (1 - arrive(t, 17.63))
    if (i === 1)
      c.globalAlpha = 1 - 0.72 * dim
    remote(c, i, 7.3 + 0.15 * Math.sin(t))
    c.restore()
    const begin = i ? 3.6 : 5.34
    copy(c, i, 5.55 + i * 1.36 + Math.min(2, t - begin) + 5 * phase(t, 17.32, 0.55))
    if (i === 1)
      badge(c, 951, 845, '旧设备', dim, orange)
    if (!old) {
      const q = phase(t, 21.58 + i * 0.72, 1.92)
      at(c, 1108 - 398 * q, (i ? 754 : 390) * (1 - q) + 550 * q, () => {
        box(c, -99, -39, 198, 78, 17, white, ink, 5)
        label(c, '请求', 0, 1, 41, ink, 'center')
      }, 0, Math.min(1, q * 6, (1 - q) * 6))
    }
  }
  local(c, old
    ? t < 2
      ? 3.9 + t
      : 7
    : 12)
  if (t < 17.4)
    badge(c, 415, 290, 'SSH 私钥   /   GPG 私钥', arrive(t, 1.15), white)
  wipe(c, easeInOutCubic(phase(t, 24.25, 0.61)), paper)
}

function tool(c: C, t: number) {
  at(c, 1430, 481, () => {
    computer(c, t)
    at(c, -54, 182, () => suitcase(c), -9, pop(t, 0.74) * 0.85)
    star(c, 213, -178, 0.84, orange, t * 13)
  }, 0, arrive(t, 0.04) * 1.25)
  label(c, '命令行工具', 137, 330, 58, blue)
  at(c, 126, 522, () => label(c, 'Hobo', 0, 0, 214, ink, 'left', 'Arial Black, Arial', 900), 0, pop(t, 2.96))
  badge(c, 353, 755, '使用 Rust 编写', pop(t, 4.03))
}

const story = makeShot(48.596, (c, t) => {
  if (t < 18.178)
    identity(c, t)
  else if (t < 43.04)
    copies(c, t - 18.178)
  else
    tool(c, t - 43.04)
})

const signing = makeShot(26.703, (c, t) => {
  title(c, t < 5.73
    ? '同步配置和公钥'
    : '远程提交，本机签名', 'HOBO   /   SSH')
  const u = t < 10
    ? t * 0.13
    : Math.min(8.2, 1.3 + (t - 10) * 0.9)
  tunnel(c, Math.max(0, t - 0.3))
  at(c, 356, 521, () => station(c, true, u))
  at(c, 1564, 521, () => station(c, false, u))
  const progress = easeInOutCubic(phase(t, 1.43, 2.44))
  badge(c, 580 + progress * 745, 590, 'Git 配置 + 公钥', pop(t, 0.22) * (1 - arrive(t, 4)), white)
  if (t < 18.9) {
    const phases: [number, string][] = [
      [0, '公钥交给开发机'],
      [4.05, '私钥留在本机'],
      [6.87, '在开发机提交代码'],
      [9.96, '发起签名请求'],
      [12.73, '本机签名'],
      [14.05, '返回签名结果'],
      [16.9, '通过 SSH 转发'],
    ]
    const [start, text] = phases.findLast(([s]) => t >= s)!
    badge(c, 960, 842, text, arrive(t, start))
  }
  for (const signed of [false, true]) {
    const q = phase(t, signed ? 14.05 : 10.28, signed ? 1.86 : 2.58)
    const x = easeInOutCubic(q) * 757
    at(c, signed
      ? 576 + x
      : 1333 - x, signed ? 604 : 488, () => parcel(c, signed), 0, Math.min(1, q * 6, (1 - q) * 6))
  }
  if (t >= 18.9) {
    for (const [i, item] of ['配置 Git', '开启转发', '检查签名'].entries()) {
      badge(c, 485 + i * 474, 865, item, pop(t, [20.55, 21.88, 22.92][i]), t >= 24.8
        ? lime
        : white)
    }
  }
})

const alias = makeShot(17.349, (c, t) => {
  title(c, 'SSH 别名', 'HOBO   /   SSH CONFIG')
  const u = phase(t, 0, 2.82) + 1.84 * phase(t, 2.82, 5.28) + 3.4 * phase(t, 8.1, 5.87) + 2.62 * phase(t, 13.97, 2.65)
  list(c, u)
  config(c, u)
  copyAlias(c, u)
})
registerScenes([story, signing, alias])
