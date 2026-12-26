import type { CloudFile, Inventory } from './huasheng.ts'
import type { Entry, Workspace } from './workspace.ts'
import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import { closeSync, openSync, readdirSync, readSync, statSync } from 'node:fs'
import { extname, posix } from 'node:path'
import { readJson, safePath, writeJson } from './files.ts'

const media = new Set(`mp4 mov mkv webm avi m4v mts m2ts mxf wmv flv ts
  png jpg jpeg webp gif heic heif bmp tiff tif svg raw dng
  wav mp3 flac aac m4a ogg opus wma aiff srt ass vtt
  psd ai aep prproj blend pdf`.split(/\s+/))

export function fileHash(path: string) {
  const hash = createHash('sha256')
  const fd = openSync(path, 'r')
  const block = Buffer.allocUnsafe(1024 * 1024)
  try {
    for (;;) {
      const length = readSync(fd, block)
      if (!length)
        return hash.digest('hex')
      hash.update(block.subarray(0, length))
    }
  }
  finally {
    closeSync(fd)
  }
}

interface FileInfo {
  stamp: string
  sha256: string
  bytes: number
}

function scan(root: string, cache: string) {
  const old = readJson<Record<string, FileInfo>>(cache, {})
  const current = new Map<string, FileInfo>()
  function walk(dir: string) {
    const children = readdirSync(dir
      ? safePath(root, dir)
      : root, { withFileTypes: true })
    for (const item of children) {
      if (item.isSymbolicLink() || item.name.startsWith('.') || item.name === 'node_modules')
        continue
      const relative = posix.join(dir, item.name)
      if (item.isDirectory()) {
        walk(relative)
        continue
      }
      if (!item.isFile() || !media.has(extname(relative).slice(1).toLowerCase()))
        continue
      const path = safePath(root, relative)
      const stat = statSync(path, { bigint: true })
      const stamp = [stat.size, stat.mtimeNs, stat.ino].join(':')
      const sha256 = old[relative]?.stamp === stamp
        ? old[relative].sha256
        : fileHash(path)
      current.set(relative, {
        sha256,
        stamp,
        bytes: Number(stat.size),
      })
    }
  }
  walk('')
  if (current.size || Object.keys(old).length)
    writeJson(cache, Object.fromEntries(current))
  return current
}

export interface Asset {
  paths: string[]
  cloud: CloudFile[]
  clip_ids: string[]
  sha256?: string
  bytes?: number
}

function emptyAsset(): Asset {
  return { paths: [], cloud: [], clip_ids: [] }
}

export class Materials {
  readonly assets: Asset[]
  readonly local = new Map<string, Asset>()
  private path: string
  private root: string

  constructor(workspace: Workspace, entry: Entry) {
    this.path = workspace.record(entry, 'materials.json')
    this.root = safePath(workspace.projects, entry.path)
    this.assets = readJson<{ assets: Asset[] }>(this.path, { assets: [] }).assets
    const current = scan(this.root, workspace.record(entry, '.cache/files.json'))
    const byHash = new Map(this.assets.filter(a => a.sha256).map(a => [a.sha256, a]))
    for (const [relative, { sha256, bytes }] of current) {
      let asset = byHash.get(sha256)
      if (!asset) {
        asset = {
          ...emptyAsset(),
          sha256,
          bytes,
        }
        this.assets.push(asset)
        byHash.set(sha256, asset)
      }
      if (!asset.paths.includes(relative))
        asset.paths.push(relative)
      this.local.set(relative, asset)
    }
  }

  save() {
    writeJson(this.path, { assets: this.assets })
  }

  summary() {
    const remote = this.assets.filter(a => a.cloud.length).length
    const present = new Set(this.local.values()).size
    return `素材 ${this.assets.length} 份，已关联 ${remote} 份，本机存在 ${present} 份，未在本机找到 ${this.assets.length - present} 份`
  }

  refresh(items: Inventory) {
    for (const asset of this.assets) {
      for (const saved of asset.cloud) {
        if (saved.origin === 'flow')
          continue
        const item = items.get(`${saved.origin}:${saved.id}`)
        if (item)
          Object.assign(saved, item)
        else
          console.warn(`云端本次未列出 ${saved.origin} ${saved.id}，保留关联`)
      }
    }
  }

  select(relative: string) {
    const key = relative.replaceAll('\\', '/')
    const asset = this.local.get(key)
    if (!asset)
      throw new Error('请指定项目内存在的媒体相对路径')
    const path = safePath(this.root, key)
    if (fileHash(path) !== asset.sha256)
      throw new Error('文件内容刚发生变化，请重新扫描')
    return { path, asset }
  }

  link(item: CloudFile, local?: Asset, clip?: string) {
    const known = this.assets.find(a => a.cloud.some(c => c.origin === item.origin && c.id === item.id))
    if (local && item.bytes && local.bytes !== Number(item.bytes))
      throw new Error('本地文件大小与云端记录不同，未关联')
    const asset = local ?? known ?? emptyAsset()
    if (known && known !== asset) {
      if (known.sha256)
        throw new Error('此 ID 已关联其他内容，请先核对')
      this.assets.splice(this.assets.indexOf(known), 1)
      asset.cloud.push(...known.cloud)
      asset.clip_ids.push(...known.clip_ids)
    }
    if (!known) {
      if (!local)
        this.assets.push(asset)
      asset.cloud.push(item)
    }
    if (clip && !asset.clip_ids.includes(clip))
      asset.clip_ids.push(clip)
  }
}
