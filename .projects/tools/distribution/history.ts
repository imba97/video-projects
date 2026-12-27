import type { Entry, Workspace } from '../workspace.ts'
import type { Receipt } from './types.ts'
import assert from 'node:assert/strict'
import { readJson, writeJson } from '../files.ts'

export interface Target {
  account?: string
  title?: string
  description?: string
  tags?: string[]
  options?: Record<string, unknown>
}

export interface RecordItem extends Receipt {
  platform: string
  account: string
  userId: string
  sha256: string
  time: string
  checked?: string
}

interface Distribution {
  platforms: Record<string, Target>
  history: RecordItem[]
}

export function records(workspace: Workspace, entry: Entry) {
  const file = workspace.record(entry, 'distribution.json')
  const data = readJson<Partial<Distribution>>(file, {})
  const { platforms = {}, history = [] } = data
  assert(platforms && typeof platforms === 'object' && !Array.isArray(platforms) && Array.isArray(history), '请核对 distribution.json')
  for (const item of history) {
    assert(item.platform && item.userId && item.account && item.sha256 && item.time && typeof item.id === 'string', '分发历史不完整，请核对记录')
  }
  return { file, platforms, history }
}

export function saveReceipt(workspace: Workspace, entry: Entry, item: RecordItem) {
  const { file, history, platforms } = records(workspace, entry)
  const index = history.findIndex(r => r.time === item.time && r.userId === item.userId && r.platform === item.platform && r.sha256 === item.sha256)
  if (index < 0)
    history.push(item)
  else
    history[index] = item
  writeJson(file, { platforms, history })
}

export function checkDuplicate(workspace: Workspace, platform: string, userId: string, sha256: string) {
  for (const entry of workspace.entries.values()) {
    if (entry.kind !== '项目')
      continue
    const match = records(workspace, entry).history.find(r =>
      r.platform === platform && r.userId === userId && r.sha256 === sha256)
    if (match)
      throw new Error(`${entry.path} 已有相同成片的投稿记录 ${match.id || '结果待核实'}，请用 status 核对，避免重复提交`)
  }
}
