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

interface Asset {
  paths: string[]
  sha256: string
  bytes: number
}

export class Materials {
  readonly assets: Asset[]
  readonly local = new Map<string, Asset>()

  constructor(workspace: Workspace, entry: Entry) {
    const path = workspace.record(entry, 'materials.json')
    const root = safePath(workspace.projects, entry.path)
    const { assets } = readJson<{ assets: Asset[] }>(path, { assets: [] })
    this.assets = assets
      .filter(a => a.paths.length && a.sha256)
      .map(({ paths, sha256, bytes }) => ({ paths, sha256, bytes }))
    const current = scan(root, workspace.record(entry, '.cache/files.json'))
    const byHash = new Map(this.assets.map(a => [a.sha256, a]))
    for (const [relative, { sha256, bytes }] of current) {
      let asset = byHash.get(sha256)
      if (!asset) {
        asset = {
          paths: [],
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

  summary() {
    const present = new Set(this.local.values()).size
    return `素材 ${this.assets.length} 份，本机存在 ${present} 份，未在本机找到 ${this.assets.length - present} 份`
  }
}
