import type { Context } from '../../../types.ts'
import assert from 'node:assert/strict'
import { readJson } from '../../../../files.ts'

export const cookieNames = [
  'SESSDATA',
  'bili_jct',
  'DedeUserID',
  'DedeUserID__ckMd5',
  'sid',
] as const
export type Session = Partial<Record<typeof cookieNames[number], string>>

export function sessionKey(alias: string) {
  return alias === 'default'
    ? 'BILIBILI_SESSION'
    : `BILIBILI_SESSION_${alias.toUpperCase().replaceAll('_', '_1').replaceAll('-', '_0')}`
}

export function assertSession(session: Session | null): asserts session is Session {
  assert(session?.SESSDATA && session.bili_jct && /^\d+$/.test(session.DedeUserID ?? ''), 'Web 会话不完整，请重新扫码')
  for (const key of cookieNames) {
    const value: string | undefined = session[key]
    if (value !== undefined)
      assert(typeof value === 'string' && /^[\x21-\x7E]+$/.test(value) && !value.includes(';'), 'Cookie 格式错误')
  }
}

export function session(ctx: Context) {
  const key = sessionKey(ctx.alias)
  let value: Session | null
  try {
    value = ctx.env[key]
      ? JSON.parse(ctx.env[key])
      : ctx.env.CI
        ? null
        : readJson<Session | null>(ctx.file, null)
  }
  catch {
    throw new Error(`请核对 ${key} 或本地会话的 JSON 格式`)
  }
  assert(value, ctx.env.CI
    ? `CI 未注入 ${key}`
    : `请先执行 pnpm videos dist login bilibili --account ${ctx.alias}`)
  assertSession(value)
  return value
}

export async function request(ctx: Context, url: URL, init: RequestInit = {}) {
  const response = await ctx.request(url, {
    ...init,
    redirect: 'error',
    signal: AbortSignal.timeout(120000),
  }).catch(() => {
    throw new Error(`B 站 ${url.hostname} 网络异常，已停止`)
  })
  if (!response.ok)
    throw new Error(`B 站 HTTP ${response.status}，请核对会话和平台提示`)
  return response
}

export async function json(response: Response) {
  const result = await response.json().catch(() => null)
  assert(result && typeof result === 'object', 'B 站返回格式异常')
  return result
}

export function unwrap<T>(body: { code: number, data: T }): T {
  if (body.code === -101)
    throw new Error('B 站登录已失效，请在本机重新扫码，并更新 CI Secret')
  if (body.code !== 0) {
    throw new Error(`B 站返回错误码 ${Number.isInteger(body.code)
      ? body.code
      : '未知'}，如需验证请本人在官方客户端处理`)
  }
  return body.data
}

export async function web(ctx: Context, path: string, opts: {
  query?: Record<string, string>
  body?: Record<string, unknown> | URLSearchParams
  auth?: Session
} = {}) {
  const auth = opts.auth ?? session(ctx)
  assertSession(auth)
  const url = new URL(path, 'https://member.bilibili.com')
  assert(['https://member.bilibili.com', 'https://api.bilibili.com'].includes(url.origin), '拒绝向非目标站点发送会话')
  const headers = new Headers({
    cookie: cookieNames.filter(key => auth[key]).map(key => `${key}=${auth[key]}`).join('; '),
    referer: 'https://member.bilibili.com/',
    origin: 'https://member.bilibili.com',
  })
  url.search = new URLSearchParams(opts.query).toString()
  let body: string | URLSearchParams | undefined
  if (opts.body instanceof URLSearchParams) {
    body = opts.body
    body.set('csrf', auth.bili_jct!)
  }
  else if (opts.body) {
    headers.set('content-type', 'application/json')
    url.searchParams.set('csrf', auth.bili_jct!)
    url.searchParams.set('t', String(Date.now()))
    body = JSON.stringify(opts.body)
  }
  return json(await request(ctx, url, {
    method: body ? 'POST' : 'GET',
    headers,
    body,
  }))
}

export async function api<T>(ctx: Context, path: string, opts?: Parameters<typeof web>[2]) {
  return unwrap<T>(await web(ctx, path, opts))
}
