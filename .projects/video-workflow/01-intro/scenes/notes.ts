import type { C, Draw, Frame } from './kit.ts'
import { bar, bg, blue, box, card, chip, cursor, fire, focus, go, gray, head, ink, label, mid, mint, mix, mono, pic, show, sky, step, white, wrap } from './kit.ts'

function memo(c: C, s: Frame) {
  const t = s.time
  bg(c, t)
  head(c, '02', '把要求记下来', 'video-projects    /    AGENTS.md')
  const slide = go(t, 1.82, 0.97)
  const question = go(t, 6.91, 0.82)
  const remember = go(t, 13.36, 0.81)
  const doc = go(t, 19.04, 0.89)
  const x = mix(960, 535, slide * (1 - remember))
  const w = 1182 - slide * 338
  wrap(c, () => {
    card(c, x - w / 2, 481 - w * 0.28125, w, w * 0.5625, ink)
    pic(c, s.images.code, x - w / 2, 481 - w * 0.28125, w, w * 0.5625, 19)
    const p = go(t, 17.8, 0.61)
    focus(c, x - w * 0.33, 481 + w * mix(-0.026, 0.011, p), w * mix(0.33, 0.23, p), w * 0.04, 1, p > 0.5
      ? fire
      : mint)
  }, 0, -36 * remember, 1, 1 - doc)
  if (!question) {
    show(c, slide, () => {
      mid(c, '下一期', 1412, 282, 52, ink)
      for (const [i, n] of ['稿子怎么写？', '画面怎么做？'].entries()) {
        show(c, go(t, 3.04 + i * 0.73) * (1 - question), () => {
          card(c, 1103, 371 + i * 161, 618, 122)
          mid(c, n, 1412, 436 + i * 161, 53, blue)
        })
      }
    })
  }
  show(c, question * (1 - remember), () => {
    card(c, 1021, 336, 800, 336)
    label(c, 'Codex', 1088, 406, 42, blue)
    label(c, '讲到哪儿，', 1088, 507, 58, ink)
    label(c, '就把哪儿标出来。', 1088, 592, 58, ink)
    show(c, go(t, 10.72), () => chip(c, '下次也用', 1411, 762, 292, ink, white, 80))
  })
  show(c, remember * (1 - doc), () => {
    chip(c, t > 15.66
      ? '讲到哪儿，就把哪儿标出来。'
      : '记一下', 960, 811, t > 15.66
      ? 898
      : 335, blue, white, 105)
  })
  show(c, doc, () => {
    card(c, 217, 227, 1486, 569)
    bar(c, 217, 227, 1486, 'AGENTS.md')
    label(c, '技术分享与软件演示', 304, 408, 59, ink)
    box(c, 284, 487, 1115 * go(t, 19.97, 0.89), 86, sky, 14)
    label(c, '放大当前操作，标注跟随光标或目标字段，', 305, 532, 54, blue)
    label(c, '给命令和链接留出阅读时间。', 305, 657, 48, gray)
    cursor(c, 433 + 856 * go(t, 19.77, 1.28), 577)
  })
}
function directory(c: C, s: Frame) {
  const t = s.time
  const u = go(t, 3.65, 0.73)
  const p = go(t, 6.92, 0.65)
  bg(c, t)
  head(c, '02', p > 0.5
    ? '项目总索引'
    : '把做法整理成技能', p > 0.5
    ? 'video-projects    /    AGENTS.md'
    : '.agents / skills / scene-rendering')
  wrap(c, () => {
    const x = mix(960, 559, u)
    const w = mix(1240, 863, u)
    pic(c, s.images.code, x - w / 2, 529 - w * 0.28125, w, w * 0.5625, 18)
    const a = go(t, 1.67, 0.79)
    const left = x - w * 0.33
    const y = 529 + w * mix(-0.026, 0.011, a)
    const end = left + w * mix(0.33, 0.23, a)
    focus(c, left, y, end - left, w * 0.04, 1, a > 0.5
      ? fire
      : mint)
    cursor(c, end + 6, y + 33, 0, 0.8)
    show(c, u, () => {
      card(c, 1054, 259, 736, 476)
      bar(c, 1054, 259, 736, 'SKILL.md')
      label(c, '分镜画面制作', 1120, 428, 54, ink)
      label(c, '保留光标、点击和选中结果，', 1120, 552, 44, gray)
      label(c, '键帽提示与实际按键同步', 1120, 628, 44, blue)
    })
  }, 0, 0, 1, 1 - p)
  if (!p)
    return
  const pick = go(t, 12.76, 0.83)
  const open = go(t, 15.06, 0.65)
  show(c, p, () => {
    const x = mix(411, 96, open)
    card(c, x, 218, 1036, 525)
    bar(c, x, 218, 1036, 'AGENTS.md')
    for (const [i, name] of ['Flash Debug', 'Hobo', '视频工作流迭代'].entries()) {
      const y = 394 + 123 * i
      const path = ['flash-debug', 'hobo', 'video-workflow'][i]
      show(c, go(t, 7.36 + 0.45 * i), () => {
        if (i === 1)
          box(c, x + 30, y - 49, 969 * pick, 99, sky, 16)
        label(c, name, x + 62, y, 44, ink)
        label(c, `projects/${path}`, x + 402, y, 41, blue, 'left', 573, mono)
      })
    }
    cursor(c, x + 723, 410 + 112 * pick, step(t, 14.66, 0.51))
    show(c, go(t, 11.3), () => chip(c, '改一下 Hobo 这期', x + 515, 844, 594, ink, white, 88))
    show(c, open, () => {
      card(c, 1186, 218, 638, 525, ink)
      for (const [i, n] of [
        '.projects/hobo/',
        '文稿.md     分镜.md',
        'projects/hobo/',
        '图片     AGENTS.md',
      ].entries()) {
        show(c, go(t, 15.25 + i * 0.43), () => {
          label(c, n, 1237 + (i % 2) * 48, 309 + i * 113, i % 2
            ? 45
            : 39, i % 2
            ? white
            : mint, 'left', 514, mono)
        })
      }
    })
  })
}
const draw: Draw = (c, s) => s.props.id === '12'
  ? memo(c, s)
  : directory(c, s)
export default draw
