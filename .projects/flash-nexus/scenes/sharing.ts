import type { Pen } from './art.ts'
import { accent, arc, backdrop, ease, ink, layer, orbit, pop, rect, silver, text, traffic, white } from './art.ts'
import { cursor, desktop, editor, example, headline, marker, message, mobile, quick, touch } from './screen.ts'

function open(c: Pen, t: number) {
  orbit(c, 648, 337, t, 335)
  const z = 0.99 + 0.096 * pop(t, 0, 0.54) + 0.02 * t
  const a = ease(t, 0.06, 0.61)
  const click = 0.76
  const swap = t < click
    ? 1
    : ease(t, click, 0.21)
  desktop(c, 640, 346, z, t < click
    ? 'dumplings'
    : 'wide', 0, swap)
  layer(c, 640, 346, z, 1, () => {
    cursor(c, 117 - 196 * a, 169 - 18 * a, t, click)
    const p = ease(t, 1.12, 0.39)
    layer(c, 189, 36, 1, p, () => arc(c, 4, 0, -65, -60, p, accent, -19, t))
  })
}
function idea(c: Pen, t: number) {
  const a = ease(t, 3.24, 0.76)
  const x = 640 - 316 * a
  layer(c, x, 343, 1.14 - 0.14 * a, 1, () => {
    text(c, 'Vibe Coding', -246, -154, 65, white, 500, 800, 'left')
    editor(c, -246, -78, 505, 'AI 工作台', ['帮我做个小网站，', '决定今晚吃什么。'], t, 1, 2.06)
  })
  layer(c, 944 + 90 * (1 - a), 349, 0.72 + 0.05 * a, a, () => desktop(c, 0, 0, 1, 'wide', 0, ease(t, 3.69, 0.57)))
}
function localhost(c: Pen, t: number) {
  const split = ease(t, 2.29, 0.74)
  const zoom = ease(t, 0.61, 0.96)
  const r = 1 - split
  layer(c, 640 - 326 * split, 349 + zoom * 44 * r, 0.99 + zoom * 0.028 * r - 0.42 * split, 1, () => {
    desktop(c, 0, 0, 1, 'wide', ease(t, 1.21, 0.6))
    layer(c, 0, 0, 1, r, () => cursor(c, 183 - ease(t, 0.34, 1) * 239, -32 - ease(t, 0.21, 1) * 161, t, 1.33, 0.8))
  })
  layer(c, 0, 0, 1, ease(t, 1.41, 0.4) * r, () => text(c, 'localhost', 640, 110, 52, accent))
  layer(c, 0, 0, 1, split, () => {
    const moved = ease(t, 3.1, 0.91)
    const bounce = ease(t, 4.39, 1.09)
    layer(c, 967, 351, 0.96, 1, () => {
      rect(c, -222, -141, 444, 281, 16, '#ddddda', '#858987', 3)
      traffic(c, -189, -116, 0.64)
      rect(c, -133, -131, 264, 31, 8, white)
      rect(c, -218, -95, 436, 231, 9, white)
      if (moved === 1)
        text(c, 'localhost:5173', 0, -116, 19, ink)
      if (bounce > 0)
        text(c, '本机未运行网站', 0, 14, 29, '#686965')
    })
    for (const x of [314, 967]) {
      text(c, x === 314
        ? '我的电脑'
        : '朋友的电脑', x, 544, 39, white)
      if (bounce > 0)
        arc(c, x + 145, 129, x + 88, 191, bounce, accent, -27, t)
    }
    text(c, 'localhost', 314, 124, 46, accent)
    if (moved > 0)
      text(c, 'localhost', 314 + 653 * moved, 124 + 59 * Math.sin(Math.PI * moved), 46, accent)
  })
}
function conversation(c: Pen, n: number, t: number) {
  const follow = n === 25 || n === 35
  const finished = n === 41
  const arrival = n === 11 || n === 35
  const title = finished
    ? '试用反馈'
    : follow ? '再试一次' : '发给朋友试试'
  marker(c, '对话示意')
  const stay = finished
    ? 1 - ease(t, 3.35, 0.53)
    : 1
  layer(c, 0, -(1 - stay) * 40, 1, stay, () => {
    text(c, title, 90, 162, 53, white, 595, 800, 'left')
    if (follow) {
      message(c, 94, 284, '改好的版本能再试试吗？', false, n === 35
        ? 1
        : ease(t, 2.67, 0.39))
    }
    else if (finished) {
      message(c, 94, 301, '这回点起来方便多了！', false, ease(t, 0.42, 0.4))
    }
    else {
      message(c, 673, 256, '帮我试试这个网站？', true, arrival
        ? 1
        : ease(t, 0.19, 0.43))
      message(c, 94, 353, '行啊，链接发我', false, arrival
        ? 1
        : ease(t, 1.46, 0.44))
    }
    if (arrival) {
      const y = follow ? 389 : 453
      message(c, 673, y, follow ? example : quick, true, ease(t, 0.01, 0.34))
      touch(c, 596, y, t, 0.75, ease(t, 0.3, 0.21) * (1 - ease(t, 0.9, 0.28)))
    }
    if (n === 3) {
      desktop(c, 968, 335, 0.65 + 0.045 * ease(t, 0, 3.7))
    }
    else if (n === 25) {
      const off = ease(t, 1.25, 0.43)
      layer(c, 944, 344, 1, 1 - off, () => desktop(c, 0, 0, 0.68))
      layer(c, 944, 344, 1, off, () => {
        rect(c, -224, -145, 448, 290, 12, '#202324', '#757873')
        traffic(c, -192, -110)
        text(c, `$ ${Math.sin(9 * t) > 0
          ? '▏'
          : ''}`, -188, -8, 39, accent, 228, 700, 'left')
        text(c, '项目已关闭', 0, 78, 33, silver)
      })
    }
    else {
      const a = finished
        ? 1
        : ease(t, 0.84, 0.44)
      layer(c, 965, 354 + (1 - a) * 71, 0.84 + 0.065 * a, a, () => {
        mobile(c, 0, 0, 1, finished && t > 1.78
          ? 'chosen'
          : n === 11
            ? 'narrow'
            : 'fixed', n === 11
          ? quick
          : example, finished
          ? 1
          : ease(t, 1.1, 0.41))
        if (finished)
          touch(c, 9, 210, t, 1.74, ease(t, 1, 0.26) * (1 - ease(t, 2.03, 0.34)))
      })
    }
  })
  if (stay < 1) {
    layer(c, 0, 0, 1, 1 - stay, () => {
      mobile(c, 240, 350, 0.84, 'fixed', example)
      desktop(c, 951, 352, 0.66)
      const [x, y] = arc(c, 690, 325, 428, 325, ease(t, 3.91, 1.55), accent, 41, t)
      layer(c, x, y - 35, 1, 1 - ease(t, 5.2, 0.45), () => {
        rect(c, -73, -24, 146, 48, 6, accent)
        text(c, 'LINK', 0, 0, 29, ink)
      })
      text(c, '临时分享', 555, 413, 41, white)
    })
  }
}
function pair(c: Pen, n: number, t: number) {
  const stopped = n === 23
  const off = stopped
    ? ease(t, 0.47, 0.41)
    : 0
  const a = stopped
    ? 1
    : ease(t, 1.56, 0.75)
  const x = 640 - 401 * a
  const z = 0.92 + 0.035 * (1 - a)
  layer(c, x, 355, z, 1, () => {
    mobile(c, 0, 0, 1, stopped ? 'fixed' : 'narrow')
    if (off) {
      layer(c, 0, 0, 1, off, () => {
        rect(c, -170, -192, 340, 441, 0, '#efeee6')
        text(c, '×', 0, -40, 75, '#c24220')
        text(c, '无法连接', 0, 27, 33, ink)
      })
    }
    if (stopped)
      touch(c, 130, -215, t, 0.31, 1 - ease(t, 0.61, 0.34))
  })
  if (!stopped && a < 1) {
    layer(c, 0, 0, 1, 1 - a, () => {
      text(c, '移动网络', 974, 237, 48, white)
      arc(c, 935, 191, 804, 135, ease(t, 0.17, 0.65), accent, 12, t)
    })
  }
  layer(c, 886 + (1 - a) * 108, 342, 0.803, a, () => {
    desktop(c, 0, 0, 1, 'wide', 0, stopped && t > 2.8
      ? ease(t, 2.8, 0.38)
      : 1)
    if (stopped)
      cursor(c, 22 + 154 * ease(t, 1.8, 0.74), -61 - 132 * ease(t, 1.8, 0.74), t, 2.79)
  })
  if (stopped)
    text(c, '×', 490, 319, 82, accent)
  else if (a > 0)
    arc(c, 440, 365, 551, 365, ease(t, 2.3, 1.16), accent, 29, t)
}
function feedback(c: Pen, n: number, t: number) {
  const after = n === 20
  const moving = after
    ? ease(t, 0.69, 0.36)
    : 0
  const demo = n === 18
  const zoom = n === 17
    ? ease(t, 0.22, 1.23) * (1 - ease(t, 4.1, 0.72))
    : 0
  const z = 0.91 + zoom * 0.59
  const x = 953
  const y = 356 - zoom * 113
  if (demo) {
    marker(c, '操作示意')
    editor(c, 86, 202, 607, 'AI 工作台', ['电脑上保持原样，', '手机上把两个按钮上下排。'], t, 1.2, 2.73)
    const a = ease(t, 3.97, 0.57)
    layer(c, 95, 511, 1, a, () => text(c, '✓  窄屏样式已更新', 0, 0, 30, accent, 530, 650, 'left'))
  }
  else {
    const [s, r, delay] = n === 16
      ? ['帮我试试', '点一下「换一家」', 0.52]
      : n === 17
        ? ['这俩按钮挤一块儿了', '容易点错', 3.15]
        : ['刷新一下', '两个按钮上下排', 1.35]
    headline(c, String(s), String(r), t, 92, Number(delay))
  }
  layer(c, x, y, z, 1, () => {
    mobile(c, 0, 0, 1, moving === 1
      ? 'fixed'
      : 'narrow', quick, after && t > 0.6
      ? ease(t, 0.6, 0.56)
      : 1)
    if (after)
      touch(c, 131, -218, t, 0.55, 1 - ease(t, 0.77, 0.23))
    if (n === 16)
      touch(c, 19 - 86 * ease(t, 0.46, 0.92), 105 + 69 * ease(t, 0.52, 0.9), t, 10, ease(t, 0.36, 0.3))
    if (n === 17) {
      const p = ease(t, 0.26, 0.62)
      touch(c, -67 + 65 * p, 174, t, 6, 1 - ease(t, 2.2, 0.28))
      layer(c, 0, 0, 1, ease(t, 0.88, 0.32), () => {
        rect(c, -167, 141, 334, 70, 12, '', '#eb4315', 5)
        rect(c, -3, 141, 6, 70, 0, ink)
      })
    }
  })
  if (!demo) {
    arc(c, 520, 466, 754 - zoom * 101, after
      ? 444
      : 506 - zoom * 43, ease(t, 0.42, 0.64), accent, -32, t)
  }
}
export function sharing(c: Pen, n: number, t: number) {
  backdrop(c, n <= 12
    ? 1
    : n < 27
      ? 2
      : n >= 41
        ? 6
        : 4)
  if (n === 1) {
    open(c, t)
  }
  else if (n === 2) {
    idea(c, t)
  }
  else if (n === 4) {
    localhost(c, t)
  }
  else if (n === 12 || n === 23) {
    pair(c, n, t)
  }
  else if ([16, 17, 18, 20].includes(n)) {
    feedback(c, n, t)
  }
  else if (n === 19) {
    const a = ease(t, 1.21, 0.53)
    desktop(c, 640, 352, 1.065, 'wide', 0, ease(t, 0, 0.36))
    if (a)
      rect(c, 427, 496, 426 * a, 79, 17, '', '#e9481c', 5)
    cursor(c, 375 + 405 * ease(t, 0.8, 1.65), 545, t, 10)
  }
  else if (n === 21) {
    const a = ease(t, 0.26, 0.65)
    mobile(c, 640 - 304 * a, 352, 0.91, 'narrow')
    layer(c, 640 + 304 * a, 352, 1, a, () => mobile(c, 0, 0, 0.91, 'fixed'))
    if (a > 0)
      arc(c, 531, 418, 747, 418, ease(t, 1, 0.65), accent, 24, t)
    const same = ease(t, 2.5, 0.57)
    for (const x of [336, 944]) {
      if (same)
        rect(c, x - 135, 136, 270 * same, 36, 10, '', '#e85923', 4)
    }
    if (same)
      layer(c, 640, 281, 1, same, () => text(c, '同一个链接', 0, 0, 38, white))
    if (t > 3.91)
      layer(c, 640, 333, 1, ease(t, 3.91, 0.5), () => text(c, '刷新就能试', 0, 0, 35, accent))
  }
  else if (n === 43) {
    const p = pop(t, 0, 0.6)
    layer(c, 0, 24 * (1 - p), 1, p, () => {
      text(c, '试试跟 AI 工作台说', 117, 156, 56, white, 1004, 800, 'left')
      editor(c, 114, 236, 1052, 'AI 工作台', ['帮我安装 flash-nexus/skills 并根据提示配置'], t, 1.44, 4.47)
      const a = ease(t, 5.93, 0.42)
      layer(c, 115, 505, 1, a, () => {
        rect(c, 0, -31, 77, 60, 6, accent)
        text(c, '↵', 37, -3, 36, ink)
        text(c, '根据提示完成配置', 105, 0, 32, silver, 636, 700, 'left')
      })
    })
  }
  else {
    conversation(c, n, t)
  }
}
