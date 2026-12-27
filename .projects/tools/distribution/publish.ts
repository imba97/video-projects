import type { Job } from './job.ts'
import type { MediaAdapter, PublishingAdapter, Receipt, StagedUpload, UploadResult } from './types.ts'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { existsSync, rmSync } from 'node:fs'
import { readJson } from '../files.ts'
import { exclusive, fingerprint } from './approval.ts'
import { checkDuplicate, records, saveReceipt } from './history.ts'
import { check, identity, lock, settings } from './job.ts'
import { metadata } from './manifest.ts'
import { privateJson, requireAccount } from './utils/session.ts'

export interface Pending<T = UploadResult> {
  owner: ReturnType<typeof identity>
  nonce: string
  sha256: string
  coverHash: string
  metadataHash: string
  uploaded: T
}

export function pendingPath(task: Job<MediaAdapter>) {
  return task.workspace.record(task.entry, `.cache/distribution/${task.adapter.id}/${task.alias}/pending.json`)
}

export function trialPath(task: Job) {
  return task.workspace.record(task.entry, `.cache/distribution/${task.adapter.id}/${task.alias}/trial.json`)
}

interface Trial {
  trial: true
  owner: Pending['owner']
  sha256: string
  coverHash: string
  category: unknown
  uploaded: UploadResult
}

export async function upload(task: Job, replace = false, preview?: string) {
  const { workspace, adapter, ctx } = task
  const data = await check(task, preview)
  const user = await requireAccount(adapter, ctx)
  return exclusive(lock(task, user.id), async () => {
    checkDuplicate(workspace, adapter.id, user.id, data.sha256)
    const path = pendingPath(task)
    const owner = identity(task, user.id)
    const old = readJson<Pending | null>(path, null)
    const { title, description, tags, options, sha256, coverHash } = data
    const fields = { title, description, tags, options }
    const metadataHash = fingerprint(fields)
    const trial = readJson<Trial | null>(trialPath(task), null)
    const reusable = !replace && trial?.trial && trial.owner.userId === user.id && trial.owner.account === task.alias
      && trial.owner.platform === adapter.id && trial.owner.project === task.entry.path
      && trial.sha256 === sha256 && trial.coverHash === coverHash && trial.category === options.category
    if (preview !== undefined) {
      assert(!old, '已有正式待投稿记录，请先核对')
      const uploaded = reusable
        ? trial.uploaded
        : await adapter.upload(ctx, data)
      if (!reusable) {
        privateJson(trialPath(task), {
          trial: true,
          owner,
          sha256,
          coverHash,
          category: options.category,
          uploaded,
        })
      }
      return {
        ...owner,
        ...fields,
        sha256,
        coverHash,
        trial: true,
        reused: !!reusable,
        confirm: undefined,
      }
    }
    if (old && !replace) {
      assert(old.uploaded?.filename, '旧回执无法用于 Web 投稿，核对后使用 upload --replace')
      assert.deepEqual(old.owner, owner, '待投稿记录与当前账号不符')
      assert(old.sha256 === sha256 && old.coverHash === coverHash && old.metadataHash === metadataHash, '已有不同的待投稿记录，请核对后使用 upload --replace 重新上传')
      return {
        ...owner,
        ...fields,
        sha256,
        coverHash,
        reused: true,
        confirm: fingerprint(old),
      }
    }
    const uploaded = reusable
      ? trial.uploaded
      : await adapter.upload(ctx, data)
    const pending: Pending = {
      owner,
      sha256,
      coverHash,
      metadataHash,
      uploaded,
      nonce: randomUUID(),
    }
    privateJson(path, pending)
    return {
      ...owner,
      ...fields,
      sha256,
      coverHash,
      reused: !!reusable,
      confirm: fingerprint(pending),
    }
  })
}

export async function draft(task: Job, preview?: string) {
  const { workspace, adapter, ctx } = task
  const save = adapter.draft
  assert(save, '当前平台不支持存草稿')
  const data = await check(task, preview)
  const user = await requireAccount(adapter, ctx)
  return exclusive(lock(task, user.id), async () => {
    checkDuplicate(workspace, adapter.id, user.id, data.sha256)
    const source = preview === undefined
      ? readJson<Pending | null>(pendingPath(task), null)
      : readJson<Trial | null>(trialPath(task), null)
    assert(source, '请先用 upload 上传相同版本的视频和封面')
    assert.deepEqual(source.owner, identity(task, user.id), '上传记录与项目或账号不符')
    assert(source.sha256 === data.sha256 && source.coverHash === data.coverHash, '视频或封面已变化，请重新核对')
    if ('trial' in source) {
      assert(preview !== undefined && source.trial && source.category === data.options.category, '试传版本或分区不匹配')
    }
    else {
      const { title, description, tags, options } = data
      assert(preview === undefined && source.metadataHash === fingerprint({ title, description, tags, options }), '待投稿文案已变化，请重新核对')
    }
    return save(ctx, data, source.uploaded, user.id)
  })
}

export async function publish(task: Job<PublishingAdapter>, code: string) {
  const { workspace, entry, adapter, ctx, alias } = task
  const file = pendingPath(task)
  const pending = readJson<Pending<UploadResult | StagedUpload> | null>(file, null)
  assert(!pending || !('trial' in pending), '试传回执不能投稿')
  assert(pending && fingerprint(pending) === code, '待投稿记录缺失或确认值不匹配，请先核对 upload 输出')
  const { uploaded } = pending
  assert(uploaded && typeof uploaded === 'object', '缺少素材回执')
  const user = await requireAccount(adapter, ctx, pending.owner.userId)
  assert.deepEqual(identity(task, user.id), pending.owner, '待投稿记录与项目或账号不匹配')
  return exclusive(lock(task, user.id), async () => {
    const latest = readJson<Pending<UploadResult | StagedUpload> | null>(file, null)
    assert(latest && fingerprint(latest) === code, '待投稿记录已变化')
    const fields = metadata(workspace, entry, settings(task))
    assert(fingerprint(fields) === pending.metadataHash, '投稿信息已变化，请重新核对')
    // 独立 CI 发布任务只需已核验的上传回执和文案。若有本地定稿记录则再次检查素材。
    if (!ctx.env.CI || existsSync(workspace.record(entry, 'previews/local/versions.json'))) {
      const data = await check(task)
      assert(data.sha256 === pending.sha256 && data.coverHash === pending.coverHash, '定稿或封面已变化')
    }
    const { sha256 } = pending
    checkDuplicate(workspace, adapter.id, user.id, sha256)
    let submit: () => Promise<Receipt>
    if ('stage' in adapter) {
      assert('formHash' in uploaded && uploaded.videoId && uploaded.coverUri, '缺少表单或素材回执')
      const body = adapter.submission(fields, uploaded)
      submit = () => adapter.publish(ctx, body, user.id)
    }
    else {
      assert('filename' in uploaded && uploaded.filename, '旧回执无法用于 Web 投稿，请重新上传')
      submit = () => adapter.publish(ctx, fields, uploaded)
    }
    const item = {
      platform: adapter.id,
      account: alias,
      userId: user.id,
      sha256,
      time: new Date().toISOString(),
      id: '',
      state: 'unknown' as const,
    }
    // 网络中断时保留未知记录，禁止自动重投。
    saveReceipt(workspace, entry, item)
    const result = await submit()
    assert(result.id && result.state !== 'unknown', '投稿回执未知，请核对线上稿件')
    saveReceipt(workspace, entry, {
      ...item,
      ...result,
    })
    rmSync(file)
    return result
  })
}

export async function status(task: Job<PublishingAdapter>, id?: string, link = false) {
  const { workspace, entry, adapter, alias, ctx } = task
  const items = records(workspace, entry).history.filter(r => r.platform === adapter.id && r.account === alias)
  const last = items.at(-1)
  if (link)
    assert(id && last && last.state === 'unknown' && !last.id, '仅可用 --id 补登最近一条缺少编号的待核实投稿')
  const lookup = id ?? last?.id
  assert(lookup, '请提供 --id 核对线上稿件')
  const found = link
    ? last
    : items.find(r => r.id === lookup)
  const user = await requireAccount(adapter, ctx, found?.userId)
  const result = await adapter.status(ctx, lookup)
  assert(result.id === lookup, '平台返回的作品不匹配')
  if (link)
    assert(result.state !== 'unknown', '未核实作品，保留原记录')
  if (found && result.state !== 'unknown') {
    await exclusive(lock(task, user.id), async () => {
      const history = records(workspace, entry).history
      if (link)
        assert(!history.some(r => r.platform === adapter.id && r.id === lookup), '该作品已关联')
      const latest = history.find(r => r.time === found.time && r.platform === found.platform)
      assert.deepEqual(latest, found, '投稿记录已变化，请重新查询')
      saveReceipt(workspace, entry, {
        ...found,
        ...result,
        checked: new Date().toISOString(),
      })
    })
  }
  return result
}
