import type { Entry, Workspace } from './workspace.ts'
import { strict as assert } from 'node:assert'
import { existsSync, readdirSync } from 'node:fs'
import { readJson, safePath, writeJson } from './files.ts'
import { fileHash } from './materials.ts'

interface Mark {
  file: string
  sha256: string
  reviewed: string
}
interface Register {
  reviewed: Mark[]
  final?: Mark
}

export function versions(workspace: Workspace, entry: Entry, file?: string, mark?: string) {
  workspace.memory(entry)
  const dir = workspace.record(entry, 'previews/local')
  const path = safePath(dir, 'versions.json')
  const data = readJson<Register>(path, { reviewed: [] })
  const names = existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter(d => d.isFile() && !d.name.startsWith('.') && /\.mp4$/i.test(d.name))
        .map(d => d.name)
        .sort()
    : []
  if (file !== undefined || mark !== undefined) {
    assert(file && names.includes(file), '请指定 previews/local 下的 MP4 文件名')
    assert(mark === 'reviewed' || mark === 'final', '请指定 --mark reviewed 或 final')
    const sha256 = fileHash(safePath(dir, file))
    let record = data.reviewed.find(r => r.file === file && r.sha256 === sha256)
    if (mark === 'reviewed' && !record) {
      record = {
        file,
        sha256,
        reviewed: new Date().toISOString(),
      }
      data.reviewed.push(record)
    }
    if (mark === 'final') {
      assert(record, '请先审片并标记当前文件为 reviewed')
      data.final = record
    }
    writeJson(path, data)
  }
  const rows = Array.from(new Set([
    ...names,
    ...data.reviewed.map(r => r.file),
  ])).map((name) => {
    const history = data.reviewed.filter(r => r.file === name)
    const final = data.final?.file === name
    const hash = history.length && names.includes(name)
      ? fileHash(safePath(dir, name))
      : undefined
    const valid = history.some(r => r.sha256 === hash)
    const state = !names.includes(name)
      ? '缺失'
      : valid
        ? '已审'
        : history.length ? '内容已变' : '未标记'
    return {
      name,
      state,
      final: final
        ? (hash && hash === data.final?.sha256
            ? '定稿'
            : '定稿失效')
        : '',
    }
  })
  console.table(rows)
  return rows
}
