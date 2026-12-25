import { box, code, dot, gray, label, mast, mid, mint, mono, panel, path, pic, render, stroke, violet, white } from './art.ts'

function rings(x: number, y: number) {
  return [286, 343, 407, 476].map((r, i) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#37344f" stroke-width="2" stroke-dasharray="${i % 2
      ? '9 13'
      : '3 0'}"/>${
      dot(x + r * Math.cos(i * 2 + 0.8), y + r * Math.sin(i * 2 + 0.8), 8, i % 2
        ? mint
        : violet)}`).join('')
}
export function command(s: string, y: number, size = 74) {
  return box(166, y - 110, 1588, 180, '#201e33', 26, '#7767ab', 3) + mid(y, s, size, white, 960, mono)
}
export async function brand(i: number) {
  switch (i) {
    case 1:
      return render(i, rings(532, 503) + box(297, 268, 470, 470, violet, 0) + pic('avatar', 279, 250, 470), [
        [
          0,
          code(985, 399, 'Hello', 108, mint),
        ],
        [
          0.55,
          label(978, 574, 'imba久期', 148),
        ],
        [1.42, path('M985 660H1500', violet, 5) + dot(1527, 660, 9, mint)],
      ])
    case 6:
      return render(i, rings(490, 508) + pic('logo', 255, 275, 470), [
        [0, label(818, 407, '一个随时启动的', 70, white) + label(818, 507, '日志收集工具', 70, white), 2.5],
        [2.5, label(815, 468, 'Flash Debug', 132, white) + label(824, 588, '一个随时启动的日志收集工具', 54, violet)],
      ])
    case 7:
      return render(i, mast('启动面板', 'Flash Debug'), [
        [0, mid(349, 'Node.js ≥ 22.14', 60, mint, 960, mono) + command('npx flash-debug', 579), 4.98],
        [4.98, mid(402, 'Waiting for logs', 95, white, 960, mono) + mid(555, '等待应用上报日志', 51, violet)
        + path('M540 680H855L887 637L932 746L974 570L1014 700L1050 680H1380', mint, 7)],
      ])
    case 9:
      return render(i, mast('自定义域名与本机模式', 'Flash Debug'), [
        [0, mid(385, '自定义域名示例', 53, gray) + mid(571, 'imba97.dev', 124, violet, 960, mono), 2.55],
        [2.55, mid(359, '仅在本机启动', 56, mint) + box(201, 453, 1518, 184, panel, 26, stroke)
        + code(399, 568, 'npx flash-debug', 77)],
        [
          3.24,
          code(1078, 568, '--no-tunnel', 77, violet),
        ],
      ])
    case 26:
      return render(i, mast('让 AI 帮忙接入', 'Skill'), [
        [
          0,
          command('pnpx skills add flash-debug-js/skills', 61 + 285, 60),
        ],
        [
          3.1,
          label(207, 560, '给 AI 的需求', 40, mint),
        ],
        [
          5.9,
          label(207, 665, '帮我给商品列表接上 Flash Debug。', 63),
        ],
        [
          10.08,
          label(207, 776, '请求、响应，还有报错，我都想看到。', 63, violet),
        ],
      ])
    case 30:
      return render(i, pic('logo', 836, 110, 248) + mid(452, 'Flash Debug', 105), [
        [
          0.18,
          mid(576, 'github.com/flash-debug-js/flash-debug', 57, mint, 960, mono),
        ],
        [
          1.45,
          mid(700, 'npx flash-debug', 66, violet, 960, mono),
        ],
        [
          4.76,
          mid(821, '欢迎提 Issue', 45, white),
        ],
      ])
  }
}
