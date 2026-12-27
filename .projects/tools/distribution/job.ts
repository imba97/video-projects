import type { Entry, Workspace } from '../workspace.ts'
import type { Context, DistributionAdapter } from './types.ts'
import { safePath } from '../files.ts'
import { fingerprint } from './approval.ts'
import { records } from './history.ts'
import { manifest } from './manifest.ts'
import { accountAlias, context } from './utils/session.ts'

export interface Job {
  workspace: Workspace
  entry: Entry
  adapter: DistributionAdapter
  alias: string
  ctx: Context
}

export function job(workspace: Workspace, entry: Entry, adapter: DistributionAdapter, account?: string): Job {
  const target = records(workspace, entry).platforms[adapter.id]
  const alias = accountAlias(account ?? target?.account ?? 'default')
  return {
    workspace,
    entry,
    adapter,
    alias,
    ctx: context(workspace, adapter, alias),
  }
}

export function settings({ workspace, entry, adapter, alias }: Job) {
  const target = records(workspace, entry).platforms[adapter.id] ?? {}
  const parent = workspace.entries.get(entry.path.split('/')[0].toLowerCase())
  if (parent?.kind !== '系列')
    return target
  const defaults = records(workspace, parent).platforms[adapter.id]
  if (!defaults?.options || (defaults.account ?? 'default') !== alias)
    return target
  // 仅合并平台参数。每集保留独立的文案、账号和投稿历史。
  return {
    ...target,
    options: {
      ...defaults.options,
      ...target.options,
    },
  }
}

export function identity({ entry, adapter, alias }: Job, userId: string) {
  return {
    project: entry.path,
    platform: adapter.id,
    account: alias,
    userId,
  }
}

export function lock(task: Job, userId: string) {
  const key = fingerprint([task.adapter.id, userId])
  return safePath(task.workspace.mirror, `library/.cache/distribution/${key}.lock`)
}

export async function check(task: Job, preview?: string) {
  const data = await manifest(task.workspace, task.entry, settings(task), preview)
  task.adapter.validate(data)
  return data
}
