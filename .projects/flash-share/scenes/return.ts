import { at, bg, crop, doc, fileTag, finish, focus, folder, go, ink, note, out, pointer, pop, reveal, sheet, track, txt, violet } from './kit.ts'
import { cmd } from './shell.ts'

export default finish((c, s) => {
  const n = Number(s.props.n)
  const t = s.time
  const a = s.actions
  if (n === 18)
    return cmd(c, s, n)
  if (n === 19 || (n === 20 && t < 0.26)) {
    const after = n === 20 || t >= 1.15
    const k = n === 20
      ? 1
      : go(t, 1.12, 0.51)
    bg(c)
    note(c, '实测网页  /  操作标注')
    txt(c, '接收端', 153, 280, 57, violet, 'left')
    txt(c, '刷新', 145, 462, 150, ink, 'left', 850)
    reveal(c, 1 - k, () => txt(c, '之前', 146, 631, 144, ink, 'left', 850), 0, -67)
    reveal(c, k, () => txt(c, '之后', 146, 631, 144, violet, 'left', 850), 0, 76)
    const im = s.images[after ? 23 : 21]
    at(c, 1252, 503, 1 + 0.025 * k, () => {
      sheet(c, -466, -393, 932, 786, 50, '#141720')
      crop(c, im, 27, 359, 226, 190, -450, -377, 900)
      if (after)
        focus(c, -390, -6, 780, 164, k)
      const click = n === 20
        ? go(t, 0, 0.26)
        : go(t, 0.68, 0.36)
      pointer(c, 303 + 130 * (1 - out(t, 0.03, 0.66)) - 101 * k, 101 + 163 * (1 - out(t, 0.03, 0.66)), click)
    })
  }
  else if (n === 20) {
    bg(c)
    const j = go(t, 2.2, 0.69)
    note(c, t < 2.42
      ? '网页录屏  /  操作标注'
      : '目录示意')
    const frame = Math.min(35, Math.floor((t - 0.26) * 17))
    at(c, 960 + 461 * j, 513 - 18 * j, 1 - 0.32 * j, () => {
      sheet(c, -592, -410, 1184, 820, 54, '#141720')
      crop(c, s.images.upload, frame % 6 * 500 + 35, Math.floor(frame / 6) * 360 + 34, 430, 303, -581, -409, 1162, 46)
    })
    const drag = go(t, 0.5, 1.02)
    reveal(c, out(t, 0.3, 0.25) * (1 - go(t, 1.32, 0.19)), () => fileTag(c, 1610 - 658 * drag, 771 - 269 * drag, '反馈.txt'))
    at(c, 400 - 794 * (1 - j), 569, 1.02, () => {
      folder(c, s, 0, 0, 1, 1 - go(t, 3.78, 0.52), -0.07)
      txt(c, '分享端', 0, 302, 52)
    })
    if (t > 2.75) {
      const k = go(t, 2.92, 1.13)
      const p = track(c, 1005, 462, 716, 438, k, violet, 105)
      at(c, 0, 0, 1, () => doc(c, p.x + 303 - 563 * k, p.y - 42, 0.74, '反馈.txt', -0.18 * k), 0, out(t, 2.76, 0.22) * (1 - go(t, 3.8, 0.35)))
      reveal(c, pop(t, 4), () => fileTag(c, 411, 574, '反馈.txt'), 0, -80)
      reveal(c, out(t, 4.04), () => txt(c, '已收到', 862, 588, 56, violet))
    }
  }
  else {
    bg(c)
    const limit = n === 21
    const k = limit
      ? go(t, a.p2 - 0.15, 0.74)
      : 1
    const big = limit
      ? go(t, a.p3 - 0.36, 0.78)
      : 0
    at(c, 0, -1030 * big, 1, () => {
      folder(c, s, 400, 525, 0.97, 0.78, -0.07)
      txt(c, '分享端', 400, 840, 57)
      sheet(c, 1233, 253, 515, 485, 54, '#e1dcfd')
      txt(c, '接收端', 1490, 840, 57)
      const forward = limit && k < 0.5
      const h = limit
        ? forward
          ? go(t, a.p1 - 0.24, 1.48)
          : go(t, a.p2 + 0.42, 1.51)
        : out(t, 0.35, 1.04)
      track(c, forward ? 763 : 1169, 525, forward ? 1169 : 763, 525, h, violet)
      if (limit) {
        const position = forward
          ? h
          : 1 - h
        const lift = Math.sin(position * Math.PI)
        const rotation = forward
          ? lift
          : -lift
        at(c, 400 + 1089 * position, 487 - 190 * lift, 0.85 + lift * 0.23, () => {
          doc(c, 0, 0, 1, forward ? '快速上手.pdf' : '反馈.txt', rotation * 0.21)
        }, 0, Math.abs(1 - k * 2))
      }
      else {
        doc(c, 1489, 493, 1.04, '反馈.txt', 0.11 * Math.sin(t * 2))
      }
      txt(c, limit
        ? forward ? '下载' : '回传'
        : '反过来？', 955, 623, 73, violet)
      if (!limit)
        reveal(c, out(t, a.p1), () => txt(c, '也要跑命令？', 960, 238, 83))
    })
    if (big > 0) {
      at(c, 962, 532 + 844 * (1 - big), 1, () => {
        txt(c, '网页上传', 0, -267, 67, violet)
        const m = pop(t, a.p4 - 0.2)
        at(c, 0, -18, 0.72 + 0.28 * m, () => txt(c, '1 GiB', 0, 0, 310, ink, 'center', 900, undefined, -11), 0, m)
        reveal(c, out(t, a.p4 + 0.15), () => txt(c, '默认单个文件上限', 0, 252, 65))
      })
    }
  }
})
