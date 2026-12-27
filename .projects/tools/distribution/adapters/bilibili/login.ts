import type { Context } from '../../types.ts'
import type { Session } from './api/client.ts'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { readJson } from '../../../files.ts'
import { privateJson } from '../../utils/session.ts'
import { account } from './account.ts'
import { assertSession, cookieNames, json, request, sessionKey, unwrap } from './api/client.ts'

const root = 'https://passport.bilibili.com/x/passport-login/web/qrcode/'

export async function generate(ctx: Context) {
  const result = unwrap<{ url: string, qrcode_key: string }>(await json(await request(ctx, new URL('generate', root))))
  assert(result?.qrcode_key && URL.canParse(result.url) && ['https://account.bilibili.com', 'https://passport.bilibili.com'].includes(new URL(result.url).origin), '未获得有效的 B 站二维码')
  return result
}

export async function poll(ctx: Context, key: string) {
  const url = new URL('poll', root)
  url.searchParams.set('qrcode_key', key)
  const response = await request(ctx, url)
  const data = unwrap<{ code: number }>(await json(response))
  if (data.code === 86101 || data.code === 86090)
    return data.code
  assert(data.code === 0, data.code === 86038
    ? '二维码已过期，请重新登录'
    : '扫码未成功，请核对手机提示')
  const auth: Session = {}
  for (const line of response.headers.getSetCookie()) {
    const pair = line.split(';', 1)[0]
    const name = cookieNames.find(k => pair.startsWith(`${k}=`))
    if (name)
      auth[name] = pair.slice(name.length + 1)
  }
  assertSession(auth)
  const user = await account(ctx, auth)
  const old = readJson<Session | null>(ctx.file, null)
  assert(!old?.DedeUserID || old.DedeUserID === user.id, '该别名绑定其他账号，请通过 --account 指定新别名')
  privateJson(ctx.file, auth)
  return user
}

export async function login(ctx: Context, qrFile = false) {
  assert(!ctx.env.CI, 'CI 请注入扫码会话，无法交互登录')
  assert(!ctx.env[sessionKey(ctx.alias)], '当前会话由环境变量提供，请先移除该变量再扫码')
  const { default: qr } = await import('qrcode')
  const { url, qrcode_key: key } = await generate(ctx)
  const file = `${ctx.file}.${randomUUID()}.png`
  try {
    if (qrFile) {
      mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
      writeFileSync(file, await qr.toBuffer(url, { width: 420 }), { flag: 'wx', mode: 0o600 })
      console.error(file)
    }
    else {
      console.error(await qr.toString(url, { type: 'terminal', small: true }))
    }
    console.error('请使用哔哩哔哩 App 扫码并确认登录。')
    const deadline = Date.now() + 180000
    let scanned = false
    while (Date.now() < deadline) {
      await delay(2000)
      const result = await poll(ctx, key)
      if (typeof result === 'object') {
        console.log(JSON.stringify(result))
        return
      }
      if (result === 86090 && !scanned) {
        scanned = true
        console.error('已扫码，请在手机上确认。')
      }
    }
    throw new Error('扫码超时，请重新执行 login')
  }
  finally {
    if (qrFile)
      rmSync(file, { force: true })
  }
}
