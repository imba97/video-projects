import type { Context, Metadata, Receipt, StagedUpload } from '../../types.ts'
import assert from 'node:assert/strict'
import { fingerprint } from '../../approval.ts'
import { createVideo, session } from './api/client.ts'
import { form } from './form.ts'
import { works } from './works.ts'

function validId(id: string) {
  return /^[1-9]\d{0,19}$/.test(id)
}

export function submission(data: Metadata, uploaded: StagedUpload) {
  const { width, height, videoId, coverUri, formHash } = uploaded
  const item = form({ ...data, width, height }, videoId, coverUri)
  assert(fingerprint(item) === formHash, '发布表单与预览不符，请重新执行 upload 并确认')
  return item
}

// 只发送确认过的单条视频。网络中断、二次验证或缺少作品编号时均不重试。
export async function publish(ctx: Context, item: object, userId: string): Promise<Receipt> {
  const auth = session(ctx)
  assert(auth.userId === userId, '抖音投稿账号已变化')
  const response = await createVideo(ctx, auth.cookies, item)
  const id = String(response.item_id ?? '')
  assert(validId(id), '抖音未返回有效作品编号，请在创作者中心核对，勿重复投稿')
  return { id, state: 'submitted' }
}

// 作品列表只能证实账号收到该稿件，不能据此推断已公开或已过审。
export async function status(ctx: Context, id: string): Promise<Receipt> {
  assert(validId(id), '抖音作品编号无效')
  let cursor: string | null = '0'
  for (let page = 0; cursor && page < 5; page++) {
    const result = await works(ctx, 12, cursor)
    if (result.items.some(item => item.id === id))
      return { id, state: 'submitted' }
    cursor = result.nextCursor
  }
  return { id, state: 'unknown' }
}
