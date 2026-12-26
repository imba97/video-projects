import type { Entry, Workspace } from '../../workspace.ts'
import type { Screen } from './timeline.ts'
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import xterm from '@xterm/headless'
import { readJson, readText, writeJson } from '../../files.ts'

interface Edit {
  from?: number
  to?: number
  idle?: number
  mask?: string[]
}

function dimensions(cols: number, rows: number) {
  assert(Number.isInteger(cols) && cols > 0 && cols <= 500 && Number.isInteger(rows) && rows > 0 && rows <= 200, '终端尺寸无效')
  return { cols, rows }
}

// v2 记录整场秒数，v3 记录距上一事件的间隔，输入和标记也占用时间。
export async function decodeCast(source: string, edit: Edit = {}): Promise<Screen[]> {
  const { from = 0, to = Infinity, idle = 1.5, mask = [] } = edit
  assert(Number.isFinite(from) && from >= 0 && to > from && Number.isFinite(idle) && idle > 0, '回放区间或等待上限无效')
  assert(Array.isArray(mask) && mask.every(s => typeof s === 'string' && s.length > 0), '脱敏词必须是非空文本')
  const [header, ...rows] = source.trim().split(/\r?\n/)
  const data = JSON.parse(header)
  assert(data.version === 2 || data.version === 3, '只支持 asciicast v2 和 v3')
  const area = data.version === 2
    ? dimensions(data.width, data.height)
    : dimensions(data.term.cols, data.term.rows)
  const terminal = new xterm.Terminal({ ...area, allowProposedApi: true, scrollback: 0 })
  const results: Screen[] = []
  let time = 0
  let last = from
  let elapsed = 0
  let previous = ''
  const capture = (now: number) => {
    const buf = terminal.buffer.active
    const lines = Array.from({ length: terminal.rows }, (_, i) => {
      let line = buf.getLine(buf.viewportY + i)?.translateToString(true) ?? ''
      for (const word of mask)
        line = line.replaceAll(word, '•••')
      return line
    })
    while (lines.length && !lines.at(-1))
      lines.pop()
    const text = lines.join('\n')
    if (text === previous)
      return
    previous = text
    elapsed += Math.min(idle, now - last)
    last = now
    if (results.at(-1)?.at === elapsed)
      results.pop()
    results.push({ at: elapsed, lines })
  }
  try {
    for (const row of rows) {
      if (!row.trim())
        continue
      const [interval, type, value] = JSON.parse(row)
      assert(Number.isFinite(interval) && interval >= 0 && (data.version === 3 || interval >= time), '录制时间错误')
      const now = data.version === 3
        ? time + interval
        : interval
      if (time < from && now >= from)
        capture(from)
      time = now
      if (time >= to)
        break
      if (type === 'r') {
        const [cols, lines] = String(value).split('x').map(Number)
        dimensions(cols, lines)
        terminal.resize(cols, lines)
      }
      else if (type === 'o') {
        assert(typeof value === 'string', '录制输出无效')
        await new Promise<void>(resolve => terminal.write(value, resolve))
      }
      else {
        continue
      }
      if (time >= from)
        capture(time)
    }
    assert(results.length, '选定区间没有可用画面')
    return results
  }
  finally {
    terminal.dispose()
  }
}

export function recordingName(name: string) {
  assert(/^[\w-]+$/.test(name), '回放名称只用英文字母、数字、下划线或连字符')
  return `${name}.json`
}

export async function importCast(workspace: Workspace, entry: Entry, name: string, reviewed?: string) {
  workspace.memory(entry)
  const file = recordingName(name)
  const local = (ext: string) => workspace.record(entry, `.cache/recordings/${name}${ext}`)
  const frames = await decodeCast(readText(local('.cast')), readJson<Edit>(local('.edit.json'), {}))
  const digest = createHash('sha256').update(JSON.stringify(frames)).digest('hex')
  if (!reviewed) {
    writeJson(local('.review.json'), frames)
    console.log('请核对所有输出和逐字输入回显，编辑脱敏后重新检查。校样保存在', local('.review.json'))
    console.log(`确认后使用 --approve ${digest}`)
    return
  }
  assert(reviewed === digest, '校样已变化，请重新检查')
  writeJson(workspace.record(entry, `previews/terminal/${file}`), frames)
  console.log('已收录核对过的终端回放', name)
}
