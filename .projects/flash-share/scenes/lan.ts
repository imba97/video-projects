import type { C, Frame } from './kit.ts'
import { at, bg, crop, doc, files, fileTag, finish, focus, folder, go, ink, lilac, mint, mono, note, out, pointer, pop, rect, reveal, sheet, track, txt, violet, white } from './kit.ts'
import { cmd } from './shell.ts'

function list(c: C, s: Frame, t: number, refresh: boolean) {
  const added = refresh && t > 1.36
  const changed = refresh && t >= 4.09
  const item = refresh
    ? 4
    : Math.min(3, Math.floor(Math.max(0, t - 2.02) / 0.86))
  const k = refresh
    ? 1
    : out(t, 1.76, 0.64)
  bg(c)
  note(c, '目录示意  /  实测网页')
  const x = 1300
  at(c, 0, 0, 1, () => {
    txt(c, '分享端', 148, 148, 70, ink, 'left')
    sheet(c, 122, 256, 682, 608, 49)
    files.slice(0, added ? 5 : 4).forEach((name, i) => {
      const y = 337 + 106 * i
      reveal(c, out(t, i === 4
        ? 1.36
        : refresh
          ? -0.5
          : i * 0.092), () => {
        if (i === item)
          rect(c, 145, y - 44, 628, 90, 18, '#efeaff')
        if (i === 0)
          folder(c, s, 224, y, 0.154, 0.07)
        else doc(c, 225, y, 0.227, name)
        txt(c, name, 306, y, 47, i === item
          ? violet
          : ink, 'left', 650)
      }, -30, 0)
    })
  }, 0, refresh
    ? 1
    : out(t, 0, 0.32))
  reveal(c, k, () => {
    txt(c, '浏览器', 1030, 148, 70, ink, 'left')
    sheet(c, 993, 256, 716, 608, 49, '#131620')
    const im = s.images[refresh
      ? changed ? 21 : 20
      : 14]
    for (let i = 0; i < (changed ? 5 : 4); i++) {
      const y = 280 + 113 * i
      crop(c, im, 297 + i * 224, 172, 216, 66, x - 163, y, 343, 16)
      if (i === item) {
        focus(c, x - 177, y - 3, 373, 111, 1)
        track(c, 817, 337 + i * 106, 1080, y + 50, 1, violet, 24)
      }
    }
    if (refresh && t > 2.1 && !changed) {
      const u = out(t, 2.1, 0.46)
      reveal(c, u, () => {
        crop(c, im, 40, 448, 201, 46, 1288, 125, 462, 19)
        pointer(c, 1690 - 73 * go(t, 2.81, 0.86), 381 - 177 * go(t, 2.81, 0.86), go(t, 3.72, 0.34))
      })
    }
  }, 280, 0)
}
function preview(c: C, s: Frame) {
  const { time: t, actions: a } = s
  bg(c, true)
  if (t >= a.p1 && t < a.p2) {
    const phase = t - a.p1
    note(c, '媒体类型示意', true)
    for (let i = 0; i < 56; i++) {
      const h = (0.15 + 0.85 * Math.abs(Math.sin(i * 0.38 + t * 4))) * 250 * Math.sin(i / 56 * Math.PI) + 10
      const k = out(phase, i * 0.009, 0.38)
      rect(c, 264 + i * 25, 474 - k * h / 2, 14, h * k, 7, i < 28
        ? lilac
        : mint)
    }
    reveal(c, out(phase), () => txt(c, '音频', 601, 762, 86, white))
    reveal(c, out(phase, 0.36), () => txt(c, '视频', 1303, 762, 86, white))
    return
  }
  const [id, x, y, w, h, offset] = t < a.p1
    ? [15, 232, 143, 740, 504, 0]
    : t < a.p2 + 0.93
      ? [19, 464, 175, 657, 403, a.p2]
      : t < a.p3
        ? [16, 241, 112, 620, 372, a.p2 + 0.93]
        : [17, 183, 22, 509, 262, a.p3]
  const labels: Record<number, string> = {
    15: '图片',
    16: 'Markdown',
    17: '代码',
    19: 'PDF',
  }
  const k = out(t, offset, 0.41)
  note(c, '实测网页', true)
  reveal(c, k, () => txt(c, labels[id], 117, 470, id === 16
    ? 88
    : 146, white, 'left', 850), 0, 69)
  reveal(c, k, () => txt(c, '直接预览', 126, 631, 56, lilac, 'left'))
  at(c, 1273 + 130 * (1 - k), 517, 1 + 0.04 * k, () => {
    const wide = 1068
    const high = wide * h / w
    sheet(c, -wide / 2 - 10, -high / 2 - 10, wide + 20, high + 20, 39, '#514773')
    crop(c, s.images[id], x, y, w, h, -wide / 2, -high / 2, wide, 31)
  }, 0.05 * (1 - k), 0.4 + 0.6 * k)
}
function network(c: C, s: Frame, single: boolean) {
  const t = s.time
  const k = go(t, 1.56, 2.11)
  bg(c)
  note(c, '传输示意')
  folder(c, s, 416, 583, 0.93, single
    ? 1 - k
    : out(t), -0.08)
  sheet(c, 1221, 337, 560, 469, 45, '#16152a')
  for (let i = 0; i < 3; i++)rect(c, 1264 + i * 32, 378, 16, 16, 8, ['#ff7978', '#ffcc7f', mint][i])
  txt(c, '浏览器', 1501, 538, 67, white)
  const title = single && t >= s.actions.p3
    ? '局域网传大文件'
    : '同一局域网'
  reveal(c, single
    ? 1
    : out(t), () => txt(c, title, 960, 167, 95))
  const p = track(c, 789, 512, 1166, 513, single
    ? k
    : out(t, 0.1, 1.27), violet, 97)
  if (single) {
    fileTag(c, 411, 623, '快速上手.pdf', 0.91)
    if (k > 0)
      doc(c, p.x - 351 + k * 676, 645 - 214 * Math.sin(k * Math.PI), 0.74 * (1 - go(t, 3.3, 0.48)), '快速上手.pdf', 0.1 * Math.sin(t * 3))
    reveal(c, pop(t, 3.49), () => fileTag(c, 1500, 678, '快速上手.pdf', 0.9))
    reveal(c, out(t, 4.41), () => txt(c, '直接传输', 985, 623, 59, violet))
  }
}
export default finish((c, s) => {
  const { time: t, actions: a } = s
  const n = Number(s.props.n)
  if (n === 5 || n === 13)
    return network(c, s, n === 13)
  if (n === 6 || n === 7)
    return cmd(c, s, n)
  if (n === 9 || n === 14)
    return list(c, s, t, n === 14)
  if (n === 10)
    return preview(c, s)
  if (n === 3) {
    bg(c)
    note(c, '命令节选')
    const k = go(t, a.p2 - 0.33, 0.62)
    const single = k < 0.5
    at(c, 522 - 800 * k, 440, 1.45, () => doc(c, 0, 0, 1, '快捷键.png', -0.125), 0, 1 - k)
    at(c, 476 + 596 * (1 - k), 421, 0.99, () => folder(c, s, 0, 0, 1, pop(t, 3.23), -0.059), 0, k)
    reveal(c, out(t, 0.67), () => {
      txt(c, single ? '一个文件' : '整个文件夹', 898, 431, 123, ink, 'left', 850)
    }, 170, 0)
    sheet(c, 193, 732, 1534, 151, 42, ink)
    txt(c, '$ npx flash-share', 297, 805, 60, white, 'left', 700, mono)
    txt(c, single ? './分享/快捷键.png' : './分享', 994, 805, 60, mint, 'left', 700, mono)
  }
  else if (n === 4 || n === 12) {
    bg(c, true)
    const back = n === 4 && t >= a.p2
    note(c, '实测网页  /  操作标注', true)
    if (back) {
      reveal(c, out(t, a.p2), () => txt(c, '也能回传', 92, 484, 126, white, 'left', 850), -62, 0)
      const z = out(t, a.p2, 0.59)
      at(c, 1299, 500, 0.86 + 0.14 * z, () => {
        crop(c, s.images[26], 510, 258, 420, 295, -495, -348, 990)
        focus(c, -157, 243, 312, 85, go(t, 4.14))
      }, 0.11 * (1 - z), z)
    }
    else {
      const k = go(t, n === 4
        ? 1.65
        : 0.58, 0.85)
      const w = 1040 - 650 * k
      const x = 200 + (1108 - 195 - 200) * k
      const y = n === 4
        ? '预览'
        : '下载单个文件'
      txt(c, k < 0.52
        ? y
        : 'Download', 137, 138, 78, white, 'left', 800)
      crop(c, s.images[n === 4
        ? 15
        : 19], x, 23, w, w * 0.396, 131, 254, 1658, 34)
      focus(c, 884, 303, 477, 190, k)
      if (n === 12)
        reveal(c, k, () => pointer(c, 1478 - 189 * go(t, 1.43, 0.61), 595 - 153 * go(t, 1.43, 0.61), go(t, 2.45)))
    }
  }
  else if (n === 8) {
    const k = go(t, a.p1, 0.72)
    const page = go(t, 3.45, 0.74)
    bg(c)
    note(c, '示例地址  /  实测网页')
    txt(c, k < 0.5
      ? '分享端  /  Local'
      : '接收端  /  浏览器', 960, 229 - 67 * page, 68)
    const y = 521 - 203 * page
    sheet(c, 242 + 62 * Math.sin(k * 3.14), y - 98, 1436, 196, 62, k < 0.5
      ? ink
      : white)
    txt(c, 'http://192.168.1.23:4526', 960 + 62 * Math.sin(k * 3.14), y, 78, k < 0.5
      ? mint
      : violet, 'center', 700, mono)
    reveal(c, page, () => crop(c, s.images[14], 273, 86, 938, 201, 239, 489, 1442, 32), 0, 164)
  }
  else if (n === 11) {
    bg(c)
    note(c, '网页录屏  /  操作标注')
    const k = go(t, 1.08, 0.38)
    const index = Math.min(19, Math.max(6, Math.floor((t - 1.55) * 8) + 6))
    txt(c, '搜索文件名', 169, 164, 84, ink, 'left', 800)
    at(c, 694, 168, 1 - 0.1 * Math.sin(k * Math.PI), () => {
      rect(c, -62, -61, 124, 135, 20, '#9383ce')
      rect(c, -62, -61, 124, 121, 20, white, '#d2cde7')
      txt(c, '/', 0, 0, 76, violet)
    })
    const z = out(t, 0, 0.56)
    at(c, 960, 563, 0.91 + 0.09 * z, () => {
      sheet(c, -795, -291, 1590, 582, 33, ink)
      crop(c, s.images.search, index % 6 * 790, Math.floor(index / 6) * 286, 790, 286, -790, -286, 1580, 26)
      focus(c, -550, -239, 633, 96, k * (1 - go(t, 2.24)))
      focus(c, -208, 48, 460, 152, go(t, 2.54))
    })
    reveal(c, out(t, a.p2), () => txt(c, '资料 / 快速上手.pdf', 993, 809, 40, mint))
  }
  else if (n === 15) {
    bg(c)
    note(c, '实测网页  /  下载结果示意')
    const k = go(t, a.p2 - 0.47, 0.6)
    sheet(c, 164, 153, 934, 720, 48, '#141720')
    crop(c, s.images[22], 23, 353, 234, 182, 181, 164, 900)
    focus(c, 263, 354, 736, 163, go(t, 1.44))
    reveal(c, out(t, 1.62) * (1 - k), () => pointer(c, 1029 - 204 * go(t, 1.84, 0.8), 652 - 196 * go(t, 1.84, 0.8), go(t, 3.09)))
    reveal(c, 1 - k, () => txt(c, '整个目录', 1470, 509, 100))
    at(c, 1454, 501, 1.46 * pop(t, a.p2 - 0.37), () => doc(c, 0, 0, 1, '分享.zip', -0.115))
  }
  else if (n === 16) {
    bg(c, true)
    note(c, '压缩原理示意', true)
    txt(c, '分享端', 403, 175, 68, white)
    txt(c, ' ZIP 内容', 1498, 175, 68, white)
    folder(c, s, 402, 555, 0.95, out(t, 2.96), -0.05)
    const items = [
      '资料 / 快速上手.pdf',
      ...files.slice(1, 5),
    ]
    const k = out(t, a.p1 - 0.16)
    reveal(c, k, () => sheet(c, 1147, 268, 671, 579, 40, white))
    for (let i = 0; i < 5; i++) {
      const u = go(t, 4.04 + i * 0.54, 0.83)
      if (u <= 0)
        continue
      const y = 347 + i * 103
      at(c, 565 + 663 * u, 477 + (y - 477) * u - 151 * Math.sin(Math.PI * u), 0.56 - 0.35 * u, () => doc(c, 0, 0, 1, i === 0
        ? '快速上手.pdf'
        : items[i]), -0.25 * (1 - u))
      reveal(c, out(t, 4.66 + i * 0.54, 0.22), () => txt(c, items[i], 1294, y, 42, ink, 'left'), 50, 0)
    }
    reveal(c, out(t, 2.44) * (1 - go(t, 4.12)), () => txt(c, '点击后打包', 925, 616, 53, mint))
  }
})
