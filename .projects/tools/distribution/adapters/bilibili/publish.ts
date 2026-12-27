import type { Context, Metadata, UploadResult } from '../../types.ts'
import { api } from './api/client.ts'
import { archive } from './archive.ts'
import { receipt } from './status.ts'

export async function publish(ctx: Context, data: Metadata, uploaded: UploadResult) {
  const result = await api<{ bvid: string }>(ctx, '/x/vu/web/add/v3', {
    body: archive(data, uploaded),
  })
  return receipt(result?.bvid)
}
