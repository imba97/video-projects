import type { Layer } from './art.ts'
import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { encoding } from '../../tools/render/video.ts'
import { box, mast, mid, mint, panel, peach, render, root, stroke, violet, work } from './art.ts'
import { timing } from './timing.ts'

// 坐标以 800 × 450 预览图为准，源录屏为 1920 × 1080。
// [原片入点、原片出点、动作结束时间（0 表示镜尾）、左、上、可见宽度、可选的平移终点纵坐标]
type Segment = [number, number, number, number, number, number, number?]
function capture(i: number, source: string, parts: Segment[]) {
  const folder = join(root, '录屏')
  const files = readdirSync(folder).filter(s => s.startsWith(`${source}-`) && s.endsWith('.mp4'))
  if (files.length !== 1)
    throw new Error(`请核对录屏 ${source}，需要唯一的原片`)
  const path = join(folder, files[0])
  const { speed, original } = timing(i)
  const args = ['-loglevel', 'error', '-y']
  const filters: string[] = []
  let prev = 0
  let streams = ''
  for (const [j, [a, b, end, x, y, width, last]] of parts.entries()) {
    const widthPx = Math.round(width * 1.2) * 2
    const heightPx = Math.round(widthPx * 684 / 3456) * 2
    const top = last === undefined
      ? String(Math.round(y * 2.4))
      : `${y * 2.4}+${(last - y) * 2.4}*clip((t-${(b - a) * 0.34})/${(b - a) * 0.34},0,1)`
    const sec = ((end || original + 0.45) - prev) / speed
    args.push('-ss', String(a), '-t', String(b - a), '-i', path)
    filters.push(`[${j}:v]crop=${widthPx}:${heightPx}:${Math.round(x * 2.4)}:'${top}',setpts=(PTS-STARTPTS)*${sec / (b - a)},fps=30,scale=1728:684:flags=lanczos,setsar=1,tpad=stop_mode=clone:stop_duration=0.2,trim=duration=${sec},setpts=PTS-STARTPTS[s${j}]`)
    streams += `[s${j}]`
    prev = end
  }
  filters.push(`${streams}concat=n=${parts.length}:v=1:a=0[out]`)
  execFileSync('ffmpeg', [
    ...args,
    '-filter_complex_threads',
    '4',
    '-filter_complex',
    filters.join(';'),
    '-map',
    '[out]',
    '-an',
    '-pix_fmt',
    'yuv420p',
    ...encoding(13),
    'recording.mp4',
  ], {
    cwd: work(i),
    windowsHide: true,
  })
}

const focus = (x: number, y: number, w: number, h: number, c = mint) => box(x, y, w, h, 'none', 14, c, 4)
const tag = (x: number, y: number, w: number, s: string, c = violet) => box(x, y, w, 83, '#222137', 15, c, 2) + mid(y + 56, s, 39, c, x + w / 2)
const top = (title: string, note: string) => mast(title, note) + box(92, 182, 1736, 692, '#111119', 4, stroke)
async function cut(i: number, source: string, parts: Segment[], title: string, note: string, layers: Layer[]) {
  capture(i, source, parts)
  await render(i, top(title, note), layers, true)
}
export async function demo(i: number) {
  switch (i) {
    case 11:
      return cut(i, 'A', [
        [14.4, 17.8, 4.9, 0, 58, 331],
        [18, 18.95, 0, 164, 277, 233],
      ], '前后端日志，一起看', '模拟案例', [
        [
          0,
          tag(1146, 291, 464, 'WEB     前端', violet),
          4.9,
        ],
        [
          1.88,
          tag(1146, 393, 464, 'SERVER     后端', mint),
          4.9,
        ],
        [
          5.18,
          focus(1030, 204, 289, 642, violet),
        ],
      ])
    case 12:
      return cut(i, 'A', [
        [0, 2.65, 2.02, 403, 0, 397],
        [2.65, 10.5, 0, 167, 82, 550],
      ], '虚拟滚动', '仅渲染可见区域及前后几行', [
        [
          0,
          focus(1363, 262, 399, 146),
          2.02,
        ],
        [3.58, box(1500, 214, 268, 622, panel, 24, stroke)
        + Array.from({ length: 18 }, (_, j) => box(1537, 243 + 32 * j, 191 - (j % 3) * 19, 13, j >= 6 && j <= 10
          ? mint
          : j >= 4 && j <= 12
            ? violet
            : '#49485c', 5)).join('')
          + focus(1519, 423, 226, 169, mint)],
      ])
    case 13:
      return cut(i, 'A', [
        [18.17, 19.92, 1.7, 458, 0, 342],
        [19.92, 24, 0, 353, 0, 447],
      ], '关闭自动跟随', '新日志继续进入，列表停在原处', [
        [
          0,
          focus(1464, 463, 205, 242, violet),
          1.66,
        ],
        [
          1.78,
          focus(1412, 259, 354, 113, mint),
        ],
      ])
    case 14:
      return cut(i, 'B', [
        [0.8, 5.53, 0, 0, 80, 433, 257],
      ], '先找前端的报错', '来源与级别', [
        [
          1.66,
          tag(1212, 658, 395, '来源   Web'),
          3.56,
        ],
        [
          3.69,
          tag(1212, 658, 395, '级别   Error', peach),
        ],
      ])
    case 15:
      return cut(i, 'B', [
        [5.65, 9.41, 0, 221, 55, 480],
      ], '定位报错', 'Web   /   Error', [
        [
          1.07,
          focus(1518, 345, 121, 105, peach),
        ],
        [
          3.33,
          mid(708, '调用 map 之前，数据从哪来？', 53, violet),
        ],
      ])
    case 16:
      return cut(i, 'B', [
        [9.52, 13.13, 1.64, 0, 16, 567],
        [13.13, 16.8, 4.66, 164, 0, 462],
        [16.9, 23, 0, 170, 20, 430],
      ], '搜索商品列表接口', '/api/products', [
        [
          1.68,
          tag(1483, 663, 192, '/'),
          4.55,
        ],
        [
          4.83,
          focus(978, 604, 523, 121, mint),
        ],
        [
          7.48,
          focus(116, 508, 219, 217, violet),
        ],
      ])
    case 17:
      return cut(i, 'B', [
        [23.26, 25.4, 2.5, 169, 21, 430],
        [25.48, 27.8, 4.03, 160, 0, 513],
        [27.81, 30.17, 0, 163, 162, 428],
      ], '对照同一秒的响应', '10:16:21', [
        [
          0,
          focus(121, 591, 222, 132),
          2.42,
        ],
        [
          4.19,
          focus(142, 573, 1294, 108, violet),
        ],
        [
          5.63,
          tag(1464, 589, 260, '双击打开', mint),
        ],
      ])
    case 18:
      return cut(i, 'B', [
        [31, 40.81, 13.42, 75, 60, 334],
        [43.5, 48.8, 0, 223, 175, 473],
      ], '检查响应正文', '商品列表响应', [
        [
          2.16,
          focus(331, 495, 630, 71, mint),
          5.48,
        ],
        [
          5.48,
          focus(331, 566, 435, 71, peach),
          13.41,
        ],
        [
          7.75,
          tag(1165, 415, 468, '实际     null', peach),
          13.41,
        ],
        [
          10.59,
          tag(1165, 526, 468, '预期     [ ]', mint),
          13.41,
        ],
        [
          13.63,
          focus(750, 569, 925, 122, peach),
        ],
      ])
    case 19:
      return cut(i, 'C', [
        [0.5, 4.21, 8.01, 76, 63, 534],
        [5.05, 8.73, 11.11, 76, 60, 516],
        [9.83, 13.25, 14.52, 76, 39, 417],
        [14.34, 18.04, 0, 76, 53, 493],
      ], '多种格式高亮', '同一套详情面板', [
        [
          0,
          tag(1410, 246, 322, 'JSON'),
          8.01,
        ],
        [
          8.01,
          tag(1410, 246, 322, 'JSONC', mint),
          11.11,
        ],
        [
          11.11,
          tag(1410, 246, 322, 'JSONL', peach),
          14.52,
        ],
        [
          14.52,
          tag(1410, 246, 322, 'YAML'),
        ],
      ])
    case 21:
      return cut(i, 'D', [
        [0.2, 7.86, 5.44, 172, 95, 543],
        [7.86, 14, 0, 172, 95, 543],
      ], '一条条选，或选中间一整段', '日志多选', [
        [
          0.5,
          tag(1230, 206, 500, 'Ctrl   逐条多选'),
          5.4,
        ],
        [
          5.65,
          tag(1230, 206, 500, '先点第一条'),
          8.96,
        ],
        [
          8.96,
          tag(1230, 206, 500, 'Shift   区间选择', mint),
        ],
      ])
    case 22:
      return cut(i, 'D', [
        [14, 17.3, 3.26, 172, 95, 543],
        [17.4, 25.25, 7.19, 164, 37, 542],
        [25.32, 32.95, 0, 164, 37, 542],
      ], '复制、粘贴与实时视图', '分享日志', [
        [
          0,
          tag(1242, 214, 508, 'Ctrl + C    复制'),
          3.26,
        ],
        [
          3.3,
          tag(1242, 214, 508, 'Ctrl + V    粘贴'),
          7.13,
        ],
        [
          7.25,
          tag(1242, 214, 508, 'X    切回实时日志', mint),
        ],
      ])
  }
}
