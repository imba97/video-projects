import type { TestContext } from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { readText, writeText } from '../files.ts'
import { Workspace } from '../workspace.ts'

export const repo = resolve(import.meta.dirname, '../../..')
export const pid = '123456789012345'

export function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'video-projects-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const index = join(root, 'AGENTS.md')
  const source = readText(join(repo, 'AGENTS.md'))
  const [before, rest] = source.split('<!-- projects:start -->')
  const [table, after] = rest.split('<!-- projects:end -->')
  const header = table.trim().split('\n').slice(0, 2).join('\n')
  writeText(index, `${before}<!-- projects:start -->\n${header}\n<!-- projects:end -->${after}`)
  const workspace = new Workspace(root)
  const entry = workspace.init('漫游/第一集', undefined, '第一站')
  const memory = workspace.memoryPath(entry)
  return {
    workspace,
    entry,
    memory,
    index,
    root,
  }
}
