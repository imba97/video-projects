import type { Pen } from './art.ts'
import { accent, amber, arc, backdrop, clamp, crosshair, dial, ease, grad, ink, layer, lift, orbit, path, pop, rect, silver, text, white } from './art.ts'
import { laptop, parcel, phone } from './devices.ts'

export const durations = [13.5, 8, 7.5, 8, 10]

function portal(c: Pen, x: number, y: number, k: number, t: number) {
  layer(c, x, y, k, 1, () => {
    for (let i = 0; i < 5; i++) {
      const p = (i + 0.25 + t * 0.78) % 5 / 5
      c.save()
      c.translate(-124 + p * 248, 0)
      c.rotate(0.26)
      c.scale(0.56, 1)
      const r = 148 - 34 * Math.sin(p * Math.PI)
      c.beginPath()
      c.arc(0, 0, r, 0, Math.PI * 2)
      c.lineWidth = 10 - 3 * Math.sin(p * Math.PI)
      c.strokeStyle = grad(c, 0, -r, 0, r, silver, '#ff9740', accent)
      c.globalAlpha *= Math.min(1, 6 * p, 6 - 6 * p)
      c.stroke()
      c.restore()
    }
    lift(c, () => path(c, 'M-188 11L50 -105L17 -23H184L-54 100L-16 14Z', grad(c, -80, 0, 90, 0, white, accent), '#1a1916', 6), 36, 5, '#ff64246e')
    crosshair(c, 164, -130, 21, accent)
    crosshair(c, -168, 133, 15, white)
  }, -0.19)
}
export function hero(c: Pen, t: number, end = false) {
  backdrop(c, end ? 6 : 1)
  const p = pop(t, 0, 0.82)
  const y = 333 + 9 * Math.sin(t * 2.4)
  orbit(c, 925, y, t, 225)
  portal(c, 925, y, p, t)
  layer(c, 0, (1 - p) * 36, 1, p, () => {
    text(c, 'Flash', 94, 213, 134, white, 620, 850, 'left')
    text(c, 'Nexus', 94, 344, 139, accent, 615, 850, 'left')
    text(c, end ? 'github.com/flash-nexus/flash-nexus' : '一个随时启动的内网穿透工具', 102, 488, end ? 34 : 39, end ? accent : white, 667, 750, 'left')
    if (end)
      text(c, '启动命令和配置示例见简介', 102, 564, 30, white, 680, 600, 'left')
  })
}
function intro(c: Pen, t: number) {
  // Retain the Flash Share motion cues under the instrument graphics.
  backdrop(c)
  layer(c, 0, 0, 1, 1 - ease(t, 4.04, 0.42), () => {
    dial(c, 993, 348, 278)
    const a = ease(t, 0, 0.64)
    const b = ease(t, 0.61, 0.64)
    const p = pop(t, 1.8, 1.1)
    layer(c, 320, 201, 1, a, () => text(c, 'Flash Debug', 0, 36 * (1 - a), 61, white, 431, 780))
    layer(c, 320, 480, 1, b, () => text(c, 'Flash Share', 0, 36 * (1 - b), 61, white, 431, 780))
    const m = ease(t, 1.43, 1.2)
    if (m > 0) {
      arc(c, 552, 202, 738, 301, m, accent, 41, t)
      arc(c, 545, 477, 738, 383, m, accent, -42, t)
    }
    layer(c, 976, 342, 0.89 + 0.11 * p, p, () => {
      rect(c, -215, -58, 430, 110, 4, accent)
      rect(c, -215, 67, 120, 5, 0, accent)
      rect(c, -90, 67, 10, 5, 0, accent)
      text(c, 'Flash Nexus', 0, 0, 65, ink, 397, 800)
    })
  })
  if (t > 4.04) {
    const u = t - 4.04
    const reverse = ease(u, 2.73, 0.43)
    const forward = 1 - reverse
    const k = ease(u, 0, 0.44)
    layer(c, 0, 0, 1, k, () => {
      const f = u > 2.98
      const travel = f
        ? ease(u, 3.46, 1.69)
        : ease(u, 0.46, 1.77)
      const x1 = f ? 746 : 332
      const x2 = f ? 332 : 746
      text(c, f ? '临时分享电脑文件' : '远程临时日志上报', 640, 105, 61, white)
      const [x, y] = arc(c, x1, 363, x2, 363, travel, accent, 105, u)
      phone(c, 211, 360, 1.01 + 0.028 * Math.sin(3 * u), f ? 'folder' : 'logs', -0.063 * forward)
      laptop(c, 1007, 368, 1.03, f ? 'folder' : 'logs', 0.036 * forward)
      text(c, '手机', 211, 592, 39, silver)
      text(c, '电脑', 1007, 592, 39, silver)
      const show = pop(u, f ? 3.17 : 0.25, 0.5) * (1 - ease(travel, 0.79, 0.21))
      parcel(c, x, y - 32, show, f)
      const switchK = Math.sin(Math.PI * reverse)
      if (switchK > 0)
        rect(c, 0, 0, 1280, 720, 0, `rgba(23,25,26,${switchK})`)
    })
  }
  const wipe = ease(t, 9.96, 0.64)
  if (wipe) {
    c.save()
    c.beginPath()
    c.arc(990, 354, 1100 * wipe, 0, Math.PI * 2)
    c.clip()
    hero(c, t - 9.96)
    c.restore()
  }
}
function cloud(c: Pen, x: number, y: number, k: number) {
  layer(c, x, y, k, 1, () => {
    lift(c, () => path(c, 'M-57 33C-100 27 -97 -28 -58 -31C-42 -95 51 -86 54 -26C103 -28 102 33 59 33Z', grad(c, -45, -63, 31, 47, '#ffdbab', '#ffac62', '#ef763a'), '#ffe6c7', 2))
    path(c, 'M-47 9H49M-32 -5H34M-11 -19H17', '', white, 5)
  })
}
function pipe(c: Pen, start: number, end: number, y: number, p: number, t: number) {
  if (p <= 0)
    return
  const left = end - (end - start) * p
  layer(c, 0, 0, 1, p, () => {
    rect(c, left, y - 64, end - left, 128, 64, grad(c, 0, y - 64, 0, y + 64, '#ff7b2547', '#ff681915', '#ff7a2449'), '#ff8c4fab', 2)
    for (let i = 0; i < 7; i++) {
      const f = (i + t * 0.84) % 7 / 7
      const x = left + (end - left) * f
      if (x > left + 36 && x < end - 36)
        path(c, `M${x - 12} ${y - 16}l16 16l-16 16`, '', '#ff9d61a6', 6)
    }
  })
}
function caption(c: Pen, s: string) {
  c.font = '700 32px "Noto Sans CJK SC",sans-serif'
  const w = Math.min(1186, c.measureText(s).width + 60)
  rect(c, 640 - w / 2, 630, w, 65, 3, '#0e0f10')
  rect(c, 640 - w / 2, 630, 5, 65, 0, accent)
  text(c, s, 640, 662, 32, white, w - 38)
}
function network(c: Pen, part: number, t: number) {
  backdrop(c, part + 1)
  const named = part === 2
  const last = part === 3
  const ready = last
    ? ease(t, 0.52, 0.64)
    : 1
  const tunnel = last
    ? ease(t, 2.17, 0.96)
    : named
      ? ease(t, 0.34, 1.03)
      : ease(t, 2.29, 1.43)
  const dns = last
    ? ease(t, 3.7, 0.78)
    : named
      ? ease(t, 2.69, 0.91)
      : 0
  const journey = ease(t, last
    ? 4.61
    : named ? 4.39 : 4.27, last ? 1.62 : 2.18)
  const finish = last
    ? ease(t, 5.72, 0.87)
    : 0
  const y = 415
  const unfold = last
    ? ease(t, 0.4, 0.64) * (1 - finish)
    : named
      ? 1
      : ease(t, 0.48, 0.8)
  const offset = 280 * unfold
  const left = 640 - offset
  const right = 640 + offset
  const heading = last ? '$  npx flash-nexus' : 'Flash Nexus'
  const headerScale = 1 - 0.29 * unfold
  text(c, heading, 640, 189 - 116 * unfold, 72 * headerScale, white, 950, 800)
  const show1 = ease(unfold, 0.59, 0.41)
  layer(c, 0, 0, 1, show1, () => {
    arc(c, 534, 106, left + 68, 166, show1, accent, -16, t)
    arc(c, 746, 106, right - 68, 166, show1, named || last
      ? amber
      : silver, -16, t)
    text(c, 'Flash Tunnel', left, 201, 48, accent, 399)
    text(c, named || last
      ? 'Flash DNS'
      : '· · ·', right, 201, 48, named || last
      ? amber
      : silver)
  })
  phone(c, 144, y, 0.72, 'web', -0.045)
  pipe(c, 451, 980, y, tunnel, t)
  const x = 205 + journey * 845
  if (tunnel > 0)
    arc(c, 233, y - 3, 392, y - 3, tunnel, silver, 37, t)
  if (tunnel > 0)
    cloud(c, 438, y + 6, 0.84 + 0.16 * pop(tunnel, 0, 0.78))
  layer(c, 0, 0, 1, ready, () => laptop(c, 1082, y, 0.74, 'web'))
  const agent = tunnel * (1 - finish)
  layer(c, 0, 0, 1, agent, () => {
    rect(c, 696, 489, 203, 54, 4, '#222323', '#c4bdb766')
    text(c, 'cloudflared', 797, 516, 31, white)
  })
  if (!named && !last) {
    layer(c, 0, 0, 1, ease(t, 3.37, 0.55), () => text(c, '…trycloudflare.com', 456, 298, 32, silver))
  }
  else {
    const resolve = dns * (1 - finish)
    layer(c, 0, 0, 1, resolve, () => {
      text(c, 'demo.imba97.dev', 920, 270, 32, amber)
      arc(c, 750, 273, 530, 339, dns, amber, 14, t)
      text(c, 'CNAME', 614, 254, 23, amber)
    })
    if (finish)
      layer(c, 0, 0, 1, finish, () => text(c, 'demo.imba97.dev', 640, 281, 44, accent))
  }
  if (journey > 0 && journey < 1) {
    const py = y - 36 * Math.sin(Math.PI * clamp((x - 208) / 205))
    const size = ease(journey, 0, 0.1) * (1 - ease(journey, 0.89, 0.11))
    layer(c, x, py, size, size, () => {
      lift(c, () => rect(c, -65, -30, 130, 60, 5, white), 30, 5, '#ff682990')
      text(c, 'GET', 0, 0, 31, ink, 100, 800, 'center', true)
    })
  }
  text(c, '手机', 144, 580, 33, white)
  if (tunnel > 0)
    text(c, 'Cloudflare', 440, 551, 30, amber)
  if (ready)
    text(c, '本地网站', 1082, 562, 33, white)
  if (journey > 0.85) {
    layer(c, 1005, 303, pop(journey, 0.85, 0.15), 1, () => crosshair(c, 0, 0, 17, accent))
  }
  if (last) {
    caption(c, t < 2
      ? '启动本地项目'
      : t < 3.7
        ? 'Flash Tunnel 建隧道'
        : t < 5.72
          ? 'Flash DNS 配域名'
          : '一条命令，三件事')
  }
  else if (named) {
    caption(c, t < 2.7
      ? '新建一条命名隧道'
      : t < 4.4
        ? 'Flash DNS 添加一条 CNAME 记录'
        : '访问自己的域名，请求仍然走隧道')
  }
  else {
    caption(c, t < 1.8
      ? '先看 Flash Tunnel'
      : t < 4.27
        ? 'Flash Tunnel 启动 cloudflared，建立隧道'
        : '手机的请求顺着隧道，到达电脑上的网站')
  }
}
function adapters(c: Pen, t: number) {
  backdrop(c, 5)
  const opening = 1 - ease(t, 0.78, 0.42)
  const extra = ease(t, 4.12, 0.68)
  layer(c, 0, 0, 1, opening, () => text(c, '如果不用 Cloudflare 呢？', 640, 357, 73))
  layer(c, 0, 0, 1, 1 - opening, () => {
    for (const i of [0, 1]) {
      const x = i ? 915 : 365
      const color = i ? amber : accent
      const on = ease(t, i ? 2.56 : 1.22)
      const y = 199 - 86 * extra
      const name = i ? 'Flash DNS' : 'Flash Tunnel'
      text(c, name, x, y, 57, color)
      if (!on)
        continue
      layer(c, 0, 16 * (1 - on), 1, on, () => {
        lift(c, () => rect(c, x - 241, y + 65, 482, 151, 6, '#232425', color, 2))
        rect(c, x - 240, y + 66, 8, 149, 0, color)
        text(c, i ? 'Cloudflare DNS' : 'Cloudflare Tunnel', x, y + 120, 40, white)
        text(c, i ? '已内置   ·   管理解析记录' : '已内置   ·   cloudflared', x, y + 175, 26, color)
      })
      const p = ease(t, i ? 5.32 : 6.82, 0.72)
      if (!extra)
        continue
      layer(c, 0, 0, 1, extra, () => {
        arc(c, x + 62, 348, x - 46, 439, extra, silver, 23, t)
        text(c, '适配器', x + 77, 409, 26, silver)
      })
      layer(c, x, 521, 0.78 + 0.22 * pop(p, 0, 1), p, () => {
        c.setLineDash([10, 11])
        rect(c, -223, -63, 446, 126, 6, '#ffffff09', '#c2c1b8', 2)
        c.setLineDash([])
        text(c, i ? '阿里云 DNS' : 'frp', 0, -16, 39, white)
        text(c, '按需支持', 0, 31, 24, silver)
      })
    }
    if (t > 1) {
      caption(c, t < 4.2
        ? '目前内置 Cloudflare 这一套'
        : t < 5.54
          ? '两个工具都预留了适配器接口'
          : t < 6.94
            ? '临时添加解析，用完再删除'
            : t < 8.13
              ? '用自己搭的 frp 做内网穿透'
              : '其他服务可以按需支持')
    }
  })
}
export function diagram(c: Pen, part: number, t: number) {
  if (!part)
    intro(c, t)
  else if (part <= 3)
    network(c, part, t)
  else adapters(c, t)
}
