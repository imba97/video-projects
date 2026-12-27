import type { Job } from './job.ts'
import assert from 'node:assert/strict'
import { isDeepStrictEqual } from 'node:util'
import { exclusive, fingerprint } from './approval.ts'
import { records, saveReceipt } from './history.ts'
import { identity, lock, settings } from './job.ts'
import { imageFile, metadata } from './manifest.ts'
import { requireAccount } from './utils/session.ts'

export async function edit(task: Job, fields: string[], id?: string, code?: string) {
  const { workspace, entry, adapter, alias, ctx } = task
  const prepare = adapter.edit
  assert(prepare, '当前平台不支持编辑')
  const history = records(workspace, entry).history.filter(r => r.platform === adapter.id && r.account === alias)
  const item = id
    ? history.find(r => r.id === id)
    : history.at(-1)
  const lookup = id ?? item?.id
  assert(lookup, '请指定待编辑的稿件 --id')
  const user = await requireAccount(adapter, ctx, item?.userId)
  return exclusive(lock(task, user.id), async () => {
    const data = metadata(workspace, entry, settings(task))
    const image = fields.includes('cover')
      ? await imageFile(workspace, entry)
      : undefined
    const { before, after, apply } = await prepare(ctx, lookup, fields, data, image)
    const summary = {
      ...identity(task, user.id),
      id: lookup,
      fields,
      before,
      after,
    }
    if (isDeepStrictEqual(before, after))
      return { id: lookup, changed: false }
    const confirm = fingerprint(summary)
    if (!code)
      return { ...summary, confirm }
    assert(code === confirm, '线上或本地字段已变化，请重新预览编辑')
    const result = await apply()
    if (item) {
      saveReceipt(workspace, entry, {
        ...item,
        ...result,
        checked: new Date().toISOString(),
      })
    }
    return result
  })
}
