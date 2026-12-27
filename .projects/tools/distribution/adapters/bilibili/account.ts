import type { Context } from '../../types.ts'
import type { Session } from './api/client.ts'
import assert from 'node:assert/strict'
import { api, session } from './api/client.ts'

export async function account(ctx: Context, auth: Session = session(ctx)) {
  const user = await api<{ isLogin: boolean, mid: number, uname: string }>(ctx, 'https://api.bilibili.com/x/web-interface/nav', { auth })
  assert(user?.isLogin && user.uname && String(user.mid) === auth.DedeUserID, 'B 站登录账号不匹配，请重新扫码')
  return {
    id: String(user.mid),
    name: user.uname,
  }
}
