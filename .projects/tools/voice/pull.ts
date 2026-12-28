import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import process from 'node:process'
import { parseEnv, stripVTControlCharacters } from 'node:util'
import { safePath } from '../files.ts'
import { RecordBatch } from '../transaction.ts'
import { narration } from './config.ts'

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

function merge(batch: RecordBatch, path: string, wanted: Record<string, unknown>) {
  batch.watch(path)
  let next = existsSync(path)
    ? readFileSync(path, 'utf8')
    : ''
  const local = parseEnv(next)
  const newline = next.includes('\r\n')
    ? '\r\n'
    : '\n'
  const added: string[] = []
  for (const [name, value] of Object.entries(wanted)) {
    if (value === undefined || value === '')
      continue
    if (typeof value !== 'string' || !/^[\w.+=/-]+$/.test(value))
      throw new Error(`ix env 中的 ${name} 格式异常`)
    if (local[name] === value)
      continue
    if (local[name] !== undefined) {
      if (local[name] !== '')
        throw new Error(`本机 ${name} 与 ix env 不同，已保留原文件，请核对`)
      const blank = new RegExp(`^([ \\t]*(?:export[ \\t]+)?${name}[ \\t]*=[ \\t]*)(?:""|'')?([ \\t]*(?:#.*)?)$`, 'gm')
      if (Array.from(next.matchAll(blank)).length !== 1)
        throw new Error(`请核对 ${name} 的空值占位行`)
      next = next.replace(blank, (_, prefix, suffix) => prefix + value + suffix)
    }
    else {
      if (next && !next.endsWith('\n'))
        next += newline
      next += `${name}=${value}${newline}`
    }
    added.push(name)
  }
  if (added.length) {
    const parsed = parseEnv(next)
    if (added.some(name => parsed[name] !== wanted[name]))
      throw new Error('无法安全合并配音配置，请检查原文件格式')
    batch.set(path, next)
  }
  return added
}

export function pullVoiceEnv(root: string, load = loadStore) {
  const ai = load('ai')
  const project = load('video-projects')
  if (!ai.MINIMAX_VOICE_API_KEY)
    throw new Error('ix env 的 ai 分组缺少 MINIMAX_VOICE_API_KEY，已保留本机配置')
  if (!project.MINIMAX_VOICE_ID)
    throw new Error('ix env 的 video-projects 分组缺少 MINIMAX_VOICE_ID，已保留本机配置')
  if ((project.AI_VOICE_MODEL && project.AI_VOICE_MODEL !== narration.model)
    || (project.AI_VOICE_PROVIDER && project.AI_VOICE_PROVIDER !== narration.provider)) {
    throw new Error('ix env 的配音设置与 MiniMax Speech 2.8 HD 不匹配')
  }
  if (project.AI_VOICE_SPEED && !(Number(project.AI_VOICE_SPEED) >= 0.5 && Number(project.AI_VOICE_SPEED) <= 2))
    throw new Error('ix env 的 AI_VOICE_SPEED 应为 0.5～2 倍')
  const batch = new RecordBatch(0o600)
  const added = [
    ...merge(batch, safePath(root, '.env.ai'), {
      MINIMAX_VOICE_API_KEY: ai.MINIMAX_VOICE_API_KEY,
    }),
    ...merge(batch, safePath(root, '.env'), {
      MINIMAX_VOICE_ID: project.MINIMAX_VOICE_ID,
      AI_VOICE_PROVIDER: project.AI_VOICE_PROVIDER,
      AI_VOICE_MODEL: project.AI_VOICE_MODEL,
      AI_VOICE_SPEED: project.AI_VOICE_SPEED,
    }),
  ]
  batch.commit()
  return added
}
