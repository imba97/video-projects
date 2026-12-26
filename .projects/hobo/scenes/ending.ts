import type { C } from './ink.ts'
import { easeInOutCubic } from '@motion-canvas/core'
import { registerScenes } from '../../tools/render/playback.ts'
import { computer, key, suitcase } from './hardware.ts'
import { arrive, at, blue, box, dot, ink, label, lime, mono, orange, paper, path, phase, pop, star, tick, white, wipe } from './ink.ts'
import { makeShot, portable } from './shot.ts'
import { coffee, scenery } from './travel.ts'

function workstation(c: C, t: number, work: boolean) {
  const done = phase(t, 6.94, 5.1)
  const expand = easeInOutCubic(phase(t, 12.2, 1))
  const x = work
    ? 1436 - 170 * expand
    : 1630
  const y = work
    ? 536 - 46 * expand
    : 490
  const scale = work
    ? 1 - 0.23 * expand
    : 0.77 * pop(t, 13.68)
  at(c, x, y, () => {
    computer(c, t)
    if (work && t > 6.8 && t < 12.7) {
      box(c, -156, -117, 270, 181, 22, ink, ink, 0)
      label(c, done < 1
        ? '测试中'
        : '测试完成', -20, -62, 39, white, 'center')
      box(c, -125, -10, 210, 27, 13, '#405475', ink, 0)
      box(c, -125, -10, 21 + 189 * done, 27, 13, lime, ink, 0)
    }
    if (work && done === 1) {
      at(c, 118, -115, () => {
        dot(c, 0, 0, 48, ink)
        dot(c, 0, 0, 41, lime)
        tick(c, 0, 0, 1.2)
      }, 0, pop(t, 12.04))
    }
  }, 0, scale)
  if (work && expand < 1) {
    at(c, x, 801, () => {
      label(c, t < 6.65
        ? '远程开发机'
        : '独立运行测试', 0, 0, 49, ink, 'center')
    }, 0, 1 - expand)
  }
  at(c, x, 710, () => {
    label(c, work ? '公司项目' : '个人项目', 0, 0, 44, blue, 'center')
  }, 0, pop(t, work ? 12.32 : 13.83))
}

function departure(c: C, t: number) {
  const closed = t >= 9.7
  const title = closed ? '测试在开发机上继续跑' : '出差写代码'
  label(c, t >= 16.45
    ? '私钥留在随身的笔记本里'
    : title, 120, 120, 70)
  label(c, 'HOBO   /   远程开发', 1798, 130, 33, blue, 'right', mono)
  path(c, 'M120 197 H1800', ink, 4)
  at(c, 538, 551, () => scenery(c, t), 0, 0.86)
  path(c, 'M90 833 H993', ink, 7)
  at(c, 655, 598, () => portable(c, t), 0, 0.98)
  at(c, 224, 738, () => coffee(c, t), 0, 1)
  workstation(c, t, true)
  workstation(c, t, false)
  const services = ['Codex', 'Git 拉取', 'GPG 签名']
  for (const [i, item] of services.entries()) {
    const scale = pop(t, [1.9, 2.91, 3.55][i]) * (1 - arrive(t, 6.43 + i * 0.1))
    at(c, 1150 + 264 * i, 286, () => {
      box(c, -120, -37, 240, 74, 14, white, ink, 5)
      label(c, item, 0, 0, 38, blue, 'center')
    }, 0, scale)
  }
  at(c, 684, 686, () => {
    dot(c, 0, 0, 108, ink)
    dot(c, 0, 0, 101, lime)
    at(c, 0, 0, () => key(c), -33, 1.07)
    star(c, 95, -77, 0.76, orange, t * 5)
  }, 0, pop(t, 16.74))
  wipe(c, easeInOutCubic(phase(t, 18.96, 0.48)), paper)
}

function credit(c: C, t: number) {
  at(c, 1393, 565, () => scenery(c, t + 19), 0, 0.84)
  path(c, 'M977 819 H1830', ink, 7)
  at(c, 1392, 562, () => {
    suitcase(c)
    at(c, 143, -40, () => key(c), -29, 0.83)
  }, -7, pop(t, 0.28, 0.85) * 1.55)
  at(c, 124, 258, () => {
    label(c, 'OPEN SOURCE    /    RUST', 0, 0, 37, blue, 'left', mono)
    label(c, 'Hobo', -10, 182, 203, ink, 'left', 'Arial Black, Arial', 900)
    label(c, '远程开发，私钥留在本机', 0, 344, 60)
    at(c, 389, 482, () => {
      box(c, -382, -56, 777, 126, 22, ink)
      box(c, -392, -68, 777, 126, 22, lime)
      label(c, 'github.com/hobo-rs/hobo', -4, -2, 51, ink, 'center', mono)
    }, 0, pop(t, 0.94))
  }, 0, arrive(t, 0, 0.45))
  star(c, 1682, 346, 1, orange, 11 * t)
  star(c, 1086, 458, 0.67, white, -10 * t)
}

registerScenes([
  makeShot(19.445, departure),
  makeShot(6.908, credit),
])
