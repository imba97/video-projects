import type { Account, Context } from '../../types.ts'
import type { Session } from './api/client.ts'
import assert from 'node:assert/strict'
import { get, session } from './api/client.ts'

export async function profile(ctx: Context, cookies: Session['cookies']): Promise<Account> {
  const query = { aid: '2906', device_platform: 'web', app_name: 'aweme_creator_platform' }
  const result = await get(ctx, 'profile', cookies, query)
  const id = String(result.user?.uid ?? '')
  const name = result.user?.nickname
  assert(/^[1-9]\d*$/.test(id) && typeof name === 'string' && name.trim(), '抖音账号数据缺少用户编号或昵称')
  return { id, name }
}

export async function account(ctx: Context, auth = session(ctx)) {
  const user = await profile(ctx, auth.cookies)
  assert(user.id === auth.userId, '抖音登录账号与保存记录不符，已停止查询')
  return user
}
