import type { C, Frame } from './kit.ts'
import { at, bg, crop, doc, fileTag, finish, folder, go, ink, lilac, line, mint, mono, note, out, path, pop, rect, reveal, sheet, track, txt, violet, white } from './kit.ts'
import { shell } from './shell.ts'

function phone(c: C, s: Frame) {
  const { time: t, actions: a } = s
  const key = go(t, a.p2 - 0.18, 0.58)
  const wifi = out(t, a.p3 - 0.31)
  const scan = go(t, a.p4 - 0.27, 0.87)
  const page = go(t, a.p5 - 0.55, 0.65)
  bg(c)
  note(c, '扫码示意  /  移动端预览')
  const x = 674 - 99 * page
  txt(c, page > 0.53
    ? '手机打开分享页'
    : '同一局域网', x, 186, 89)
  at(c, x, 539, 1 - 0.15 * page, () => {
    sheet(c, -528, -211, 1056, 462, 43, ink)
    txt(c, 'http://192.168.1.23:4526', 0, -130, 53, white, 'center', 700, mono)
    line(c, -525, -68, 525, -68, '#363557', 3)
    reveal(c, 1 - key, () => crop(c, s.images[14], 0, 0, 1420, 404, -496, -52, 992, 14))
    reveal(c, key, () => {
      const press = 1 - 0.125 * Math.sin(go(t, 4.92, 0.44) * Math.PI)
      at(c, -358, 90, press, () => {
        rect(c, -92, -97, 184, 213, 27, '#9680cb')
        rect(c, -92, -97, 184, 191, 27, white)
        txt(c, 'Q', 0, 0, 109, violet)
      })
      txt(c, '显示二维码', -15, 88, 54, white)
      for (const i of [-1, 1]) {
        for (const j of [-1, 1]) {
          const xx = 351 + i * 115
          const yy = 91 + j * 115
          line(c, xx, yy, xx - i * 58, yy, mint, 9)
          line(c, xx, yy, xx, yy - j * 58, mint, 9)
        }
      }
      txt(c, '已遮挡', 352, 88, 42, white)
      if (scan > 0 && scan < 1)
        line(c, 217, -10 + 213 * scan, 483, -10 + 213 * scan, mint, 6)
    })
  })
  reveal(c, 1 - page, () => txt(c, '示例地址', x, 871, 39, violet))
  const rise = out(t, 0.05, 0.75)
  at(c, 1496 - 290 * Math.sin(Math.PI * scan) - 129 * page, 524 + 200 * (1 - rise), 0.94 + 0.13 * page, () => {
    sheet(c, -196, -377, 392, 754, 68, ink)
    rect(c, -181, -359, 362, 720, 55, '#292343')
    reveal(c, 1 - page, () => {
      txt(c, '手机', 0, 123, 53, white)
      for (let i = 0; i < 3; i++) {
        c.beginPath()
        c.arc(0, 13, 67 + 57 * i, Math.PI * 1.25, Math.PI * 1.75)
        c.lineWidth = 26
        c.strokeStyle = t > 5.71 + i * 0.22
          ? mint
          : '#625a8b'
        c.stroke()
      }
      rect(c, -17, -4, 34, 34, 17, wifi > 0
        ? mint
        : '#625a8b')
      reveal(c, wifi, () => txt(c, '同一 Wi-Fi', 0, 222, 44, mint))
    })
    if (page > 0)
      at(c, 0, 0, 1, () => crop(c, s.images[28], 0, 0, 780, 1551, -181, -359, 362, 55), 0, page)
    rect(c, -67, -348, 134, 24, 13, '#090910')
  }, -0.14 * Math.sin(Math.PI * scan), rise)
}
function tunnel(c: C, s: Frame) {
  const { time: t, actions: a } = s
  const sending = s.props.n === 30
  const travel = sending
    ? go(t, a.p1 - 0.05, 2.68)
    : go(t, 0.72, 3.16)
  const k = sending
    ? travel
    : 1 - travel
  const zoom = sending
    ? go(t, a.p3 - 0.45, 0.7)
    : 0
  const small = sending
    ? go(t, a.p4 - 0.42, 0.6)
    : 0
  bg(c, true)
  reveal(c, 1 - Math.sin(zoom * Math.PI), () => note(c, '公网路径示意', true), 0, 0)
  at(c, 960, 516 - zoom * 1040, 1, () => {
    const y = -348
    txt(c, sending ? '返回文件' : '请求文件', 0, y - 22, 97, white)
    const shift = sending
      ? 1
      : -1
    rect(c, -501, -50, 1002, 151, 76, '#423772', '#9a83f0', 4)
    for (let i = 0; i < 11; i++) {
      const xx = shift * ((i * 83 + t * 129) % 913 - 457)
      at(c, xx, 29, 1, () => path(c, 'M-13 -25 L12 0 L-13 25', '', '#947ef1', 10), shift < 0
        ? Math.PI
        : 0)
    }
    rect(c, -315, -33, 630, 116, 54, '#271c50')
    txt(c, 'Cloudflare Tunnel', 0, 27, 59, lilac)
    folder(c, s, -691, 14, 0.69, 1 - k, -0.096)
    sheet(c, 501, -141, 395, 352, 35, '#181529')
    c.drawImage(s.images[0], 588, -89, 221, 221)
    txt(c, '浏览器', 698, 150, 42, white)
    txt(c, sending ? '分享端在线' : '本机服务', -684, 270, 49, white)
    txt(c, '接收端', 701, 270, 49, white)
    if (!sending)
      reveal(c, out(t, 3.63), () => fileTag(c, -685, 19, '补充说明.txt', 0.87))
    if (sending)
      reveal(c, 1 - go(t, a.p1 - 0.25, 0.4), () => fileTag(c, -685, 19, '补充说明.txt', 0.87))
    const yMove = Math.sin(k * Math.PI)
    if (sending)
      reveal(c, out(t, a.p1), () => doc(c, -688 + 1384 * k, 8 - 179 * yMove, 0.64, '补充说明.txt', 0.13 * yMove))
    else at(c, -688 + 1384 * k, 8 - 177 * yMove, 0.78, () => fileTag(c, 0, 0, '访问请求'), 0, 1 - go(t, 3.38, 0.46))
  }, 0, 1)
  if (zoom > 0) {
    at(c, 0, 1040 * (1 - zoom), 1, () => {
      const size = 1.6 - 0.75 * small
      at(c, 493, 498, size, () => doc(c, 0, 0, 1, small > 0.54
        ? '补充说明.txt'
        : '大文件.zip', -0.21 + 0.15 * small))
      const text = (first: string, second: string, color: string) => {
        txt(c, first, 939, 373, 77, white, 'left')
        txt(c, second, 923, 591, 153, color, 'left', 850)
      }
      reveal(c, 1 - Math.min(1, 2 * small), () => text('走隧道传大文件', '可能很慢', '#ffbe89'), 0, -120)
      reveal(c, Math.max(0, 2 * small - 1), () => text('适合临时分享', '小文件', mint), 0, 120)
    }, 0, 1)
  }
}
export default finish((c, s) => {
  const { time: t, actions: a } = s
  const n = Number(s.props.n)
  if (n === 22)
    return phone(c, s)
  if (n === 29 || n === 30)
    return tunnel(c, s)
  if (n === 23) {
    bg(c)
    const k = go(t, 0.17, 1.16)
    const x = 1186 + 346 * k
    rect(c, 132, 177, 1600 - 810 * k, 620, 152, '#d8d0fc', violet, 5)
    folder(c, s, 510, 524, 0.94, 1, -0.085)
    txt(c, '局域网', 511, 253, 55, violet)
    sheet(c, x - 172, 327, 344, 370, 50, ink)
    c.drawImage(s.images[0], x - 146, 367, 292, 292)
    reveal(c, pop(t, 1.17), () => txt(c, '?', 1123, 511, 218, violet))
    note(c, '连接示意')
  }
  else if (n === 24) {
    bg(c)
    const k = go(t, a.p1 - 0.55, 0.75)
    const local = go(t, a.p3 - 0.37, 0.68)
    at(c, 491, 498, 0.97, () => {
      folder(c, s, 0, 20, 1.05, 1 - local, -0.069)
      txt(c, '分享端', 0, 348, 62)
      const down = go(t, a.p2 - 0.1, 1.17)
      reveal(c, k * (1 - local), () => at(c, 0, -288 + 218 * down, 1, () => {
        rect(c, -93, -93, 186, 186, 94, ink)
        path(c, 'M0 -47 V38 M-38 6 L0 46 L38 6', '', mint, 16)
      }), 0, -111)
    })
    reveal(c, 1 - k, () => {
      txt(c, '临时分享', 947, 362, 77, violet, 'left')
      txt(c, '公网文件', 934, 557, 146, ink, 'left', 860)
    })
    reveal(c, k * (1 - local), () => {
      txt(c, '下载并安装', 911, 274, 65, violet, 'left')
      txt(c, 'cloudflared', 896, 463, 142, ink, 'left', 850, undefined, -4)
      txt(c, 'Cloudflare 官方文档', 906, 636, 55, ink, 'left')
      txt(c, 'Cloudflare Tunnel  /  Downloads', 908, 731, 48, violet, 'left')
    }, 94, 0)
    reveal(c, local, () => {
      txt(c, '只在局域网分享', 923, 366, 73, violet, 'left')
      txt(c, '无需安装', 913, 589, 146, ink, 'left', 860)
    }, 0, 96)
  }
  else if (n === 25 || n === 26 || n === 27 || n === 31) {
    const stop = n === 31
    bg(c)
    note(c, n === 27
      ? '地址示意  /  示例不可用'
      : '终端操作示意')
    const title = n === 25
      ? '检查安装'
      : n === 26
        ? '只分享一个文件'
        : stop ? '停止分享' : '临时公网地址'
    txt(c, title, 131, 179, 97, ink, 'left', 840)
    shell(c, '分享端   /   终端', () => {
      if (n === 25) {
        const text = 'cloudflared --version'
        const j = out(t, 0.25, 1.37)
        txt(c, `$ ${text.slice(0, Math.floor(text.length * j))}`, 280, 288, 84, mint, 'left', 700, mono)
      }
      else if (n === 26) {
        const change = go(t, 1.23, 0.73)
        txt(c, '$ npx flash-share', 198, 231 + 56 * change, 62, white, 'left', 700, mono)
        reveal(c, 1 - change, () => {
          txt(c, './分享', 885, 231, 62, mint, 'left', 700, mono)
          txt(c, '--no-tunnel --write', 275, 365, 54, lilac, 'left', 700, mono)
          line(c, 260, 362, 261 + 651 * out(t, 0.21, 0.79), 362, '#ff9f7e', 7)
        }, 0, 53)
        const file = './分享/补充说明.txt'
        txt(c, file.slice(0, Math.floor(out(t, 2.26, 1.4) * file.length)), 880, 287, 62, mint, 'left', 700, mono)
      }
      else if (n === 27) {
        const k = go(t, 0.45, 0.81)
        reveal(c, 1 - k, () => txt(c, 'Local', 236, 294, 70, lilac, 'left', 700, mono), 0, -69)
        reveal(c, k, () => {
          txt(c, 'Public', 216, 291, 70, lilac, 'left', 700, mono)
          const select = go(t, a.p2 - 0.52, 0.68)
          rect(c, 548, 234, 1082 * select, 115, 16, '#345256')
          txt(c, 'https://share.example.invalid', 565, 292, 60, mint, 'left', 700, mono)
          const u = go(t, 2.31, 0.97)
          line(c, 571, 348, 572 + 1040 * u, 348, mint, 5)
        })
      }
      else {
        txt(c, '>', 281, 297, 80, lilac)
        reveal(c, pop(t, a.p1 + 0.2), () => txt(c, 'q', 443, 282, 117, white))
        reveal(c, pop(t, 2.71), () => txt(c, '↵', 636, 279, 100, mint))
        const k = go(t, 3.27, 0.47)
        reveal(c, 1 - k, () => txt(c, '分享中', 1311, 294, 83, mint), 0, -69)
        reveal(c, k, () => txt(c, '服务已关闭', 1311, 294, 83, lilac))
      }
    })
    if (n === 25)
      reveal(c, out(t, a.p1 - 0.26), () => txt(c, '终端显示版本号即可', 960, 858, 45, violet))
    if (n === 27)
      reveal(c, out(t, a.p2 - 0.27), () => txt(c, '发送 Public 地址', 960, 858, 45, violet))
    if (stop)
      reveal(c, out(t, a.p2), () => txt(c, '原文件仍在本机', 960, 858, 45, violet))
  }
  else if (n === 28) {
    bg(c, true)
    const k = go(t, a.p2 - 0.24, 0.74)
    const x = 492
    function name(y: number, label: string, col: string) {
      txt(c, label, x, y, 99, col, 'center', 780, undefined, -2)
    }
    reveal(c, 1 - k, () => name(305, 'Flash Debug', white), 0, -128)
    reveal(c, out(t, 1.03), () => name(714 - 201 * k, 'Flash Share', mint))
    reveal(c, out(t, a.p1 - 0.1), () => {
      txt(c, 'Flash Nexus', 1440, 513, 112, lilac, 'center', 830, undefined, -4)
      const l = out(t, a.p1, 0.84)
      reveal(c, 1 - k, () => track(c, 837, 314, 1090, 451, l, lilac, 41))
      track(c, 817, 712 - 199 * k, 1090, 585 - 72 * k, l, mint, -41 * (1 - k))
    })
  }
})
