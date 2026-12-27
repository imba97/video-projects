import type { Entry, Workspace } from '../workspace.ts'
import type { Target } from './history.ts'
import type { Manifest } from './types.ts'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import sharp from 'sharp'
import { readText, safePath } from '../files.ts'
import { fileHash } from '../materials.ts'
import { probeMedia } from '../render/media.ts'
import { finalVideo } from '../versions.ts'

export function publicFields(source: string, overrides: Target = {}) {
  const fields = new Map<string, string>()
  const parts = source.split(/^ {0,3}#{1,6}[ \t]([^\n]*)$/gm)
  for (let i = 1; i < parts.length; i += 2) {
    const heading = parts[i].trim()
    if (!['标题', '简介', '标签'].includes(heading))
      continue
    assert(!fields.has(heading), `重复的投稿字段 ${heading}`)
    fields.set(heading, parts[i + 1].trim())
  }
  const title = overrides.title ?? fields.get('标题')
  const description = overrides.description ?? fields.get('简介')
  const tags = overrides.tags ?? fields.get('标签')?.split(/[,、，\n]/)
  assert(typeof title === 'string' && title.trim() && !title.includes('\n'), '请填写单行标题')
  assert(typeof description === 'string' && description.trim(), '请填写简介')
  assert(Array.isArray(tags) && tags.length && tags.every(t => typeof t === 'string' && t.trim()), '请填写标签')
  assert(![title, description, ...tags].some(s => /<!--|投稿备注|仅自己看/.test(s)), '公开文案中疑似夹有私人备注')
  return {
    title: title.trim(),
    description: description.trim(),
    tags: [
      ...new Set(tags.map(t => t.trim())),
    ],
  }
}

export function metadata(workspace: Workspace, entry: Entry, target: Target) {
  workspace.memory(entry)
  const path = workspace.record(entry, '投稿.md')
  assert(existsSync(path), '缺少投稿.md，请先填写封面链接、标题、简介和标签')
  return {
    ...publicFields(readText(path), target),
    options: target.options ?? {},
  }
}

export async function imageFile(workspace: Workspace, entry: Entry) {
  const text = readText(workspace.record(entry, '投稿.md'))
  const links = [
    ...text.split(/^## /m)[0].matchAll(/\[封面\]\((.+?)\)/g),
  ]
  assert(links.length === 1, '请在投稿.md 文首填写唯一的 [封面](相对路径)')
  const [link] = links
  const root = safePath(workspace.projects, entry.path)
  const value = decodeURIComponent(link[1])
  assert(!/^(?:[A-Z]:|[\\/])/i.test(value), '封面链接须使用相对路径')
  const src = resolve(workspace.mirror, entry.path, value)
  const name = relative(root, src)
  assert(!name.startsWith('..') && !name.includes(':') && /\.(?:png|jpe?g)$/i.test(name), '封面必须是本项目内的 JPG 或 PNG')
  const cover = safePath(root, name)
  assert(existsSync(cover), '请恢复投稿.md 链接的封面')
  const image = await sharp(cover).metadata()
  assert(['jpeg', 'png'].includes(image.format) && Math.abs(image.width / image.height - 16 / 9) < 0.01, '请使用一张 16:9 的横版封面')
  return {
    cover,
    coverHash: fileHash(cover),
    width: image.width,
    height: image.height,
  }
}

function trialVideo(workspace: Workspace, entry: Entry, file: string) {
  assert(/^[^./\\:][^/\\:]*\.mp4$/i.test(file), '试传请指定 previews/local 下的 MP4 文件名')
  const video = workspace.record(entry, `previews/local/${file}`)
  return {
    video,
    sha256: fileHash(video),
  }
}

export async function manifest(workspace: Workspace, entry: Entry, target: Target, preview?: string): Promise<Manifest> {
  const fields = metadata(workspace, entry, target)
  const image = await imageFile(workspace, entry)
  const final = preview === undefined
    ? finalVideo(workspace, entry)
    : trialVideo(workspace, entry, preview)
  const { streams } = probeMedia(final.video)
  assert(streams.some(s => s.codec_type === 'video') && streams.some(s => s.codec_type === 'audio'), '成片需要有效的视频轨和音轨')
  return {
    ...fields,
    ...final,
    ...image,
  }
}
