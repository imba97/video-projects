import { arrow, box, code, gray, label, mast, mid, mint, mono, panel, path, peach, pic, render, stroke, violet, white } from './art.ts'

function logCrop() {
  return `<defs><clipPath id="trim"><rect x="118" y="220" width="1684" height="430" rx="25"/></clipPath></defs>`
    + `<g clip-path="url(#trim)">${pic('logs', -380, -199, 2800, 1575)}</g>`
}
function moduleRow(y: number, title: string, rhs: string, c: string) {
  return label(287, y, title, 64, white) + arrow(933, y - 23, 182, c) + label(1226, y, rhs, 57, c)
}
function segment(x: number, y: number, title: string, info: string, color: string) {
  return box(x, y, 670, 194, panel, 24, stroke) + mid(y + 83, title, 53, color, x + 335, mono)
    + mid(y + 151, info, 39, white, x + 335)
}
export async function end(i: number) {
  switch (i) {
    case 20:
      return render(i, mast('把这几条发给后端', '商品列表示例') + logCrop(), [
        [
          0,
          box(927, 225, 787, 75, 'none', 10, violet, 4),
        ],

        [
          1.1,
          box(927, 470, 815, 168, 'none', 10, peach, 4),
        ],
        [
          2.65,
          mid(767, '没商品的时候，约定返回什么？', 64),
        ],
      ])
    case 23:
      return render(i, mast('日志从哪儿来？', '应用接入') + logCrop(), [
        [
          0,
          box(927, 556, 815, 82, 'none', 12, peach, 4),
        ],
        [
          0.49,
          mid(754, '把报错打包成一条日志', 60, violet),
        ],
      ])
    case 24:
      return render(i, mast('用 HTTP 上报日志', '请求体节选')
        + box(165, 215, 1590, 640, panel, 23, stroke) + code(251, 330, 'POST', 61, mint)
        + code(436, 330, '/api/v1/logs/batch', 61) + path('M245 390H1669', stroke, 3), [
        [0, code(255, 487, '{ "items": [{', 50, violet) + code(255, 779, '}] }', 50, violet)],
        [
          0.74,
          code(342, 556, '"level":   "error",', 48, gray),
        ],
        [
          1.4,
          code(342, 623, '"source":  "web",', 48, mint),
        ],
        [
          2.05,
          code(342, 690, '"message": "TypeError: … (reading \'map\')"', 48, peach),
        ],
        [
          3.31,
          box(215, 244, 931, 117, 'none', 18, mint, 4),
        ],
      ])
    case 25:
      return render(i, mast('选择接入方式', '应用与设备'), [
        [
          0,
          moduleRow(316, 'Flutter', 'SDK', violet),
        ],
        [
          3.91,
          moduleRow(450, 'Nitro', '插件', violet),
        ],
        [6.09, path('M273 529H1625', stroke, 3) + label(291, 603, '设备系统日志', 35, gray)],
        [
          8.27,
          moduleRow(702, 'Android', 'ADB', mint),
        ],
        [
          10.26,
          moduleRow(824, 'HarmonyOS', 'HDC', mint),
        ],
      ])
    case 28:
      return render(i, mast('手机如何连到面板？', 'Flash Debug') + mid(290, 'Flash Nexus', 90), [
        [2.17, path('M960 331V379H545V431', mint, 4) + segment(210, 431, 'Flash Tunnel', '把请求转到本机', mint)],
        [7.06, path('M960 379H1375V431', violet, 4) + segment(1040, 431, 'Flash DNS', '解析自定义域名', violet)],
        [11.88, path('M1375 626V681H1190V716', violet, 4) + mid(785, 'Cloudflare', 47, violet, 1190, mono)],
        [14.63, path('M1375 681H1555V716', violet, 4) + mid(785, '其他适配器', 42, white, 1555)],
      ])
  }
}
