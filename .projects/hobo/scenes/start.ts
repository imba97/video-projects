import screenSource from '../../../projects/hobo/图片/01-Codex-SSH.png'
import { registerScenes } from '../../tools/render/playback.ts'
import { codexShot } from './codex.ts'
import { computer } from './hardware.ts'
import { arrive, at, blue, box, ink, label, lime, path, phase, pop, tick, white } from './ink.ts'
import { headline, line, local, remote } from './keys.ts'
import { makeShot, portable } from './shot.ts'
import { coffee, scenery } from './travel.ts'

const screen = new Image()
screen.src = screenSource
const running = makeShot(15.574, (c, elapsed) => {
  const t = elapsed - 5.157
  if (t < 0) {
    const u = Math.min(3.3, elapsed * 0.68)
    headline(c, u)
    for (const i of [0, 1]) {
      line(c, i, u)
      remote(c, i, u)
    }
    local(c, u)
    return
  }
  const done = t > 8.68
  label(c, t < 6
    ? '测试交给开发机'
    : '合上电脑，测试继续', 115, 120, 76)
  label(c, '独立后台任务   /   示意', 1800, 130, 34, blue, 'right')
  path(c, 'M116 202 H1800', ink, 4)
  at(c, 531, 560, () => scenery(c, t), 0, 0.82)
  at(c, 648, 604, () => portable(c, t < 8
    ? t + 3.65
    : 11 - (t - 8) * 1.7, '任务已提交'), 0, 0.98)
  path(c, 'M100 839 H1001', ink, 7)
  at(c, 217, 751, () => coffee(c, t), 0, 0.95)
  at(c, 1419, 510, () => {
    computer(c, t)
    if (t > 3.8) {
      box(c, -153, -114, 267, 175, 17, ink, ink, 0)
      label(c, done ? '测试完成' : '测试中', -19, -58, 41, white, 'center')
      box(c, -122, -11, 206, 29, 13, '#445670', ink, 0)
      box(c, -122, -11, 20 + phase(t, 3.85, 4.83) * 186, 29, 13, lime, ink, 0)
    }
  }, 0, 1.12)
  label(c, '远程开发机', 1419, 821, 46, ink, 'center')
  const progress = arrive(t, 2.55, 1.38)
  at(c, 886 + 405 * progress, 523 - 117 * Math.sin(progress * Math.PI), () => {
    box(c, -139, -48, 278, 96, 14, lime)
    label(c, 'pnpm test', 0, 0, 43, ink, 'center')
  }, 0, pop(t, 2.52) * (1 - arrive(t, 3.85)))
  at(c, 1594, 352, () => {
    box(c, -55, -55, 110, 110, 55, lime)
    tick(c, 0, 0, 1.32)
  }, 0, pop(t, 8.69))
})
registerScenes([
  codexShot(screen, true),
  running,
])
const play = window.renderScene
window.renderScene = async (index, fps) => {
  await screen.decode()
  return play(index, fps)
}
