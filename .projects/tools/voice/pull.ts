import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { parseEnv, stripVTControlCharacters } from 'node:util'
import { safePath } from '../files.ts'

type Store = 'ai' | 'video-projects'

// ix env pull 会合并整个分组。只在内存中解析 setup 输出，不转发原始日志或异常。
function loadStore(store: Store): Record<string, unknown> {
  const args = [
    'env',
    'setup',
    store,
    '--profile',
    'default',
    '--json',
  ]
  const win = process.platform === 'win32'
  const result = spawnSync(win ? 'cmd.exe' : 'ix', win
    ? ['/d', '/c', 'ix', ...args]
    : args, {
    encoding: 'utf8',
    windowsHide: true,
    timeout: 60000,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  if (result.status !== 0)
    throw new Error(`读取 ${store} 失败，请检查 ix env 和 default 个人配置`)
  const rows = stripVTControlCharacters(result.stdout).split(/[\r\n]/).map(s => s.trim()).filter(s => s.startsWith('{') && s.endsWith('}'))
  if (rows.length === 1) {
    try {
      return JSON.parse(rows[0]!)
    }
    catch {}
  }
  throw new Error(`无法解析 ix env 的 ${store} 分组`)
}

export function pullVoiceEnv(root: string, model: string, load = loadStore) {
  const wanted = {
    DASHSCOPE_API_KEY: load('ai').DASHSCOPE_API_KEY,
    COSYVOICE_VOICE_ID: load('video-projects').COSYVOICE_VOICE_ID,
  }
  // 两次网络读取完成后再检查磁盘，保留等待期间用户对 .env 的编辑。
  const path = safePath(root, '.env')
  const original = existsSync(path)
    ? readFileSync(path, 'utf8')
    : ''
  const local = parseEnv(original)
  const additions: string[] = []
  const added: string[] = []
  for (const [name, value] of Object.entries(wanted)) {
    if (typeof value !== 'string' || !/^[\w.-]+$/.test(value))
      throw new Error(`ix env 中的 ${name} 缺失或格式异常`)
    if (name === 'COSYVOICE_VOICE_ID' && !value.startsWith(`${model}-`))
      throw new Error('音色与个人配音模型不匹配')
    if (local[name] === value)
      continue
    if (local[name] !== undefined)
      throw new Error(`本机 ${name} 与 ix env 不同，已保留原文件，请核对`)
    added.push(name)
    additions.push(`${name}=${value}`)
  }
  if (!added.length)
    return added

  const newline = original.includes('\r\n')
    ? '\r\n'
    : '\n'
  const prefix = original && !original.endsWith('\n')
    ? original + newline
    : original
  const next = prefix + additions.join(newline) + newline
  const parsed = parseEnv(next)
  if (Object.entries(wanted).some(([key, value]) => parsed[key] !== value))
    throw new Error('无法安全合并 .env，请检查原文件格式')
  const temp = join(root, `.env.${randomUUID()}.tmp`)
  try {
    writeFileSync(temp, next, { flag: 'wx', mode: 0o600 })
    renameSync(temp, path)
  }
  finally {
    rmSync(temp, { force: true })
  }
  return added
}
