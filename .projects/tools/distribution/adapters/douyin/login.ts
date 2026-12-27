import type { Browser } from 'playwright-core'
import type { Context } from '../../types.ts'
import type { Session } from './api/client.ts'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
import { readJson } from '../../../files.ts'
import { exclusive } from '../../approval.ts'
import { privateJson, sessionVariable } from '../../utils/session.ts'
import { profile } from './account.ts'
import { origin, selectCookies } from './api/client.ts'

export async function saveLogin(ctx: Context, cookies: Session['cookies']) {
  const user = await profile(ctx, cookies)
  const previous = readJson<Session | null>(ctx.file, null)
  assert(!previous || previous.userId === user.id, '该别名已绑定其他抖音账号，请使用 --account 指定新别名')
  privateJson(ctx.file, { userId: user.id, cookies })
  return user
}

async function launch() {
  const { chromium } = await import('playwright-core')
  for (const channel of ['chrome', 'msedge']) {
    try {
      return await chromium.launch({ channel, headless: false, chromiumSandbox: true })
    }
    catch {
      // 继续检查本机安装的另一个浏览器。
    }
  }
  throw new Error('无法打开抖音登录窗口，请检查本机 Chrome 或 Edge')
}

async function authorize(browser: Browser, ctx: Context) {
  const isolated = await browser.newContext({ viewport: null, acceptDownloads: false })
  const page = await isolated.newPage()
  await page.goto(`${origin}/`, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {
    throw new Error('未能打开抖音创作者中心，请核对本机网络或窗口状态')
  })
  console.error('已打开抖音官方登录页，请使用抖音 App 扫码确认。关闭窗口可取消。')
  const deadline = Date.now() + 300000
  while (Date.now() < deadline) {
    if (!browser.isConnected() || page.isClosed())
      throw new Error('已取消抖音登录')
    const cookies = selectCookies(await isolated.cookies(origin))
    if (cookies.sessionid || cookies.sessionid_ss) {
      await delay(1000)
      const current = selectCookies(await isolated.cookies(origin))
      return saveLogin(ctx, current)
    }
    await delay(1200)
  }
  throw new Error('抖音扫码超时，请重新登录')
}

export async function login(ctx: Context, qrFile = false) {
  assert(!ctx.env.CI, 'CI 请注入抖音会话，禁止启动登录窗口')
  assert(!ctx.env[sessionVariable('douyin', ctx.alias)], '请先移除当前账号的环境变量再扫码')
  assert(!qrFile, '抖音请直接在官方窗口扫码，不导出二维码')
  await exclusive(`${ctx.file}.lock`, async () => {
    const browser = await launch()
    try {
      const user = await authorize(browser, ctx)
      console.log(JSON.stringify(user))
    }
    finally {
      await browser.close()
    }
  })
}
