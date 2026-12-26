import type { C } from './ink.ts'
import type { Note, Take } from './takes.ts'
import { registerScenes } from '../../tools/render/playback.ts'
import { fleetDemo } from './fleetDemo.ts'
import { computer, key, server, suitcase } from './hardware.ts'
import { arrive, at, blue, box, dot, ink, label, lime, mono, orange, path, phase, pop, star, white } from './ink.ts'
import { sessionDemo } from './sessionDemo.ts'
import { setupDemo } from './setupDemo.ts'
import { makeShot } from './shot.ts'

const takes = [
  ...setupDemo,
  ...sessionDemo,
  ...fleetDemo,
]

function terminal(c: C, t: number, take: Take, focus: string) {
  const [start, title, lines] = take.screens.findLast(([s]) => t >= s)!
  const color = title.startsWith('B ')
    ? orange
    : blue
  at(c, 113, 269 + (1 - arrive(t, start, 0.32)) * 13, () => {
    box(c, 12, 14, 1166, 595, 28, ink)
    box(c, 0, 0, 1166, 595, 28, white)
    box(c, 0, 81, 1166, 514, 25, ink)
    path(c, 'M0 84 H1166', ink, 11)
    for (const [i, fill] of [orange, '#ffd467', lime].entries()) {
      dot(c, 46 + 41 * i, 42, 15, ink)
      dot(c, 46 + 41 * i, 42, 11, fill)
    }
    label(c, title, 185, 42, 35, color)
    label(c, '>_', 1117, 39, 39, ink, 'right', mono)
    const row = lines.filter(([when]) => t >= when)
    const dy = Math.min(76, 451 / lines.length)
    for (const [i, [when, text]] of row.entries()) {
      const cmd = text.startsWith('$')
      const hot = focus && focus.split('|').some(s => text.includes(s))
      const y = 141 + i * dy
      if (hot) {
        box(c, 19, y - 25, 1128, 51, 8, '#304568', ink, 0)
        box(c, 19, y - 25, 7, 51, 3, orange, ink, 0)
      }
      const p = phase(t, when, Math.min(0.92, text.length * 0.031 + 0.01))
      const visible = cmd
        ? text.slice(0, Math.ceil(text.length * p))
        : text
      const color = hot
        ? '#ffdc82'
        : cmd
          ? lime
          : text.startsWith('!')
            ? '#ffb589'
            : white
      c.font = `600 40px ${mono}`
      const size = Math.min(40, 40 * 1070 / Math.max(1, c.measureText(text).width))
      c.save()
      c.globalAlpha = cmd
        ? 1
        : arrive(t, when, 0.22)
      label(c, visible, 42, y, size, color, 'left', mono, 600)
      if (cmd && i === row.length - 1 && (p < 1 || t % 1 < 0.55))
        box(c, 47 + c.measureText(visible).width, y - 20, 16, 39, 2, lime, ink, 0)
      c.restore()
    }
  })
}

function windowTab(c: C, x: number, y: number, b: boolean, active: boolean, scale = 1) {
  at(c, x, y, () => {
    box(c, -208, -48, 416, 96, 16, active
      ? (b ? orange : blue)
      : white, ink, 5)
    const fg = active && !b
      ? white
      : ink
    label(c, b ? 'B' : 'A', -161, 0, 45, fg, 'center', mono)
    path(c, 'M-116 -25 V25', fg, 3)
    label(c, b ? 'Hobo' : '普通 SSH', 39, 0, 39, fg, 'center')
  }, 0, scale)
}

function memo(c: C, t: number, shot: number, note: Note) {
  const [start, heading, detail] = note
  at(c, 1551, 440 + Math.sin(t * 2) * 4, () => {
    if (shot === 14 || shot === 15 || shot === 16) {
      const b = shot === 15 || (shot === 14 && t >= 5)
      windowTab(c, 0, -65, false, !b)
      windowTab(c, 0, 65, true, b, shot === 14
        ? pop(t, 5)
        : 1)
    }
    else if (shot === 19 || shot === 20 || (shot === 9 && t < 7.25)) {
      for (const i of [0, 1]) {
        const updated = shot === 20 && i === 0 && t > 3.9
        at(c, 0, i
          ? 66
          : -63, () => {
          box(c, -224, -50, 448, 100, 14, updated ? lime : white, ink, 5)
          dot(c, -182, 0, 13, updated ? blue : orange)
          label(c, i ? 'remote-fedora' : 'remote-home', -145, 0, 39, ink, 'left', mono)
        }, 0, pop(t, i * 0.86))
      }
    }
    else if (shot === 11 || shot === 13 || shot === 21) {
      at(c, 0, 5, () => suitcase(c), -7, 1.38)
    }
    else if (shot === 17 || heading.includes('指纹')) {
      at(c, 0, 0, () => key(c), -22, 2)
      star(c, 139, -84, 0.87, lime, t * 18)
    }
    else if (shot === 12 && t >= 9.3) {
      at(c, 0, 0, () => server(c, t), 0, 0.8)
    }
    else {
      at(c, 0, 0, () => computer(c, t), 0, 0.78)
    }
  }, 0, arrive(t, 0, 0.35))
  at(c, 1551, 737, () => {
    box(c, -225, -102, 472, 222, 24, ink)
    box(c, -236, -114, 472, 222, 24, white)
    const alert = shot === 14 && t >= 16
    box(c, -236, -114, 472, 109, 21, alert ? orange : lime, ink, 6)
    label(c, heading, 0, -57, Math.min(49, 414 / heading.length * 1.32), ink, 'center')
    label(c, detail, 0, 50, detail.length >= 19
      ? 32
      : 36, ink, 'center', mono)
  }, 0, 0.88 + 0.12 * pop(t, start, 0.32))
}

function shared(c: C, t: number, note: Note) {
  box(c, 123, 292, 778, 512, 30, white)
  label(c, 'homepc@remote-home', 511, 371, 52, ink, 'center', mono)
  windowTab(c, 443, 513, false, t > 5.21)
  windowTab(c, 443, 665, true, t >= 2.74)
  const route = arrive(t, 2.74, 0.65)
  path(c, 'M652 665 H801 V549', ink, 8)
  path(c, 'M652 513 H801 V549', ink, 8)
  path(c, 'M801 549 H1390', ink, 11)
  if (route > 0) {
    path(c, `M801 549 H${801 + 589 * route}`, orange, 6)
    label(c, 'GPG 转发', 1141, 438, 47, blue, 'center')
  }
  at(c, 1580, 532, () => computer(c, t), 0, 0.98)
  at(c, 1600, 714, () => key(c), -15, 1.1)
  if (t > 5.21) {
    const q = arrive(t, 5.22, 0.68)
    const r = phase(t, 6.12, 2.36)
    at(c, 658 + 143 * q + 615 * r, 513 + 36 * q, () => {
      box(c, -91, -39, 182, 78, 15, lime, ink, 5)
      label(c, '签名请求', 0, 0, 36, ink, 'center')
    }, 0, q * (1 - arrive(t, 8.45)))
  }
  label(c, `${note[1]}   /   ${note[2]}`, 960, 873, 46, blue, 'center')
}

registerScenes(takes.map((take, i) => makeShot(take.seconds, (c, t) => {
  const shot = i + 9
  const note = take.notes.findLast(([s]) => s <= t)!
  label(c, take.title, 115, 125, 70)
  label(c, shot === 18
    ? 'GPG   /   转发示意'
    : 'LINUX   /   终端回放 · 节选', 1797, 136, 32, blue, 'right', mono)
  path(c, 'M120 203 H1800', ink, 4)
  if (shot === 18) {
    shared(c, t, note)
  }
  else {
    terminal(c, t, take, note[3] ?? '')
    memo(c, t, shot, note)
  }
})))
