import type { Context, Cover } from '../../types.ts'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { api } from './api/client.ts'
import { validateImage } from './validate.ts'

export async function cover(ctx: Context, image: Cover) {
  validateImage(image)
  const bytes = readFileSync(image.cover)
  assert(createHash('sha256').update(bytes).digest('hex') === image.coverHash, '封面已变化')
  const type = /\.png$/i.test(image.cover)
    ? 'image/png'
    : 'image/jpeg'
  const body = new URLSearchParams({ cover: `data:${type};base64,${bytes.toString('base64')}` })
  const result = await api<{ url: string }>(ctx, '/x/vu/web/cover/up', { body })
  assert(result?.url && URL.canParse(result.url), '未收到封面地址')
  return result.url
}
