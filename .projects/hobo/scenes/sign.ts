import type { C } from './ink.ts'
import { makeScene2D } from '@motion-canvas/2d'
import { all, createSignal, delay, easeInOutCubic, easeOutBack, linear } from '@motion-canvas/core'
import { computer, key, server } from './hardware.ts'
import { arrive, at, blue, box, dot, folio, ink, label, lime, mono, orange, path, phase, pop, Print, star, stock, tick, white } from './ink.ts'

export function tunnel(c: C, t: number) {
  const track = arrive(t, 0.55, 0.84)
  at(c, 960, 550, () => {
    c.scale(track, 1)
    box(c, -491, -121, 982, 242, 115, '#dce6ff', ink, 6)
    for (const dir of [-1, 1]) {
      at(c, 0, dir * 57, () => {
        c.setLineDash([15, 18])
        c.lineDashOffset = -t * dir * 70
        path(c, 'M-420 0 H420', '#8398cd', 5)
        c.setLineDash([])
        for (const x of [-320, 0, 320])
          path(c, `M${x} -12 l${dir * 14} 12 l${-dir * 14} 12`, blue, 6)
      })
    }
    label(c, 'SSH 隧道', 0, -157, 35, blue, 'center', mono)
  })
}

export function parcel(c: C, signed: boolean) {
  box(c, -146, -41, 302, 96, 16, ink, ink, 5)
  box(c, -151, -48, 302, 96, 16, signed ? lime : white, ink, 6)
  if (signed) {
    dot(c, -96, 0, 29, ink)
    tick(c, -96, 0, 0.79, lime)
  }
  else {
    box(c, -126, -21, 62, 42, 6, orange, ink, 4)
    path(c, 'M-124 -18 L-95 2 L-66 -18', ink, 4)
  }
  label(c, signed ? '签名结果' : '签名请求', 35, 2, 40, ink, 'center')
}

export function station(c: C, local: boolean, t: number) {
  if (local)
    computer(c, t)
  else
    server(c, t)
  label(c, local ? '本机' : '远程服务器', 0, 252, 49, ink, 'center')
  if (local) {
    const glow = phase(t, 3.48, 1.35)
    const pulse = Math.sin(glow * Math.PI)
    at(c, 84, 125, () => {
      dot(c, 0, 0, 95, ink)
      dot(c, 0, 0, 88, blue)
      key(c)
    }, -30 + pulse * 32, 1 + 0.17 * pulse)
    if (pulse > 0) {
      star(c, -78, 101, pulse, orange)
      star(c, 187, 9, 0.69 * pulse, lime)
    }
  }
  else {
    at(c, 92, 126, () => {
      dot(c, 0, 0, 72, ink)
      dot(c, 0, 0, 65, lime)
      tick(c, 0, 0, 1.84)
    }, -6, pop(t, 6.51, 0.5))
  }
}

function message(c: C, t: number) {
  const states: [number, string][] = [
    [0.1, '私钥留在本机'],
    [1.38, '远端发起签名请求'],
    [3.57, '本机用私钥签名'],
    [4.98, '把签名结果送回远端'],
    [6.87, '只向可信服务器转发'],
  ]
  const [start, text] = states.findLast(([s]) => s <= t) ?? states[0]
  const a = arrive(t, start, 0.39)
  at(c, 960, 815, () => {
    c.globalAlpha = a
    const w = text.length * 45 + 87
    box(c, -w / 2, -52, w, 99, 15, start > 6
      ? orange
      : lime, ink, 5)
    label(c, text, 0, 1, 45, ink, 'center')
  }, -1, 0.88 + 0.12 * a)
}

export const sign = makeScene2D(function* (view) {
  const time = createSignal(0)
  const sheet = new Print((c) => {
    stock(c)
    folio(c, 3, 'GPG FORWARDING')
    label(c, '远程提交，本机签名', 117, 249, 81, ink)
    box(c, 960, 197, 840, 102, 16, ink)
    label(c, 'hobo connect remote-home --agent --gpg', 1380, 252, 37, lime, 'center', mono)
    tunnel(c, time())
    message(c, time())
  })
  sheet.position([-960, -540])
  const local = new Print(c => station(c, true, time()))
  const remote = new Print(c => station(c, false, time()))
  local.position([-604, -4])
  remote.position([604, -4])
  const request = new Print(c => parcel(c, false))
  const result = new Print(c => parcel(c, true))
  request.position([340, -47])
  result.position([-340, 67])
  request.scale(0)
  result.scale(0)
  view.add([sheet, local, remote, request, result])
  local.scale(0.72)
  remote.scale(0.72)
  yield* all(
    time(9.4, 9.4, linear),
    local.scale(1, 0.61, easeOutBack),
    remote.scale(1, 0.74, easeOutBack),
    delay(1.3, request.scale(1, 0.35, easeOutBack)),
    delay(1.48, request.x(-348, 1.99, easeInOutCubic)),
    delay(3.26, request.scale(0, 0.35)),
    delay(4.61, result.scale(1, 0.38, easeOutBack)),
    delay(4.83, result.x(347, 1.74, easeInOutCubic)),
    delay(6.26, result.scale(0, 0.4)),
  )
})
