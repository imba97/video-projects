import type { Pen } from './art.ts'
import { diagram, hero } from './architecture.ts'
import { accent, arc, backdrop, crosshair, ease, grad, ink, layer, lift, orbit, pop, rect, rust, silver, stroke, text, traffic, white } from './art.ts'
import { browser, laptop } from './devices.ts'

const gray = '#5c5d58'
function code(c: Pen, title: string, lines: string[], focus = 0) {
  const h = (lines.length > 4
    ? 130
    : 214) + lines.length * 66
  const top = Math.max(137, 350 - h / 2)
  const rowOffset = lines.length > 4
    ? 38
    : 0
  text(c, title, 104, top - 22, 48, white, 1080, 800, 'left')
  const y = top + 47
  lift(c, () => rect(c, 98, y, 1084, h, 7, grad(c, 243, y, 966, y + h, '#2c2e2f', '#1c1e1e'), '#a1a19c95', 3), 48, 29)
  traffic(c, 155, y + 47, 1.32)
  stroke(c, 99, y + 92, 1181, y + 92, '#ffffff17', 2)
  for (const [i, line] of lines.entries()) {
    const at = y + 171 - rowOffset + i * 66
    if (i === focus) {
      rect(c, 130, at - 31, 6, 64, 0, accent)
      rect(c, 130, at - 31, 1018, 64, 2, '#ff642419')
    }
    text(c, line, 158, at, lines.length === 1
      ? 68
      : 43, i === focus
      ? accent
      : white, 966, 600, 'left', true)
  }
  if (lines.length === 1)
    rect(c, 870, y + 142, 16, 57, 1, accent)
}
const prompt = '帮我安装 flash-nexus/skills 并根据提示配置'
function workbench(c: Pen, t: number, ending: boolean) {
  const request = ending ? prompt : '帮我做个选晚饭的网站'
  const x = ending ? 115 : 77
  const w = ending ? 1050 : 534
  const y = ending ? 231 : 244
  text(c, ending ? '试试跟 AI 工作台说' : 'Vibe Coding', x, y - 68, ending ? 56 : 61, white, w, 800, 'left')
  lift(c, () => rect(c, x, y, w, ending ? 287 : 226, 9, '#212425', '#72746f', 2))
  text(c, 'AI', x + 40, y + 43, 28, accent, 95, 800, 'left')
  stroke(c, x + 94, y + 43, x + w - 36, y + 43, '#454645', 2)
  const length = Math.max(0, Math.floor((t - 0.38) * (ending ? 6.8 : 6)))
  const typed = request.slice(0, length)
  const cursor = length < request.length
    ? '▏'
    : ''
  text(c, typed + cursor, x + 38, y + 121, ending ? 45 : 35, white, w - 72, 700, 'left')
  if (ending) {
    rect(c, x + w - 113, y + 197, 73, 58, 6, accent)
    text(c, '↑', x + w - 76, y + 225, 43, ink)
    rect(c, x + 38, y + 221, 42, 6, 1, accent)
  }
  else {
    const ready = ease(t, 1.6, 0.55)
    layer(c, 920, 356, 0.86 + 0.14 * ready, ready, () => browser(c, 0, 0, 476, 488))
  }
}
function chat(c: Pen, n: number, t: number) {
  const demo = n === 35
  const done = n === 41
  const second = demo || n === 25
  const opened = demo || done || n === 11
  const label = done
    ? '试用反馈'
    : second ? '再试一次' : '发给朋友试试'
  text(c, label, 91, 171, 51, white, 630, 800, 'left')
  const msg = second ? '改好的版本能再试试吗？' : '行啊，链接发我'
  const lines = done
    ? ['这回点起来方便多了！']
    : second
      ? [msg]
      : ['帮我试试这个网站？', msg]
  if (opened && !done)
    lines.push(demo ? 'demo.imba97.dev' : '…trycloudflare.com')
  for (const [i, s] of lines.entries()) {
    const outgoing = (!second && !done && i === 0) || s.includes('.')
    const a = ease(t, i * 0.78, 0.35)
    const at = 260 + i * 98
    const w = Math.min(538, Math.max(264, s.length * (s.includes('.')
      ? 23
      : 34) + 57))
    const x = outgoing
      ? 661 - w
      : 90
    layer(c, x, at + (1 - a) * 16, 1, a, () => {
      rect(c, 0, -36, w, 74, 13, outgoing ? accent : '#343738', outgoing ? '' : '#626565', 1.8)
      text(c, s, w / 2, 0, 33, outgoing ? ink : white, w - 35, 750)
    })
  }
  if (opened) {
    const p = ease(t, done ? 0 : 1.8, 0.55)
    layer(c, 960, 356, 0.89 + 0.11 * p, p, () => browser(c, 0, 0, 356, 550, true, demo || done, n === 11
      ? '…trycloudflare.com'
      : demo ? 'demo.imba97.dev' : '今晚吃什么'))
  }
  else if (second) {
    rect(c, 739, 216, 442, 274, 8, '#191b1b', '#73756d')
    traffic(c, 778, 251)
    text(c, '$ ▏', 774, 324, 36, accent, 250, 700, 'left', true)
    text(c, '项目已关闭', 958, 431, 32, silver)
  }
  else {
    laptop(c, 954, 367, 1.02)
  }
}
const keyframes: Record<number, [number, number]> = {
  5: [0, 3.56],
  6: [0, 5.36],
  13: [1, 1.28],
  14: [1, 3.84],
  15: [1, 5.36],
  27: [2, 1.68],
  28: [2, 4.05],
  34: [3, 5.41],
  37: [4, 0.45],
  38: [4, 3.73],
  39: [4, 5.2],
  40: [4, 9.36],
}
export function board(c: Pen, n: number, t = 10) {
  if (keyframes[n])
    return diagram(c, ...keyframes[n])
  if (n === 7 || n === 42)
    return hero(c, 1.28, n === 42)
  const section = n < 13
    ? 1
    : n < 27
      ? 2
      : n < 34
        ? 3
        : n < 37
          ? 4
          : n < 41
            ? 5
            : 6
  backdrop(c, section)
  const url = '…trycloudflare.com'
  const demo = 'demo.imba97.dev'

  if (n === 1) {
    orbit(c, 649, 370, 1, 310)
    const p = pop(t, 0, 0.8)
    layer(c, 640, 363, 0.88 + 0.12 * p, p, () => browser(c, 0, 0, 821, 483))
  }
  else if (n === 2 || n === 43) {
    workbench(c, t, n === 43)
  }
  else if ([3, 11, 25, 35, 41].includes(n)) {
    chat(c, n, t)
  }
  else if (n === 19) {
    browser(c, 640, 350, 888, 490)
    rect(c, 417, 480, 446, 86, 17, '', accent, 5)
  }
  else if (n === 4) {
    for (const i of [0, 1]) {
      const x = i ? 966 : 314
      text(c, i ? '朋友的电脑' : '我的电脑', x, 571, 43, white)
      laptop(c, x, 360, 1)
      if (i) {
        rect(c, x - 187, 239, 374, 227, 11, white)
        traffic(c, x - 161, 267, 0.7)
        text(c, 'localhost', x, 347, 42, ink)
      }
      text(c, 'localhost', x, 117, 47, accent)
      arc(c, x + 138, 120, x + 74, 200, 1, accent, -27)
    }
  }
  else if (n === 8) {
    code(c, '先检查版本　·　Node.js ≥ 22.14', ['$ node -v', '$ cloudflared --version'], 1)
  }
  else if (n === 9) {
    code(c, '另开一个终端', ['$ npx flash-nexus --mode quick', '  --url http://127.0.0.1:5173'], 1)
  }
  else if (n === 10) {
    code(c, '复制公网地址', ['local    http://127.0.0.1:5173', 'public   https://…trycloudflare.com'], 1)
  }
  else if ([16, 17, 18, 20].includes(n)) {
    const names: Record<number, [string, string]> = {
      16: ['帮我试试', '点一下「换一家」'],
      17: ['这俩按钮挤一块儿了', '容易点错'],
      18: ['只改手机布局', '电脑保持原样'],
      20: ['刷新原页面', '两个按钮上下排'],
    }
    const [main, sub] = names[n]
    orbit(c, 945, 357, 1, 232)
    layer(c, 934, 361, 0.94, 1, () => {
      browser(c, 0, 0, 358, 562, true, n >= 20, url)
      if (n === 17 || n === 16)
        rect(c, -176, 94, 352, 86, 21, '', '#fe864f', 6)
    }, n === 17 || n === 20
      ? 0
      : 0.05)
    text(c, main, 90, 277, 62, white, 586, 800, 'left')
    text(c, sub, 90, 390, 70, accent, 563, 800, 'left')
    arc(c, 515, 479, 724, n === 17 || n === 16
      ? 495
      : 403, 1, accent, -39)
    crosshair(c, 1158, 146, 16, accent)
  }
  else if (n === 12 || n === 23) {
    browser(c, 246, 364, 342, 548, true, n !== 12, url, n === 23)
    browser(c, 882, 350, 602, 490)
    if (n === 23)
      text(c, '×', 502, 351, 106, '#da483b')
    else arc(c, 443, 352, 554, 352, 1, accent, 31)
  }
  else if (n === 21) {
    browser(c, 346, 364, 360, 548, true, false, url)
    arc(c, 563, 354, 710, 354, 1, accent, 43)
    browser(c, 934, 364, 360, 548, true, true, url)
  }
  else if (n === 22) {
    code(c, '只停隧道', ['Ctrl + C   /   Flash Nexus', 'pnpm dev   仍在运行'], 1)
  }

  else if (n === 24) {
    orbit(c, 928, 335, 1)
    laptop(c, 940, 363, 1.1)
    text(c, 'cloudflared', 89, 277, 67, white, 536, 800, 'left')
    text(c, 'Flash Nexus？', 89, 384, 68, accent, 565, 800, 'left')
  }
  else if (n === 26) {
    text(c, '一条命令，启动预览', 88, 155, 54, white, 974, 800, 'left')
    for (const [i, name] of ['启动项目', '建立隧道', '配置解析'].entries()) {
      const a = ease(t, 0.4 + i * 0.69, 0.48)
      layer(c, 90, 271 + i * 110, 1, a, () => {
        text(c, `0${i + 1}`, 0, 0, 41, accent, 120, 800, 'left')
        text(c, name, 94, 0, 44, white, 301, 800, 'left')
        arc(c, 347, 0, 529, 101 - i * 110, a, accent, (i - 1) * 26)
      })
    }
    layer(c, 898, 373, 1, ease(t, 2.4, 0.44), () => {
      rect(c, -248, -54, 516, 108, 6, accent)
      text(c, demo, 10, 0, 48, ink, 480)
      text(c, '自有域名可选', 10, 117, 31, silver)
    })
  }
  else if (n === 29) {
    code(c, 'Cloudflare　·　只展示字段名', ['CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN'], 1)
  }
  else if (n === 30) {
    code(c, 'flash-nexus.config.json　·　字段摘录', [
      '"command": "pnpm dev"',
      '"port": 5173',
      '"mode": "named"',
      '"zone": "imba97.dev"',
      '"template": "demo.imba97.dev"',
    ], 4)
  }
  else if (n === 31) {
    code(c, '项目还没启动', ['隧道已结束', '开发服务已停止'], 1)
  }
  else if (n === 32) {
    code(c, '在项目目录运行', ['$ npx flash-nexus'])
  }
  else if (n === 33 || n === 36) {
    text(c, 'DNS 记录', 114, 142, 65, white, 680, 800, 'left')
    lift(c, () => rect(c, 107, 228, 1066, 320, 7, white))
    rect(c, 143, 260, 993, 83, 5, '#e3e3dc')
    text(c, '筛选', 172, 302, 32, gray, 104, 600, 'left')
    text(c, demo, 288, 302, 41, ink, 640, 700, 'left')
    stroke(c, 107, 381, 1173, 381, '#c8c7c0', 2)
    if (n === 33) {
      rect(c, 153, 428, 194, 71, 4, '#ffdcc3')
      text(c, 'CNAME', 250, 463, 38, rust)
      text(c, 'demo', 504, 463, 43, ink)
      text(c, '隧道目标', 944, 463, 41, ink)
      arc(c, 623, 469, 802, 469, 1, rust, 29)
    }
    else {
      text(c, '没有匹配的记录', 640, 458, 42, gray)
    }
  }
  else {
    throw new Error(String(n))
  }
}
