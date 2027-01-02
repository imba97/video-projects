import type { Pen } from './art.ts'
import { accent, amber, arc, backdrop, dot, ease, grad, ink, layer, lift, orbit, pop, rect, silver, stroke, text, traffic, white } from './art.ts'
import { cursor, desktop, example, headline, marker, reload, type, wipe } from './screen.ts'

const local = 'http://127.0.0.1:5173'
const shell = 'npx flash-nexus'
const paper = '#e8e9e2'
const char = 21.604
function panel(c: Pen, title: string, y = 156, h = 399) {
  lift(c, () => rect(c, 89, y, 1102, h, 12, grad(c, 100, y, 1170, y + h, '#2a2c2d', '#1c1e1f'), '#797c7b', 2), 40, 20)
  traffic(c, 134, y + 36)
  text(c, title, 640, y + 35, 25, paper, 707, 650)
  stroke(c, 90, y + 73, 1190, y + 73, '#ffffff29', 2)
}
function heading(c: Pen, title: string) {
  text(c, title, 95, 131, 49, white, 1080, 800, 'left')
}
function line(c: Pen, y: number, s: string, color = white, x = 146, max = 988) {
  text(c, s, x, y, 36, color, max, 600, 'left', true)
}
function typed(c: Pen, y: number, s: string, t: number, delay: number, length: number, x = 146) {
  const shown = type(s, t, delay, length)
  line(c, y, shown, white, x)
  if (t >= delay && (shown.length < s.length || t - delay - length < 0.18))
    rect(c, x + shown.length * char + 3, y - 20, 13, 39, 1, accent)
}
function select(c: Pen, x: number, y: number, w: number, p: number) {
  if (!p)
    return
  rect(c, x, y - 29, w * p, 58, 4, '#ff742329')
  rect(c, x, y - 29, 5, 58, 0, accent)
}
function key(c: Pen, x: number, y: number, w: number, s: string, t: number, delay: number) {
  const p = pop(t, delay, 0.4)
  const press = Math.sin(ease(t, delay + 0.48, 0.36) * Math.PI)
  layer(c, x, y + press * 7, 0.9 + 0.1 * p, p, () => {
    rect(c, -w / 2, -35, w, 76, 9, '#913515')
    rect(c, -w / 2, -40, w, 72, 9, accent, '#ffa566', 2)
    text(c, s, 0, -5, 35, ink, w - 27)
  })
}
function check(c: Pen, t: number) {
  heading(c, '先检查版本')
  panel(c, 'Terminal', 198, 363)
  typed(c, 331, '$ node -v', t, 0, 0.42)
  layer(c, 0, 0, 1, ease(t, 0.58, 0.24), () => {
    line(c, 384, 'v26.13.0', accent)
    text(c, 'Node.js ≥ 22.14', 1104, 384, 27, amber, 454, 700, 'right')
  })
  if (t > 1.22)
    typed(c, 452, '$ cloudflared --version', t, 1.22, 1)
  layer(c, 0, 0, 1, ease(t, 2.32, 0.24), () => line(c, 504, 'cloudflared version 2026.12.2', accent))
  const k = ease(t, 5.21, 0.35)
  layer(c, 0, 0, 1, k, () => {
    rect(c, 817, 93, 362, 67, 5, accent)
    text(c, '已安装？直接跳过', 998, 125, 32, ink)
  })
}
function quick(c: Pen, t: number) {
  const p = ease(t, 0.96, 0.64)
  wipe(c, p, () => desktop(c, 640, 344, 0.99), () => {
    heading(c, '另开一个终端')
    panel(c, 'Terminal   /   Flash Nexus', 195, 341)
    const a = ease(t, 3.75, 0.46) * (1 - ease(t, 5.02, 0.39))
    const b = ease(t, 5.22, 0.5)
    select(c, 143 + 18 * char, 353, 12.5 * char, a)
    select(c, 143 + 10 * char, 428, 21.7 * char, b)
    typed(c, 353, `$ ${shell} --mode quick`, Math.min(t, 3.4), 1.47, 1.52)
    if (t >= 3.14)
      typed(c, 428, `    --url ${local}`, t, 3.14, 0.64)
    layer(c, 0, 0, 1, a, () => text(c, '临时隧道', 1053, 352, 30, amber))
    layer(c, 0, 0, 1, b, () => text(c, '本地地址', 1053, 428, 30, amber))
    layer(c, 0, 0, 1, 1 - ease(t, 3.07, 0.35), () => {
      dot(c, 935, 126, 8, accent)
      text(c, '网站运行中', 1051, 126, 31, paper)
    })
  })
}
function output(c: Pen, t: number, named: boolean, stop = false) {
  const url = named ? example : '…trycloudflare.com'
  const a = named && !stop
    ? ease(t, 0.04, 0.28)
    : 1
  const b = named && !stop
    ? ease(t, 1.55, 0.46)
    : ease(t, 0.08, 0.39)
  const selectP = ease(t, named ? 2 : 0.53, 0.8)
  heading(c, stop
    ? '结束分享'
    : named ? '启动预览' : '复制公网地址')
  panel(c, 'Terminal', 189, 364)
  line(c, 324, `$ ${shell}${named ? '' : ' --mode quick …'}`, silver)
  layer(c, 0, 0, 1, a, () => line(c, 392, `local  ${local}`))
  layer(c, 0, 0, 1, b, () => {
    if (!stop)
      select(c, 134, 465, 942, selectP)
    line(c, 465, `public https://${url}`, accent)
  })
  if (!named && !stop) {
    const x = 295 + 512 * selectP
    cursor(c, x, 478, t, 1.4, 0.91)
    const copy = ease(t, 1.72, 0.35)
    layer(c, 0, 12 * (1 - copy), 1, copy, () => {
      rect(c, 913, 432, 176, 61, 6, accent)
      text(c, '已复制', 1001, 462, 29, ink)
    })
  }
  if (stop) {
    const press = named ? 0.46 : 1.82
    const end = ease(t, press + 0.77, 0.36)
    layer(c, 0, 0, 1, 1 - end, () => {
      key(c, 890, 320, 143, 'Ctrl', t, press)
      key(c, 1039, 320, 104, 'C', t, press + 0.04)
    })
    layer(c, 0, 0, 1, end, () => {
      rect(c, 110, 279, 1058, 246, 5, '#212324')
      line(c, 338, '^C', accent)
      line(c, 401, '$')
      text(c, '预览已停止', 1082, 339, 33, paper, 355, 700, 'right')
      if (!named)
        text(c, 'pnpm dev  仍在运行', 1082, 434, 33, amber, 644, 700, 'right')
    })
  }
}
function oneCommand(c: Pen, t: number) {
  const from = ease(t, 1.8, 0.38)
  const address = ease(t, 5.02, 0.57)
  text(c, '一条命令，启动预览', 88, 145, 53, white, 1060, 780, 'left')
  layer(c, 0, 0, 1, 1 - from, () => {
    rect(c, 95, 247, 1090, 188, 8, '#232627', '#7c7e7b')
    text(c, `$ ${type(shell, t, 0.18, 1.05)}`, 147, 343, 62, accent, 950, 780, 'left', true)
  })
  layer(c, 0, 0, 1, from, () => {
    for (const [i, name] of ['启动项目', '建立隧道', '配置解析'].entries()) {
      const a = ease(t, [1.88, 2.61, 3.33][i], 0.47)
      layer(c, 104, 266 + 116 * i, 1, a, () => {
        text(c, `0${i + 1}`, 0, 0, 36, accent, 88, 750, 'left')
        text(c, name, 89, 0, 44, white, 285, 800, 'left')
        arc(c, 342, 0, 537, 111 - 116 * i, ease(t, 4.07, 0.88), accent, (i - 1) * 30, t)
      })
    }
    layer(c, 916, 376, 0.92 + 0.08 * address, address, () => {
      rect(c, -239, -55, 485, 110, 5, accent)
      text(c, example, 0, 0, 48, ink, 442)
      text(c, '自有域名可选', 0, 116, 31, silver)
    })
  })
}
function config(c: Pen, t: number) {
  panel(c, 'flash-nexus.config.json', 109, 470)
  const fields = [
    '{',
    '  "server": { "command": "pnpm dev", "port": 5173 },',
    '  "tunnel": { "mode": "named" },',
    '  "dns": {',
    '    "zone": "imba97.dev",',
    '    "naming": { "template": "demo.imba97.dev" }',
    '  }',
    '}',
  ]
  const focus = t < 2.32
    ? -1
    : t < 3.84
      ? 1
      : t < 4.61
        ? 2
        : t < 5.52
          ? 4
          : 5
  for (const [i, s] of fields.entries()) {
    const active = i === focus
    const y = 216 + 45 * i
    if (active)
      select(c, 127, y, 10, 1)
    const p = ease(t, 0.11 * i, 0.32)
    const width = 30 * 0.6
    const pieces = s.split(/("[^"]*"|5173)/g)
    let x = 155
    for (const [j, piece] of pieces.entries()) {
      const color = j % 2 === 0
        ? silver
        : pieces[j + 1]?.startsWith(':')
          ? amber
          : active ? accent : white
      layer(c, x, y, 1, p, () => text(c, piece, 0, 0, 30, color, 990, 650, 'left', true))
      x += piece.length * width
    }
  }
  cursor(c, 1093, 233 + 45 * Math.max(1, focus), t, 12, 0.78)
}
function dns(c: Pen, t: number, removed: boolean) {
  const at = removed ? 0.56 : 1.45
  const outgoing = 1 - ease(t, at, 0.16)
  const incoming = ease(t, at + 0.17, 0.23)
  heading(c, 'Cloudflare DNS')
  lift(c, () => rect(c, 96, 192, 1088, 355, 10, paper))
  rect(c, 131, 223, 1017, 75, 6, '#d4d5cf')
  text(c, '筛选', 170, 260, 30, '#5c5d58', 170, 600, 'left')
  text(c, example, 301, 260, 37, ink, 500, 700, 'left')
  reload(c, 1094, 259, 1.04)
  stroke(c, 99, 330, 1180, 330, '#b6b6b0', 2)
  layer(c, 0, 0, 1, removed
    ? outgoing
    : incoming, () => {
    rect(c, 156, 393, 177, 73, 7, '#ffccaa')
    text(c, 'CNAME', 243, 427, 38, '#922f06')
    text(c, 'demo', 472, 427, 40, ink)
    arc(c, 610, 427, 784, 427, 1, '#b3370a', 25, t)
    text(c, '隧道目标', 961, 427, 40, ink)
  })
  layer(c, 0, 0, 1, removed
    ? incoming
    : outgoing, () => text(c, '没有匹配的记录', 640, 430, 39, '#5f615c'))
  cursor(c, 1079, 275, t, removed ? 0.45 : 1.27, 0.85)
}
export function operations(c: Pen, n: number, t: number) {
  backdrop(c, n < 13
    ? 1
    : n < 27
      ? 2
      : n < 34
        ? 3
        : 4)
  if (n !== 24 && n !== 26) {
    marker(c, n === 30
      ? '配置示例'
      : n === 8
        ? '版本核对'
        : '操作示意')
  }
  if (n === 8)
    check(c, t)
  if (n === 9)
    quick(c, t)
  if (n === 10 || n === 22)
    output(c, t, false, n === 22)
  if (n === 24) {
    orbit(c, 924, 350, t, 286)
    desktop(c, 930, 360, 0.704)
    headline(c, 'cloudflared', 'Flash Nexus？', t, 75, 2.81, 539)
    layer(c, 0, 0, 1, ease(t, 0.72, 0.5) * (1 - ease(t, 2.51, 0.35)), () => text(c, '临时给朋友看', 78, 371, 45, accent, 485, 700, 'left'))
  }
  if (n === 26)
    oneCommand(c, t)
  if (n === 29) {
    heading(c, 'Cloudflare')
    panel(c, '账号配置   /   仅展示字段名', 193, 337)
    const p = 0.45 + 0.55 * ease(t, 1.78, 0.38)
    const q = 0.45 + 0.55 * ease(t, 3.2, 0.42)
    layer(c, 0, 0, 1, p, () => line(c, 350, 'CLOUDFLARE_ACCOUNT_ID', amber))
    layer(c, 0, 0, 1, q, () => line(c, 431, 'CLOUDFLARE_API_TOKEN', accent))
  }
  if (n === 30)
    config(c, t)
  if (n === 31 || n === 32) {
    heading(c, '项目目录')
    panel(c, 'Terminal   /   dinner', 189, 338)
    if (n === 31) {
      line(c, 358, '$')
      text(c, '网站和隧道均已停止', 1098, 357, 39, paper, 610, 650, 'right')
    }
    else {
      typed(c, 360, `$ ${shell}`, t, 0.18, 1.55)
      key(c, 1032, 357, 183, 'Enter', t, 1.83)
    }
  }
  if (n === 33 || n === 36) {
    const end = n === 36
    const shift = end ? 3.04 : 3.58
    const a = ease(t, shift - 0.23, 0.46)
    wipe(c, a, () => output(c, t, true, end), () => dns(c, t - shift, end))
  }
}
