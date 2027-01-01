import type { C, Frame } from './kit.ts'
import { at, bg, go, ink, lilac, line, mono, note, out, rect, reveal, sheet, txt, violet, white } from './kit.ts'

export function shell(c: C, label: string, paint: () => void, y = 321) {
  sheet(c, 117, y, 1686, 475, 44, '#161529')
  for (let j = 0; j < 3; j++)rect(c, 169 + j * 43, y + 49, 24, 24, 12, ['#fb7d80', '#ffc258', '#55d49a'][j])
  txt(c, label, 960, y + 62, 35, '#cccae5', 'center', 600)
  line(c, 118, y + 125, 1800, y + 125, '#38364a', 2)
  at(c, 0, y, 1, paint)
}
export function cmd(c: C, s: Frame, n: number) {
  const { time: t, actions: a } = s
  const write = n === 18
  const first = n === 6
  const change = go(t, first
    ? a.p2 - 0.24
    : write
      ? a.p1 - 0.25
      : 0, 0.63)
  bg(c)
  note(c, '命令示意')
  txt(c, '分享端', 139, 191, 60, violet, 'left')
  line(c, 362, 149, 362, 231, '#cbc3ee', 5)
  const title = (text: string) => txt(c, text, 419, 184, 95, ink, 'left', 850)
  if (write) {
    title('允许上传')
  }
  else {
    reveal(c, Math.max(0, 1 - 2 * change), () => title(first ? '启动分享' : '选择文件夹'), 0, -48)
    reveal(c, Math.max(0, 2 * change - 1), () => title(first ? '选择文件夹' : '关闭公网隧道'))
  }
  const start = write
    ? go(t, 0.67, 0.38)
    : 1
  shell(c, start < 0.5
    ? '终端   /   停止旧服务'
    : '终端   /   整行输入', () => {
    reveal(c, 1 - start, () => txt(c, '> q  ↵', 194, 289, 64, white, 'left', 650, mono))
    reveal(c, start, () => {
      const x = write
        ? 1448
        : first
          ? 254 + 534 * change
          : 788 + 256 * change
      const w = write
        ? 257 * change
        : first
          ? 514 - 309 * change
          : 205 + 192 * change
      const y = 215
      rect(c, x - 16, y - 55, w, 110, 16, write ? '#64f6cd' : '#6844e8')
      txt(c, '$', 174, y, 55, lilac, 'left', 700, mono)
      txt(c, 'npx flash-share', 254, y, 53, white, 'left', 700, mono)
      txt(c, './分享', 788, y, 53, white, 'left', 700, mono)
      txt(c, '--no-tunnel', 1044, y, 53, white, 'left', 700, mono)
      if (write) {
        const part = '--write'.slice(0, Math.floor(7 * change))
        txt(c, part, 1448, y, 53, ink, 'left', 700, mono)
      }
      if (!write)
        txt(c, 'Node.js ≥ 22.14', 960, 369, 47, lilac)
    })
  })
  if (write)
    reveal(c, out(t, a.p1 + 0.46), () => txt(c, '接收端刷新后即可上传', 960, 862, 45, violet))
}
