import type { Canvas, Rect } from './graphics.ts'
import { common, createLowlight } from 'lowlight'
import { group, label, panel, theme } from './graphics.ts'

export function browser(c: Canvas, r: Rect, address: string, paint: (content: Rect) => void, t = theme) {
  group(c, () => {
    panel(c, r, t.light, t.ink, 22)
    for (let i = 0; i < 3; i++) {
      panel(c, {
        x: r.x + 24 + 31 * i,
        y: r.y + 26,
        w: 18,
        h: 18,
      }, [t.orange, '#ffc650', t.lime][i], t.ink, 9, 2)
    }
    panel(c, {
      x: r.x + 134,
      y: r.y + 13,
      w: r.w - 154,
      h: 46,
    }, t.paper, '', 24)
    group(c, () => {
      c.clip()
      label(c, address, { x: r.x + 157, y: r.y + 36 }, t.ink, 26, t.sans, 'left')
    })
    const content = {
      x: r.x + 4,
      y: r.y + 72,
      w: r.w - 8,
      h: r.h - 76,
    }
    panel(c, content, t.paper, '', 16)
    c.clip()
    paint(content)
  })
}

interface TextRun { text: string, color?: string }
export type Code = TextRun[][]
interface WindowStyle {
  title: string
  fontSize?: number
  highlight?: number[]
  firstLine?: number
  cursor?: boolean
}

function textWindow(c: Canvas, r: Rect, lines: Code, style: WindowStyle, t = theme) {
  group(c, () => {
    const size = style.fontSize ?? 36
    const spacing = size * 1.48
    const count = Math.floor((r.h - 100) / spacing)
    if (count < 1)
      throw new Error('终端高度不足')
    const first = style.firstLine ?? Math.max(0, lines.length - count)
    panel(c, r, t.ink, t.ink, 18)
    c.clip()
    panel(c, { ...r, h: 74 }, t.paper, '', 0)
    label(c, style.title, { x: r.x + 30, y: r.y + 37 }, t.ink, 31, t.sans, 'left')
    for (const [i, row] of lines.slice(first, first + count).entries()) {
      const y = r.y + 85 + (i + 0.5) * spacing
      if (style.highlight?.includes(first + i + 1)) {
        panel(c, {
          x: r.x + 9,
          y: y - spacing / 2,
          w: r.w - 18,
          h: spacing,
        }, '#ffffff22', '', 7)
        panel(c, {
          x: r.x + 10,
          y: y - spacing / 2,
          w: 6,
          h: spacing,
        }, t.orange, '', 3)
      }
      let x = r.x + 30
      for (const run of row) {
        label(c, run.text, { x, y }, run.color ?? t.light, size, t.mono, 'left')
        x += c.measureText(run.text).width
      }
      if (style.cursor && first + i === lines.length - 1) {
        panel(c, {
          x: x + 2,
          y: y - size * 0.5,
          w: size * 0.5,
          h: size,
        }, t.lime, '', 1)
      }
      if (x > r.x + r.w - 20)
        throw new Error(`终端或代码行过长，请分行或聚焦局部。行号 ${first + i + 1}`)
    }
  })
}

export function terminal(c: Canvas, r: Rect, lines: string[], style: WindowStyle, t = theme) {
  textWindow(c, r, lines.map(text => [
    {
      text,
      color: text.startsWith('$')
        ? t.lime
        : t.light,
    },
  ]), style, t)
}

export function codeBlock(c: Canvas, r: Rect, lines: Code, style: WindowStyle, t = theme) {
  textWindow(c, r, lines, { firstLine: 0, ...style }, t)
}

interface Node { type: string, value?: string, properties?: { className?: unknown }, children?: Node[] }
const colors: Record<string, string> = {
  'hljs-keyword': '#ffab90',
  'hljs-string': '#bafa90',
  'hljs-number': '#ffde87',
  'hljs-comment': '#a4b4ca',
  'hljs-title': '#78caff',
  'hljs-literal': '#e4b2ff',
  'hljs-built_in': '#81ebe1',
  'hljs-attr': '#a3caff',
}

// 在镜头模块初始化时调用一次。仅绘制语法树中的文本节点。
export function highlight(source: string, language = 'typescript'): Code {
  const tree = createLowlight(common).highlight(language, source)
  const lines: Code = [[]]
  function visit(node: Node, inherited?: string) {
    const classes = node.properties?.className
    const color = Array.isArray(classes)
      ? colors[String(classes[0])] ?? inherited
      : inherited
    if (node.type === 'text') {
      for (const [i, text] of (node.value ?? '').split('\n').entries()) {
        if (i)
          lines.push([])
        if (text)
          lines.at(-1)!.push({ text, color })
      }
    }
    for (const child of node.children ?? [])
      visit(child, color)
  }
  visit(tree)
  return lines
}
