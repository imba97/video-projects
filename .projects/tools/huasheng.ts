import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'

export type Run = (...args: string[]) => unknown
export type Id = string | number
export interface CloudFile {
  origin: 'library' | 'upload' | 'flow'
  id: string
  name: string
  kind?: string
  bytes?: number
  status?: string
  folder?: string | null
}

export type Inventory = Map<string, CloudFile>

export function hsBinary() {
  const home = process.env.HS_HOME || join(homedir(), '.hs')
  const binary = join(home, 'bin', process.platform === 'win32'
    ? 'hs.exe'
    : 'hs')
  return existsSync(binary)
    ? binary
    : 'hs'
}

export const hs: Run = (...args) => {
  const result = spawnSync(hsBinary(), [...args, '--json', '--deadline', '90'], {
    encoding: 'utf8',
    windowsHide: true,
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, HS_PID_REQUIRED: '1', HS_NO_UPDATE_CHECK: '1' },
  })
  if (result.error)
    throw result.error
  if (result.status !== 0) {
    const code = /"code":\s*"([A-Z_0-9]+)"/.exec(result.stderr)?.[1] ?? result.status
    throw new Error(`hs ${args.slice(0, 2).join(' ')} 失败（${code}），请检查登录和网络`)
  }
  // 超过 JavaScript 安全整数范围的素材 ID 按原始十进制文本读取。
  return JSON.parse(result.stdout, (_key, value, context?: { source: string }) =>
    context && Number.isInteger(value) && !Number.isSafeInteger(value)
      ? context.source
      : value)
}

export interface MaterialState {
  status?: string | number
  status_label?: string
}

export function materialStatus(file: MaterialState) {
  return file.status_label || String(file.status ?? 'unknown')
}

interface Lists {
  projects: { pid: Id, name: string }
  materials: MaterialState & { id: Id, name: string, is_folder?: boolean, kind?: string, bytes?: number }
}

type Page<K extends keyof Lists> = Record<K, Lists[K][]> & {
  total: number
  folders?: { id: Id, name: string }[]
}

export function listing<K extends keyof Lists>(run: Run, key: K, ...args: string[]) {
  const fetch = (limit: number) => run(...args, '--limit', String(limit)) as Page<K>
  let result = fetch(100)
  if (result.total > 100)
    result = fetch(result.total)
  if (result[key].length + (result.folders?.length ?? 0) < result.total)
    console.warn(`注意：${args.join(' ')} 返回不完整，仅核对可见项目，不据此删除记录。`)
  return result
}

export function cleanText(value: string) {
  return value.replace(/https?:\/\/[^\s<>"']+/gi, '[链接已省略]')
}

// 查询单个素材时只访问对应来源，找到目标后不再读取剩余文件夹。
export function catalog(run: Run, target?: { origin: 'library' | 'upload', id: string }) {
  const list = (...args: string[]) => listing(run, 'materials', 'material', 'ls', ...args)
  const library = target?.origin === 'upload'
    ? undefined
    : list()
  const items: Inventory = new Map()
  const folders = new Map(library?.folders?.map(f => [
    String(f.id),
    f.name,
  ]))

  function collect(data: Page<'materials'>, origin: CloudFile['origin'], folder: string | null = null) {
    for (const file of data.materials) {
      if (file.is_folder)
        continue
      const id = String(file.id)
      items.set(`${origin}:${id}`, {
        id,
        origin,
        folder,
        name: cleanText(file.name),
        kind: file.kind,
        bytes: file.bytes,
        status: materialStatus(file),
      })
    }
  }
  if (library) {
    collect(library, 'library')
    for (const folder of folders.keys()) {
      if (target && items.has(`library:${target.id}`))
        break
      collect(list('--folder', folder), 'library', folder)
    }
  }
  if (target?.origin !== 'library')
    collect(list('--uploads'), 'upload')
  return { items, folders }
}
