import type { C } from './kit.ts'
import { at, gradient, ink, lift, path, rect, txt, violet, white } from './kit.ts'

function backdrop(c: C, w: number, h: number, x: number, y: number) {
  const size = Math.min(w, h)
  rect(c, 0, 0, w, h, 0, gradient(c, 0, 0, w, h, '#e5deff', '#f8f7ff', '#d5ccff'))
  const halo = c.createRadialGradient(x, y, 0, x, y, size * 0.83)
  halo.addColorStop(0, '#b3a0ff')
  halo.addColorStop(0.61, '#caddff95')
  halo.addColorStop(1, '#d8e6ff00')
  rect(c, 0, 0, w, h, 0, halo)
  at(c, x, y, 1, () => {
    for (const r of [378, 472, 590, 744, 924]) {
      rect(c, -r, -r, 2 * r, 2 * r, r, '', '#ffffff92', 3)
    }
  })
}

function folder(c: C, logo: HTMLImageElement) {
  const back = 'M-270 -118 Q-270 -174 -218 -174 H-110 Q-83 -174 -65 -149 L-44 -122 H217 Q270 -122 270 -70 V171 Q270 225 218 225 H-218 Q-270 225 -270 171Z'
  lift(c, () => path(c, back, gradient(c, 0, -175, 0, 230, '#ac91ff', '#6739e9', '#321884'), '#ffffffbb', 3), 100, 52, '#3513ae73')
  at(c, -65, -106, 1, () => {
    lift(c, () => rect(c, -128, -134, 256, 322, 24, white), 35, 10)
    rect(c, -96, -98, 90, 18, 9, '#8261ef')
    for (let i = 0; i < 4; i++)
      rect(c, -96, -55 + i * 30, 184, 10, 5, '#d3ccf4')
  }, -0.2)
  at(c, 98, -120, 1, () => {
    lift(c, () => rect(c, -132, -105, 264, 222, 23, '#fff'), 26, 8)
    rect(c, -115, -88, 230, 170, 12, gradient(c, -75, -88, 0, 60, '#67b2ff', '#a5eaff'))
    rect(c, -9, -73, 52, 52, 26, '#ffe577')
    path(c, 'M-115 29L-52 -35Q-42 -45 -31 -34L85 82H-103Q-115 82 -115 70Z', '#4768e3')
    path(c, 'M-40 82L52 -1Q60 -9 70 0L115 44V70Q115 82 103 82Z', '#7982fd')
  }, 0.27)
  const face = 'M-295 -19 Q-300 -69 -248 -69 H248 Q300 -69 295 -19 L268 187 Q262 233 213 233 H-213 Q-262 233 -268 187Z'
  at(c, 0, 9, 1, () => path(c, face, gradient(c, -290, 0, 274, 40, '#9274fc', '#4f1dc3', '#3e1eb5', '#7652ed')))
  lift(c, () => path(c, face, gradient(c, -90, -113, 65, 245, '#c8baff', '#9472ff', '#7244f9', '#4d24d6'), '#eee9ffcc', 3), 21, -6, '#4223ab4a')
  path(c, 'M-294 -20Q-297 -68 -248 -68H248Q297 -68 294 -20Q287 -60 241 -60H-241Q-288 -60 -294 -20', '#ffffff77')
  lift(c, () => c.drawImage(logo, -176, -94, 352, 352), 12, 6, '#39108d50')
}

function send(c: C) {
  const arrow = 'M-110 67 Q-112 -14 -17 -36 V-79 Q-17 -96 -2 -85 L101 -11 Q114 -1 101 10 L-2 84 Q-17 95 -17 76V35 Q-77 35 -101 75 Q-110 88 -110 67Z'
  lift(c, () => at(c, 0, 9, 1, () => path(c, arrow, '#128d87')), 28, 17, '#12307853')
  path(c, arrow, gradient(c, -48, -73, 36, 53, '#a0ffe2', '#43f3c1', '#16c6ac'), '#d8fff5', 3)
}

export async function draw(logoSrc: string, portrait: boolean) {
  const logo = new Image()
  logo.src = logoSrc
  await logo.decode()
  const w = portrait ? 1080 : 1920
  const h = portrait ? 1440 : 1080
  const canvas = document.createElement('canvas')
  canvas.width = w * 2
  canvas.height = h * 2
  const c = canvas.getContext('2d')!
  c.scale(2, 2)
  const x = portrait ? 532 : 1315
  const y = portrait ? 510 : 448
  const z = portrait ? 1.28 : 1
  const lead = '一个随时启动的'
  const subject = '文件分享工具'
  const art = () => {
    at(c, x, y, z, () => {
      at(c, 0, 0, 1, () => folder(c, logo), -0.106)
      at(c, 224, -247, 0.88, () => send(c), -0.38)
    })
    if (portrait) {
      txt(c, 'Flash Share', 540, 980, 160, ink, 'center', 800, undefined, -6)
      txt(c, lead, 540, 1146, 87, ink, 'center', 900)
      txt(c, subject, 540, 1275, 130, violet, 'center', 950)
    }
    else {
      txt(c, 'Flash', 318, 335, 240, ink, 'left', 850, undefined, -9)
      txt(c, 'Share', 313, 558, 240, violet, 'left', 850, undefined, -9)
      txt(c, lead + subject, 960, 867, 96, ink, 'center', 950)
    }
  }
  art()
  const layer = canvas.toDataURL()
  backdrop(c, w, h, x, y)
  art()
  return {
    image: canvas.toDataURL(),
    layer,
  }
}
