import { existsSync, mkdirSync } from 'node:fs'
import { directory, label, readText, safePath, writeText } from './files.ts'

const START = '<!-- projects:start -->'
const END = '<!-- projects:end -->'

export interface Entry {
  name: string
  alias: string
  kind: '系列' | '项目'
  series: string
  path: string
  pid: string
  state: string
}

function row(e: Entry) {
  return `| ${[
    e.name,
    e.alias,
    e.kind,
    e.series,
    `projects/${e.path}`,
    e.pid,
    e.state,
  ].map(label).join(' | ')} |`
}

export class Workspace {
  readonly entries = new Map<string, Entry>()
  readonly projects: string
  readonly mirror: string
  readonly index: string
  private loadedIndex: string
  private prefix: string
  private suffix: string
  private header: string[]

  constructor(readonly root: string) {
    this.projects = safePath(root, 'projects')
    this.mirror = safePath(root, '.projects')
    this.index = safePath(root, 'AGENTS.md')
    const text = readText(this.index)
    this.loadedIndex = text
    const [prefix, rest, duplicate] = text.split(START)
    if (!rest || duplicate !== undefined || text.split(END).length !== 2 || !rest.includes(END))
      throw new Error('总索引边界缺失或重复')
    const [table, suffix] = rest.split(END)
    this.prefix = prefix
    this.suffix = suffix
    const lines = table.trim().split('\n')
    this.header = lines.slice(0, 2)
    if (lines.length < 2 || !lines[0].includes('花生 PID'))
      throw new Error('请核对总索引表头')
    for (const line of lines.slice(2)) {
      const cells = line.trim().replace(/^\||\|$/g, '').split('|').map(c => label(c.trim()))
      const [name, alias, kind, series, value, pid, state] = cells
      if (cells.length !== 7 || (kind !== '项目' && kind !== '系列'))
        throw new Error(`索引应为七列，类型应为项目或系列：${line}`)
      const path = directory(value)
      const key = path.toLowerCase()
      if (this.entries.has(key))
        throw new Error(`重复目录：${path}`)
      this.entries.set(key, {
        name,
        alias,
        kind,
        series,
        path,
        pid,
        state,
      })
    }
    for (const entry of this.entries.values()) {
      this.verifyPid(entry, entry.pid)
      const [parent, child] = entry.path.split('/')
      if (child && (entry.kind !== '项目' || this.entries.get(parent.toLowerCase())?.kind !== '系列'))
        throw new Error(`缺少所属系列或目录层级不符：${entry.path}`)
    }
  }

  verifyPid(entry: Entry, pid: string) {
    if (pid === '-' && entry.pid === '-')
      return
    if (!/^\d{15}$/.test(pid) || entry.kind === '系列')
      throw new Error('只有项目能关联花生的 15 位 PID')
    if (entry.pid !== '-' && entry.pid !== pid)
      throw new Error(`${entry.path} 已关联 ${entry.pid}，请先核对`)
    for (const other of this.entries.values()) {
      if (other !== entry && other.pid === pid)
        throw new Error(`该 PID 已用于 ${other.path}`)
    }
  }

  indexText() {
    const rows = Array.from(this.entries.values(), row)
    const table = [
      START,
      ...this.header,
      ...rows,
      END,
    ].join('\n')
    return this.prefix + table + this.suffix
  }

  acceptIndex() { this.loadedIndex = this.indexText() }

  checkIndex() {
    if (readText(this.index) !== this.loadedIndex)
      throw new Error('总索引已被修改，请重新读取')
  }

  save() {
    this.checkIndex()
    const next = this.indexText()
    writeText(this.index, next)
    this.loadedIndex = next
  }

  snapshot(entry: Entry) {
    const rows = [
      ...this.entries.values(),
    ]
      .filter(e => e === entry || entry.path.startsWith(`${e.path}/`))
      .map(row)
    return [
      `# ${entry.name} 项目备份`,
      '',
      START,
      ...this.header,
      ...rows,
      END,
      '',
    ].join('\n')
  }

  record(entry: Entry, file: string) {
    return safePath(this.mirror, `${entry.path}/${file}`)
  }

  get(value: string) {
    const entry = this.entries.get(directory(value).toLowerCase())
    if (!entry || entry.kind !== '项目')
      throw new Error(`未登记项目 ${value}，请检查路径或先 init`)
    return entry
  }

  init(value: string, name?: string, alias = '-') {
    const path = directory(value)
    const [parent, child] = path.split('/')
    const title = label(name ?? child ?? parent)
    label(alias)
    const series = child
      ? this.add({
        name: parent,
        alias: '-',
        kind: '系列',
        series: '-',
        path: parent,
        pid: '-',
        state: '-',
      }).name
      : '-'
    const entry = this.add({
      name: title,
      alias,
      kind: '项目',
      series,
      path,
      pid: '-',
      state: '筹备中',
    })
    this.save()
    return entry
  }

  private add(input: Entry) {
    const key = input.path.toLowerCase()
    const entry = this.entries.get(key) ?? input
    if (entry.kind !== input.kind || entry.path !== input.path)
      throw new Error(`目录已登记为 ${entry.kind}：${entry.path}`)
    const memory = this.memoryPath(entry)
    mkdirSync(safePath(this.mirror, entry.path), { recursive: true })
    if (!existsSync(memory)) {
      let title = `# ${entry.name}\n\n- 别名：${entry.alias}\n`
      if (entry.kind === '项目')
        title += `- 所属系列：${entry.series}\n- 花生 PID：${entry.pid}\n`
      writeText(memory, `${title}\n## 创作细节\n\n## 要做\n\n## 不要做\n\n## 决定与进度\n`)
    }
    this.entries.set(key, entry)
    return entry
  }

  memoryPath(entry: Entry) {
    return safePath(this.projects, `${entry.path}/AGENTS.md`)
  }

  memory(entry: Entry, pid = entry.pid) {
    const path = this.memoryPath(entry)
    if (!existsSync(path))
      throw new Error(`项目目录或记忆缺失，请先排查改名或移动：${entry.path}`)
    const text = readText(path)
    const pattern = /^- 花生 PID：(.+)$/gm
    const ids = Array.from(text.matchAll(pattern), match => match[1])
    const line = `- 花生 PID：${pid}`
    if (!ids.length)
      return `${text.trimEnd()}\n\n${line}\n`
    if (ids.length !== 1 || !['-', pid].includes(ids[0]))
      throw new Error(`${entry.path} 的记忆和索引 PID 冲突`)
    return text.replace(pattern, line)
  }
}
