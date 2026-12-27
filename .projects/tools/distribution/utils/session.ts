import type { Workspace } from '../../workspace.ts'
import type { AccountAdapter, Context } from '../types.ts'
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { parseEnv } from 'node:util'
import { directory, readText, safePath } from '../../files.ts'

export function accountAlias(alias: string) {
  if (!/^[a-z0-9][a-z0-9_-]{0,39}$/.test(alias))
    throw new Error('账号别名请用小写字母、数字、下划线和短横线，首位用字母或数字')
  return directory(alias)
}

export function sessionFile(workspace: Workspace, platform: string, alias: string) {
  return safePath(workspace.mirror, `library/.cache/distribution/${accountAlias(platform)}/${accountAlias(alias)}/web-session.json`)
}

export function sessionVariable(platform: string, alias: string) {
  const key = `${platform.toUpperCase()}_SESSION`
  return alias === 'default'
    ? key
    : `${key}_${alias.toUpperCase().replaceAll('_', '_1').replaceAll('-', '_0')}`
}

export function context(workspace: Workspace, adapter: AccountAdapter, alias: string): Context {
  const file = sessionFile(workspace, adapter.id, alias)
  const envFile = process.env.CI
    ? undefined
    : safePath(workspace.root, '.env')
  const local = envFile && existsSync(envFile)
    ? parseEnv(readText(envFile))
    : {}
  const prefix = `${adapter.id.toUpperCase()}_`
  const env = Object.fromEntries(Object.entries({
    ...local,
    ...process.env,
  })
    .filter(([name]) => name === 'CI' || name.startsWith(prefix)))
  return {
    alias,
    file,
    env,
    request: fetch,
  }
}

export function privateJson(file: string, data: unknown) {
  const dir = dirname(file)
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const tmp = join(dir, `.${randomUUID()}.tmp`)
  try {
    writeFileSync(tmp, JSON.stringify(data), { mode: 0o600, flag: 'wx' })
    renameSync(tmp, file)
  }
  finally {
    rmSync(tmp, { force: true })
  }
}

export async function requireAccount(adapter: AccountAdapter, ctx: Context, expected?: string) {
  const user = await adapter.account(ctx)
  if (expected && user.id !== expected)
    throw new Error('当前账号与原记录不符，已停止')
  return user
}
