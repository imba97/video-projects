import type { Account, Context, Manifest } from '../../types.ts'
import type { Kind } from './api/media.ts'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { readJson, safePath } from '../../../files.ts'
import { fingerprint } from '../../approval.ts'
import { privateJson } from '../../utils/session.ts'
import { get, session } from './api/client.ts'
import { form, validate } from './form.ts'
import { preview } from './preview.ts'
import { uploadFile } from './upload.ts'

type Asset = Awaited<ReturnType<typeof uploadFile>>

async function ready(ctx: Context, asset: Asset) {
  const auth = session(ctx)
  assert(auth.userId === asset.userId, '上传后账号已变化')
  const query = {
    aid: '2906',
    device_platform: 'web',
    app_name: 'aweme_creator_platform',
    video_id: asset.id,
  }
  let info = await get(ctx, 'videoInfo', auth.cookies, query)
  if (info.encode === 0) {
    await get(ctx, 'prepareVideo', auth.cookies, query)
    for (let round = 0; round < 15 && info.encode === 0; round++) {
      await delay(2000)
      info = await get(ctx, 'videoInfo', auth.cookies, query)
    }
  }
  assert(info.encode === 1 && Number(info.size) === asset.size && info.duration > 0 && info.width > 0 && info.height > 0, '视频已上传，暂未核实转码结果。请稍后复用回执重试')
  return {
    duration: Number(info.duration),
    width: Number(info.width),
    height: Number(info.height),
  }
}

export async function stage(ctx: Context, data: Manifest, user: Account, dir: string, replace: boolean) {
  validate(data)
  let reused = true
  async function asset(kind: Kind, hash: string) {
    const path = safePath(dir, `${kind}-${hash}.json`)
    const prior = readJson<Asset | null>(path, null)
    if (prior && !replace) {
      assert(prior.userId === user.id && prior.sha256 === hash && prior.kind === kind
        && prior.size === statSync(data[kind]).size && prior.id, '素材回执与账号或文件不一致')
      return prior
    }
    const result = await uploadFile(ctx, user.id, kind, data[kind], hash)
    privateJson(path, result)
    reused = false
    return result
  }

  const cover = await asset('cover', data.coverHash)
  const video = await asset('video', data.sha256)
  const meta = await ready(ctx, video)
  const fields = form(data, video.id, cover.id)
  privateJson(safePath(dir, 'form.json'), {
    userId: user.id,
    state: 'local-preview',
    sha256: data.sha256,
    coverHash: data.coverHash,
    meta,
    fields,
  })
  const page = preview(dir, data, user, fields, meta)
  return {
    uploaded: {
      videoId: video.id,
      coverUri: cover.id,
      width: data.width,
      height: data.height,
      formHash: fingerprint(fields),
    },
    reused,
    preview: page,
    parts: video.parts,
    duration: meta.duration,
  }
}
