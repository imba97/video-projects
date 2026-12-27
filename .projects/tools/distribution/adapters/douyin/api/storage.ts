import type { FileHandle } from 'node:fs/promises'
import type { Context } from '../../../types.ts'
import type { Kind } from './media.ts'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { crc32 } from 'node:zlib'
import { origin } from './client.ts'
import { send } from './media.ts'

interface UploadNode {
  UploadHost?: string
  UploadHosts?: string[]
  SessionKey: string
  Vid?: string
  StoreInfos: { Auth: string, StoreUri: string, UploadID?: string }[]
}

export function storage(node: UploadNode, userId: string) {
  const host = node?.UploadHost ?? node?.UploadHosts?.[0]
  const store = node?.StoreInfos?.[0]
  assert(host && /^tos-[\w.-]+\.(?:bytedancevod|douyin|bytedance|byteimg)\.com$/i.test(host), '未知抖音上传域名')
  assert(node.SessionKey && store?.Auth && store.StoreUri && /^[\w./-]+$/.test(store.StoreUri)
    && !store.StoreUri.includes('..'), '抖音未返回有效的上传位置')
  return {
    target: `https://${host}/upload/v1/${store.StoreUri}`,
    headers: {
      'Authorization': store.Auth,
      'X-Storage-U': userId,
      'origin': origin,
      'referer': `${origin}/`,
    },
    uploadId: store.UploadID,
    uri: store.StoreUri,
    vid: node.Vid,
    sessionKey: node.SessionKey,
  }
}

type Target = ReturnType<typeof storage>

async function post(ctx: Context, target: Target, query: Record<string, string>, body?: Uint8Array<ArrayBuffer> | string, crc?: string) {
  const url = new URL(target.target)
  url.search = new URLSearchParams(query).toString()
  const headers = new Headers(target.headers)
  if (crc) {
    headers.set('Content-CRC32', crc)
    headers.set('content-type', 'application/octet-stream')
  }
  const reply = await send(ctx, url, { method: 'POST', headers, body }, '抖音文件传输')
  assert(reply.code === 2000, `存储服务未接受上传，错误码 ${Number.isInteger(reply.code)
    ? reply.code
    : '未知'}`)
  return reply.data
}

async function read(file: FileHandle, offset: number, length: number) {
  const bytes = new Uint8Array(length)
  let count = 0
  while (count < length) {
    const { bytesRead } = await file.read(bytes, count, length - count, offset + count)
    assert(bytesRead, '抖音上传时源文件读取中断')
    count += bytesRead
  }
  return bytes
}

export async function transfer(ctx: Context, target: Target, kind: Kind, file: FileHandle, size: number, expected: string) {
  const block = 8 * 1024 ** 2
  const multipart = kind === 'video' && size > block
  let uploadid = target.uploadId
  if (multipart && !uploadid) {
    const init = await post(ctx, target, { uploadmode: 'part', phase: 'init' })
    uploadid = init?.uploadid
    assert(uploadid, '抖音未返回分片上传编号')
  }
  const sha = createHash('sha256')
  const parts: string[] = []
  for (let offset = 0; offset < size; offset += block) {
    const bytes = await read(file, offset, multipart
      ? Math.min(size - offset, block)
      : size)
    sha.update(bytes)
    const crc = crc32(bytes).toString(16).padStart(8, '0')
    const part = String(parts.length + 1)
    const ack = await post(ctx, target, multipart
      ? {
          uploadid: uploadid!,
          part_number: part,
          phase: 'transfer',
          part_offset: String(offset),
        }
      : {}, bytes, crc)
    if (ack?.crc32)
      assert(ack.crc32 === crc, '抖音返回的文件校验值不符')
    parts.push(`${part}:${crc}`)
    if (!multipart)
      break
  }
  assert(sha.digest('hex') === expected && (await file.stat()).size === size, '素材上传期间发生变化，停止确认')
  if (multipart) {
    const merged = await post(ctx, target, { uploadmode: 'part', phase: 'finish', uploadid: uploadid! }, parts.join(','))
    assert(merged?.key, '抖音未确认合片')
  }
  return parts.length
}
