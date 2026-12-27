import type { Entry, Workspace } from '../workspace.ts'
import type { Context, DistributionAdapter, MediaAdapter, PublishingAdapter, StagingAdapter } from './types.ts'
import { safePath } from '../files.ts'
import { fingerprint } from './approval.ts'
import { records } from './history.ts'
import { manifest } from './manifest.ts'
import { accountAlias, context } from './utils/session.ts'

export interface Job<T extends MediaAdapter = DistributionAdapter> {
  workspace: Workspace
  entry: Entry
  adapter: T
  alias: string
  ctx: Context
}

export function job(workspace: Workspace, entry: Entry, adapter: DistributionAdapter, account?: string): Job
export function job(workspace: Workspace, entry: Entry, adapter: StagingAdapter, account?: string): Job<StagingAdapter>
export function job(workspace: Workspace, entry: Entry, adapter: PublishingAdapter, account?: string): Job<PublishingAdapter>
export function job(workspace: Workspace, entry: Entry, adapter: MediaAdapter, account?: string): Job<MediaAdapter> {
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

export function settings({ workspace, entry, adapter, alias }: Job<MediaAdapter>) {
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

export function identity({ entry, adapter, alias }: Job<MediaAdapter>, userId: string) {
  return {
    project: entry.path,
    platform: adapter.id,
    account: alias,
    userId,
  }
}

export function lock(task: Job<MediaAdapter>, userId: string) {
  const key = fingerprint([task.adapter.id, userId])
  return safePath(task.workspace.mirror, `library/.cache/distribution/${key}.lock`)
}

export async function check(task: Job<MediaAdapter>, preview?: string) {
  const data = await manifest(task.workspace, task.entry, settings(task), preview)
  task.adapter.validate(data)
  return data
}
