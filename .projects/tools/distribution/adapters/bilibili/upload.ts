import type { Context, Manifest } from '../../types.ts'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { open } from 'node:fs/promises'
import { basename, posix } from 'node:path'
import { categoryId } from './api/categories.ts'
import { json, request, web } from './api/client.ts'
import { cover } from './cover.ts'
import { validate } from './validate.ts'

interface Bucket {
  endpoint: string
  upos_uri: string
  auth: string
  chunk_size: number
  biz_id: number
}

const profile = 'ugcupos/bup'

function location(bucket: Bucket) {
  assert(bucket.auth && bucket.upos_uri?.startsWith('upos://') && bucket.biz_id, 'B 站未返回有效的 UPOS 上传信息')
  const base = bucket.endpoint.startsWith('//')
    ? `https:${bucket.endpoint}`
    : bucket.endpoint
  const url = new URL(base)
  assert(url.protocol === 'https:' && !url.username && !url.password && !url.port
    && ['.bilivideo.com', '.bilivideo.cn', '.bilibili.com'].some(domain => url.hostname.endsWith(domain)), '未识别的 UPOS 上传域名')
  url.pathname = `/${bucket.upos_uri.slice(7)}`
  url.search = ''
  url.hash = ''
  return url
}

export async function uploadVideo(ctx: Context, video: string, sha256: string) {
  const file = await open(video, 'r')
  const digest = createHash('sha256')
  try {
    const { size } = await file.stat()
    assert(size > 0 && size <= 4 * 1024 ** 3, '视频文件大小异常')
    const name = basename(video)
    const bucket = await web(ctx, '/preupload', {
      query: {
        name,
        size: String(size),
        r: 'upos',
        profile,
        ssl: '1',
        version: '2.14.0',
        build: '2140000',
      },
    })
    assert(bucket.OK === 1, 'B 站未批准上传，请核对登录状态和创作中心提示')
    const url = location(bucket)
    const step = Number(bucket.chunk_size)
    assert(Number.isSafeInteger(step) && step > 0 && step <= 128 * 1024 ** 2, 'UPOS 分片大小异常')
    const headers = { 'X-Upos-Auth': bucket.auth }
    const init = await json(await request(ctx, new URL('?uploads&output=json', url), { method: 'POST', headers }))
    const uploadId = init.upload_id
    assert(typeof uploadId === 'string' && uploadId, '未获得 UPOS 上传编号')
    const parts: { partNumber: number, eTag: string }[] = []
    for (let offset = 0; offset < size; offset += step) {
      const bytes = new Uint8Array(Math.min(step, size - offset))
      let done = 0
      while (done < bytes.length) {
        const { bytesRead } = await file.read(bytes, done, bytes.length - done, offset + done)
        assert(bytesRead, '视频读取中断')
        done += bytesRead
      }
      digest.update(bytes)
      const partNumber = parts.length + 1
      url.search = new URLSearchParams({
        uploadId,
        partNumber: String(partNumber),
        chunk: String(parts.length),
        chunks: String(Math.ceil(size / step)),
        total: String(size),
        size: String(bytes.length),
        start: String(offset),
        end: String(offset + bytes.length),
      }).toString()
      const response = await request(ctx, url, {
        method: 'PUT',
        headers: { ...headers, 'content-type': 'application/octet-stream' },
        body: bytes,
      })
      const result = await response.text()
      if (result.trim().startsWith('{')) {
        const ack = await json(new Response(result))
        assert(ack.OK === 1 || ack.code === 0, '分片未被接受，已停止合片')
      }
      parts.push({ partNumber, eTag: response.headers.get('etag') ?? 'etag' })
    }
    assert(digest.digest('hex') === sha256 && (await file.stat()).size === size, '上传期间定稿变化，未合片')
    url.search = new URLSearchParams({
      name,
      uploadId,
      biz_id: String(bucket.biz_id),
      output: 'json',
      profile,
    }).toString()
    const merged = await json(await request(ctx, url, {
      method: 'POST',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ parts }),
    }))
    assert(merged.OK === 1, 'B 站合片失败，未投稿')
    const filename = posix.parse(bucket.upos_uri).name
    assert(filename, '缺少上传文件标识')
    return {
      filename,
      cid: Number(bucket.biz_id),
    }
  }
  finally {
    await file.close()
  }
}

export async function upload(ctx: Context, data: Manifest) {
  validate(data)
  const category = await categoryId(ctx, data.options.category)
  const coverUrl = await cover(ctx, data)
  const video = await uploadVideo(ctx, data.video, data.sha256)
  return { ...video, coverUrl, category }
}
