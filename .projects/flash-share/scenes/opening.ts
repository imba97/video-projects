import type { C, Frame } from './kit.ts'
import { at, bg, crop, doc, finish, folder, go, ink, lilac, line, mint, note, out, pop, rect, reveal, sheet, track, txt, violet, white } from './kit.ts'

function launch(c: C, s: Frame) {
  const t = s.time
  const k = go(t, 0.24, 1.13)
  const land = pop(t, 1.11)
  bg(c)
  const a = out(t, 0, 0.92)
  note(c, '目录示意  /  实测网页')
  at(c, 440, 561, 0.99 + 0.04 * a, () => {
    folder(c, s, 0, 0, 1.05, 1 - k, -0.11 + 0.07 * k)
  }, 0)
  txt(c, '分享', 431, 870, 51)
  at(c, 1438 + 320 * (1 - a), 514, 0.81 + 0.19 * a, () => {
    sheet(c, -344, -296, 688, 592, 50, '#171824')
    c.drawImage(s.images[0], -292, -274, 96, 96)
    txt(c, 'Flash Share', -173, -222, 48, white, 'left')
    line(c, -286, -158, 286, -158, '#383749')
    crop(c, s.images[14], 298, 172, 212, 66, -274, -115, 546, 22)
    reveal(c, land, () => crop(c, s.images[14], 744, 172, 212, 66, -274, 76, 546, 22), 0, 55)
  }, 0.035 - 0.035 * a, a)
  txt(c, '浏览器', 1439, 870, 51)
  track(c, 725, 464, 1090, 450, out(t, 0.26, 0.71), violet, 74)
  at(c, 0, 0, 1, () => doc(c, 484 + 953 * k, 410 + 243 * k - 230 * Math.sin(k * Math.PI), 0.81 - 0.31 * k, '快捷键.png', -0.18 + 0.26 * k), 0, 1 - out(t, 1.19, 0.21))
  const exit = go(t, 2.05, 0.55)
  if (exit > 0)
    rect(c, 960 - 1350 * exit, 520 - 1350 * exit, 2700 * exit, 2700 * exit, 1350 * exit, ink)
}
export function brand(c: C, s: Frame, end = false) {
  const t = s.time
  bg(c, true)
  const enter = out(t, 0, 0.83)
  const x = (end ? 1468 : 1384) + 140 * (1 - enter)
  const y = 490 + 55 * (1 - enter) - 17 * Math.sin(t * 1.6)
  for (let i = 0; i < 4; i++) {
    const r = 392 + i * 94 + 42 * Math.sin(0.8 * t - i * 0.38)
    rect(c, x - r, y - r, r * 2, r * 2, r, '', '#ffffff20', 3)
  }
  at(c, x, y, (0.52 + 0.48 * enter) * (end ? 0.81 : 1), () => {
    c.drawImage(s.images[0], -423, -423, 846, 846)
  }, 0.14 - 0.19 * enter)
  reveal(c, out(t, 0.07, 0.51), () => txt(c, 'Flash', 143, 309, 210, white, 'left', 850, undefined, -9), -125, 0)
  reveal(c, out(t, 0.21, 0.6), () => txt(c, 'Share', 138, 510, 210, lilac, 'left', 850, undefined, -9), -130, 0)
  if (end) {
    reveal(c, out(t, 0.6), () => {
      txt(c, 'github.com/flash-share/flash-share', 149, 732, 51, mint, 'left')
      const k = go(t, s.actions.p2 - 0.26)
      reveal(c, 1 - k, () => txt(c, '启动命令见简介', 150, 846, 51, white, 'left'))
      reveal(c, k, () => txt(c, '有问题，欢迎提 Issue', 150, 846, 51, white, 'left'))
    })
  }
  else {
    reveal(c, out(t, 0.68), () => txt(c, '一个随时启动的文件分享工具', 150, 727, 60, white, 'left'))
  }
}
export default finish((c, s) => Number(s.props.n) === 1
  ? launch(c, s)
  : brand(c, s, Number(s.props.n) === 32))
