import type { Job } from './job.ts'
import type { Pending } from './publish.ts'
import type { StagedUpload, StagingAdapter } from './types.ts'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readJson } from '../files.ts'
import { exclusive, fingerprint } from './approval.ts'
import { checkDuplicate } from './history.ts'
import { check, identity, lock } from './job.ts'
import { pendingPath } from './publish.ts'
import { privateJson, requireAccount } from './utils/session.ts'

export async function stage(task: Job<StagingAdapter>, replace = false, preview?: string) {
  const { workspace, entry, adapter, ctx, alias } = task
  const data = await check(task, preview)
  const user = await requireAccount(adapter, ctx)
  return exclusive(lock(task, user.id), async () => {
    checkDuplicate(workspace, adapter.id, user.id, data.sha256)
    const owner = identity(task, user.id)
    const path = pendingPath(task)
    const old = readJson<Pending<StagedUpload> | null>(path, null)
    const { sha256, coverHash, title, description, tags, options } = data
    const fields = { title, description, tags, options }
    const metadataHash = fingerprint(fields)
    if (old) {
      assert(preview === undefined, '已有正式待投稿记录，请先核对')
      assert.deepEqual(owner, old.owner, '待投稿记录与当前账号不符')
      assert(replace || (old.sha256 === sha256 && old.coverHash === coverHash), '待投稿素材有变化，请核对后使用 upload --replace')
    }

    const dir = workspace.record(entry, `.cache/distribution/${adapter.id}/${alias}`)
    const { uploaded, ...result } = await adapter.stage(ctx, data, user, dir, replace)
    const summary = {
      ...owner,
      ...fields,
      ...result,
      sha256,
      coverHash,
    }
    if (preview !== undefined) {
      return {
        ...summary,
        trial: true,
        state: 'local-preview',
        confirm: undefined,
      }
    }

    // 文案或表单变更后立即轮换确认值，仍可复用视频与封面。
    const unchanged = !replace && old && old.metadataHash === metadataHash
      && fingerprint(old.uploaded) === fingerprint(uploaded)
    const pending: Pending<StagedUpload> = unchanged
      ? old
      : {
          owner,
          sha256,
          coverHash,
          metadataHash,
          uploaded,
          nonce: randomUUID(),
        }
    if (!unchanged)
      privateJson(path, pending)
    return {
      ...summary,
      trial: false,
      state: 'pending',
      confirm: fingerprint(pending),
    }
  })
}
