import type { Context, WorkPage } from '../../types.ts'
import assert from 'node:assert/strict'
import { account } from './account.ts'
import { get, session } from './api/client.ts'

export async function works(ctx: Context, count: number, cursor: string): Promise<WorkPage> {
  assert(Number.isInteger(count) && count > 0 && count <= 12, '每页作品数请填写 1 到 12 的整数')
  assert(/^\d{1,20}$/.test(cursor), '作品列表游标格式错误')
  const auth = session(ctx)
  const user = await account(ctx, auth)
  const data = await get(ctx, 'works', auth.cookies, {
    status: '0',
    count: String(count),
    max_cursor: cursor,
    scene: 'star_atlas',
    device_platform: 'android',
    creator_pc_work_manage_version: '1',
    aid: '1128',
  })
  assert(Array.isArray(data.aweme_list), '抖音作品列表结构不匹配')
  const items = data.aweme_list.map((item: Record<string, unknown>) => {
    const id = String(item.aweme_id ?? '')
    assert(/^[1-9]\d*$/.test(id), '抖音作品缺少编号')
    const title = [item.item_title, item.desc, item.title].find(v => typeof v === 'string' && v.trim())
    return {
      id,
      title: typeof title === 'string'
        ? title
        : '',
      createdAt: typeof item.create_time === 'number'
        ? item.create_time
        : undefined,
    }
  })
  const nextCursor = [true, 1, '1'].includes(data.has_more)
    ? String(data.max_cursor)
    : null
  assert(!nextCursor || (/^\d{1,20}$/.test(nextCursor) && nextCursor !== cursor), '作品翻页游标异常')
  return {
    account: user,
    items,
    nextCursor,
    total: Number.isSafeInteger(data.total)
      ? data.total
      : undefined,
  }
}
