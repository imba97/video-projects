import type { Layer } from './art.ts'
import { arrow, box, code, dark, dot, gray, group, label, mast, mid, mint, panel, path, peach, render, stroke, violet, white } from './art.ts'

function phone(x: number, y: number, blank = false) {
  return group(x, y, 1, box(0, 0, 366, 646, '#262539', 57, '#65617f', 4)
    + box(15, 15, 336, 616, '#f4f2ff', 44) + box(120, 29, 126, 23, dark, 19)
    + mid(119, '商品列表', 37, dark, 183)
    + path('M34 149H332', '#dedeee', 3)
    + (blank
      ? ''
      : box(42, 273, 282, 91, '#7152da', 22) + mid(333, '查看商品', 40, white, 183))
    + box(104, 601, 158, 9, dark, 5))
}
function click(x: number, y: number) {
  return group(x, y, 1, dot(0, 0, 37, '#cebfff') + dot(0, 0, 19, '#6749ba')
    + path('M-4 -3 L6 79 L26 56 L47 88 L67 76 L45 43 L76 38 Z', dark, 4, white))
}
function logRow(y: number, type: string, message: string, color: string) {
  return box(800, y, 890, 115, panel, 18, stroke) + box(800, y + 20, 7, 75, color, 2)
    + code(850, y + 73, type, 38, color) + label(1070, y + 73, message, 42)
}
function success(y: number) {
  return box(531, y, 858, 165, '#122b28', 32, '#296456', 3)
    + dot(695, y + 82, 43, mint) + path(`M674 ${y + 81}l15 15 29 -32`, '#12342d', 10)
    + mid(y + 112, '请求成功', 78, mint, 1025)
}
function route(again = false) {
  const monitor = box(1270, 298, 534, 350, panel, 24, '#666180', 5) + box(1290, 318, 494, 308, dark, 12)
    + box(1513, 650, 48, 57, '#666180', 3) + box(1420, 702, 234, 10, '#666180', 4)
    + code(1330, 390, 'Inspector', 46, violet)
    + mid(818, '我的电脑', 40, white, 1537)
  const mobile = group(158, 265, 0.695, phone(0, 0)) + mid(818, '手机测试包', 40, white, 286)
  const tunnel = box(568, 429, 548, 133, '#292442', 24, violet) + mid(513, '临时公网地址', 51, violet, 842)
  return render(again ? 27 : 8, mast(again ? '手机怎么连到电脑？' : '远程排查', '连接示意'), [
    [
      0,
      again ? monitor : tunnel,
    ],
    [
      again ? 1.9 : 3.2,
      mobile,
    ],
    [
      again ? 3.4 : 6.6,
      again ? tunnel : monitor,
    ],
    [
      again ? 3.6 : 7.6,
      arrow(450, 492, 89) + arrow(1145, 492, 94),
    ],
    [
      again ? 4.1 : 11.0,
      click(328, 506),
    ],
    [
      again ? 4.6 : 12.7,
      code(1330, 511, 'GET /api/products', 40, mint) + path('M1330 556H1708', stroke, 5),
    ],
  ])
}
export async function story(i: number) {
  switch (i) {
    case 2:
      return render(i, mast('埋点日志上报', '模拟案例') + phone(253, 215), [
        [
          1.9,
          label(803, 299, '上报记录', 52, gray),
        ],
        [
          4.1,
          click(497, 551),
          6.8,
        ],
        [
          4.35,
          logRow(349, 'CLICK', '点击查看商品', violet),
        ],
        [
          6.92,
          logRow(491, 'GET', '/api/products', mint),
        ],
        [
          9.29,
          logRow(633, 'DATA', '响应内容也要报吗？', peach),
        ],
      ])
    case 3:{
      const layers: Layer[] = []
      for (let n = 0; n < 7; n++) {
        const y = 237 + n * 88
        layers.push([n * 0.47, code(250, y + 47, `10:16:2${n}`, 40, gray)
        + code(541, y + 47, 'GET /api/products', 43, white)
        + box(1050, y, 592, 64, '#2e2946', 12)
        + [0, 1, 2, 3, 4, 5, 6, 7].map(j => box(1070 + j * 71, y + 20, 53, 24, (j + n) % 3
          ? violet
          : '#605c87', 5)).join(''), 4.42 + n * 0.17])
      }
      layers.push([
        5.72,
        mid(365, '日志里只剩下', 56, gray),
      ], [
        7.52,
        success(462),
      ])
      return render(i, mast('每次请求都存返回值？', '日志留存'), layers)
    }
    case 4:
      return render(i, mast('日志里看到了什么？', '前端日志') + success(307), [
        [
          1.33,
          mid(666, '返回值呢？', 92, white),
        ],
      ])
    case 5:
      return render(i, mast('哪些要一直存，哪些用时再看？', '日志留存'), [
        [0, box(155, 282, 731, 478, panel, 28, stroke) + label(222, 388, '长期留存', 54, mint)],
        [
          1.42,
          label(222, 521, '下单、支付', 68),
        ],
        [
          4.85,
          label(222, 665, 'SLS  /  观测云', 49, gray),
        ],
        [8.7, box(1022, 282, 731, 478, panel, 28, stroke) + label(1089, 388, '临时排查', 54, violet)
        + label(1089, 521, '接口返回值', 68)],
        [10.91, box(1090, 612, 143, 74, stroke, 37) + dot(1128, 649, 27, gray) + label(1271, 667, '等待开启', 44, gray), 13.75],
        [13.75, box(1090, 612, 143, 74, violet, 37) + dot(1196, 649, 27, white) + label(1271, 667, '开始收集', 44, violet)],
      ])
    case 8: return route()
    case 10:
      return render(i, mast('一片空白的商品列表', '模拟案例'), [
        [
          0,
          phone(270, 210),
          3.8,
        ],
        [
          2.12,
          click(528, 551),
          3.8,
        ],
        [
          3.8,
          phone(270, 210, true),
        ],
        [
          4.23,
          label(819, 391, '商品去哪了？', 75),
        ],
        [
          6.2,
          label(822, 527, '前端日志', 44, gray),
        ],
        [
          8.66,
          group(435, 565, 0.72, success(0)),
        ],
      ])
    case 27: return route(true)
    case 29:
      return render(i, mast('再点一次，看看返回值', '模拟案例'), [
        [
          0,
          success(307),
          4.7,
        ],
        [
          1.69,
          mid(666, '返回值呢？', 92, white),
          4.7,
        ],
        [4.7, phone(255, 214) + logRow(300, 'GET', '/api/products', violet)],
        [
          6.64,
          click(512, 562),
        ],
        [
          7.49,
          logRow(452, 'INFO', '请求成功', mint),
        ],
        [
          8.29,
          logRow(604, 'DATA', '"items": null', peach),
        ],
      ])
  }
}
