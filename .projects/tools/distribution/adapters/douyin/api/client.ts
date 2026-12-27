import type { Context } from '../../../types.ts'
import assert from 'node:assert/strict'
import { readJson } from '../../../../files.ts'
import { sessionVariable } from '../../../utils/session.ts'

export const origin = 'https://creator.douyin.com'
export const endpoints = {
  profile: '/web/api/media/user/info/',
  works: '/janus/douyin/creator/pc/work_list',
  uploadAuth: '/web/api/media/upload/auth/v5/',
  prepareVideo: '/web/api/media/video/enable/',
  videoInfo: '/web/api/media/video/transend/',
} as const

const names = [
  'sessionid',
  'sessionid_ss',
  'sid_guard',
  'sid_tt',
  'uid_tt',
  'uid_tt_ss',
  'ttwid',
] as const
type Cookies = Partial<Record<typeof names[number], string>>
export interface Session {
  userId: string
  cookies: Cookies
}

export function selectCookies(items: { name: string, value: string }[]) {
  const cookies: Cookies = {}
  for (const key of names) {
    const value = items.find(item => item.name === key)?.value
    if (value) {
      assert(/^[\x21-\x7E]+$/.test(value) && !value.includes(';'), '抖音会话格式错误')
      cookies[key] = value
    }
  }
  return cookies
}

export function session(ctx: Context): Session {
  const key = sessionVariable('douyin', ctx.alias)
  let value: Session | null
  try {
    value = ctx.env[key]
      ? JSON.parse(ctx.env[key])
      : ctx.env.CI
        ? null
        : readJson(ctx.file, null)
  }
  catch {
    throw new Error('抖音会话 JSON 无效，请核对配置')
  }
  assert(value, ctx.env.CI
    ? `CI 未注入 ${key}`
    : `请先执行 pnpm videos dist login douyin --account ${ctx.alias}`)
  assert(typeof value.userId === 'string' && /^[1-9]\d*$/.test(value.userId) && value.cookies, '抖音账号记录无效')
  return value
}

export function get(ctx: Context, key: keyof typeof endpoints, cookies: Cookies, query: Record<string, string>) {
  return request(ctx, cookies, new URL(endpoints[key], origin), query)
}

export function createVideo(ctx: Context, cookies: Cookies, item: object) {
  const url = new URL('/web/api/media/aweme/create_v2/', origin)
  return request(ctx, cookies, url, {
    aid: '2906',
    read_aid: '2906',
    device_platform: 'web',
    app_name: 'aweme_creator_platform',
  }, JSON.stringify({ item }))
}

async function request(ctx: Context, cookies: Cookies, url: URL, query: Record<string, string>, body?: string) {
  url.search = new URLSearchParams(query).toString()
  const auth = selectCookies(Object.entries(cookies).map(([name, value]) => ({ name, value })))
  assert(auth.sessionid || auth.sessionid_ss, '抖音会话不完整，请重新扫码')
  const response = await ctx.request(url, {
    method: body ? 'POST' : 'GET',
    body,
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
    headers: {
      ...body
        ? { 'Content-Type': 'application/json', 'Origin': origin }
        : {},
      'accept': 'application/json',
      'referer': `${origin}/`,
      'cookie': Object.entries(auth).map(([k, v]) => `${k}=${v}`).join('; '),
      'Agw-Js-Conv': 'str',
    },
  }).catch(() => {
    throw new Error('抖音请求失败，请核对网络和登录状态')
  })
  assert(response.ok, `抖音 HTTP ${response.status}，请核对登录或在官方页面完成验证`)
  let result
  try {
    // 作品 ID 和翻页游标可能超过 JS 安全整数范围。
    result = JSON.parse(await response.text(), (_key, value, source?: { source: string }) => {
      if (typeof value === 'number' && Number.isInteger(value) && !Number.isSafeInteger(value)) {
        assert(source?.source)
        return source.source
      }
      return value
    })
  }
  catch {
    throw new Error('抖音未返回有效 JSON，请检查官方页面是否需要验证')
  }
  const code = result?.status_code
  if ([4, 8, 14, 15384].includes(code))
    throw new Error('抖音登录已失效，请重新扫码')
  if (code !== 0) {
    const action = body ? '投稿' : '查询'
    throw new Error(`抖音${action}失败，状态码 ${Number.isSafeInteger(code)
      ? code
      : '未知'}，请在官方页面核对`)
  }
  return result
}
