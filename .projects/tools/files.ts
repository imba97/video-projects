import { randomUUID } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'

const reserved = new Set([
  'projects',
  'node_modules',
  'tools',
  'library',
  'tmp',
  'previews',
  'exports',
  'readme.md',
  'agents.md',
])

export function label(text: string) {
  if (!text || text.trim() !== text || text.includes('|') || [...text].some(char => char.charCodeAt(0) < 32))
    throw new Error(`索引字段不能为空或包含竖线、换行或首尾空格：${text}`)
  return text
}

export function directory(value: string) {
  const path = value.replaceAll('\\', '/').replace(/\/+$/, '').replace(/^projects\//i, '')
  const names = path.split('/')
  if (names.length > 2)
    throw new Error('目录只支持 项目 或 系列/项目')
  for (const name of names) {
    label(name)
    if (name.startsWith('.') || name.endsWith('.') || reserved.has(name.toLowerCase())
      || /[<>:"?*]/.test(name) || /^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(name)) {
      throw new Error(`不可使用这个目录名：${name}`)
    }
  }
  return path
}

export function safePath(base: string, relative: string) {
  let path = resolve(base)
  for (const part of relative.split(/[\\/]/)) {
    path = join(path, part)
    if (!path.startsWith(resolve(base) + sep) || lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink())
      throw new Error(`禁止越界或操作链接：${path}`)
  }
  return path
}

export function readText(path: string) {
  return readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
}

export function writeText(path: string, text: string, mode?: number) {
  if (existsSync(path) && readText(path) === text)
    return
  mkdirSync(dirname(path), { recursive: true })
  const temp = join(dirname(path), `.${randomUUID()}.tmp`)
  try {
    writeFileSync(temp, text, { flag: 'wx', mode })
    renameSync(temp, path)
  }
  finally {
    rmSync(temp, { force: true })
  }
}

export function readJson<T>(path: string, fallback: T): T {
  return existsSync(path)
    ? JSON.parse(readText(path))
    : fallback
}

export function writeJson(path: string, data: unknown) {
  writeText(path, `${JSON.stringify(data, null, 2)}\n`)
}
