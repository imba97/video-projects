import type { Context, Cover, EditPlan, Metadata } from '../../types.ts'
import assert from 'node:assert/strict'
import { categoryId } from './api/categories.ts'
import { api } from './api/client.ts'
import { cover } from './cover.ts'
import { receipt, view } from './status.ts'
import { validateImage, validateTags, validateText } from './validate.ts'

async function current(ctx: Context, id: string) {
  const { archive, videos } = await view(ctx, id)
  const { title, desc, cover, tid, no_reprint, tag, aid } = archive
  assert(title && typeof desc === 'string' && cover && Number.isInteger(tid) && [0, 1].includes(no_reprint)
    && typeof tag === 'string' && Number.isSafeInteger(aid) && aid > 0, '稿件详情字段不全，停止编辑')
  assert(videos?.length && videos.every(v => v.aid === aid && v.cid > 0 && v.filename), '原视频分 P 信息不完整，停止编辑')
  const parts = videos.map(({ cid, filename, title, desc }) => ({ cid, filename, title, desc }))
  return {
    values: {
      title,
      desc,
      cover,
      tid,
      no_reprint,
      tag,
    },
    archive,
    parts,
  }
}

export async function edit(ctx: Context, id: string, fields: string[], data: Metadata, image?: Cover): Promise<EditPlan> {
  assert(fields.length && fields.every(f => [
    'title',
    'description',
    'tags',
    'category',
    'noReprint',
    'cover',
  ].includes(f)), '可编辑字段为 title,description,tags,category,noReprint,cover')
  const original = await current(ctx, id)
  const before = original.values
  const after = { ...before }
  if (fields.includes('title'))
    after.title = data.title
  if (fields.includes('description'))
    after.desc = data.description
  if (fields.includes('tags')) {
    validateTags(data.tags)
    after.tag = data.tags.join(',')
  }
  if (fields.includes('category'))
    after.tid = await categoryId(ctx, data.options.category)
  if (fields.includes('noReprint')) {
    assert(typeof data.options.noReprint === 'boolean', '请明确配置 options.noReprint')
    after.no_reprint = Number(data.options.noReprint)
  }
  if (fields.includes('cover')) {
    assert(image, '请提供封面')
    validateImage(image)
    after.cover = `sha256:${image.coverHash}`
  }
  validateText(after.title, after.desc)
  return {
    before,
    after,
    async apply() {
      const url = fields.includes('cover') && image
        ? await cover(ctx, image)
        : before.cover
      const latest = await current(ctx, id)
      assert.deepEqual(latest.values, before, '线上稿件已变化，请重新预览')
      assert.deepEqual(latest.parts, original.parts, '视频分 P 已变化，请重新预览')
      const archive = { ...latest.archive }
      delete archive.limited_free
      if (after.desc !== before.desc) {
        archive.desc_v2 = [
          { type: 1, raw_text: after.desc, biz_id: '' },
        ]
      }
      else if (archive.desc_v2) {
        archive.desc_v2 = archive.desc_v2.map(({ type_id, ...node }) => ({ ...node, type: node.type ?? type_id }))
      }
      const response = await api<{ bvid?: string } | null>(ctx, '/x/vu/web/edit', {
        body: {
          ...archive,
          ...after,
          cover: url,
          videos: latest.parts,
        },
      })
      assert(!response?.bvid || response.bvid === id, '未确认编辑回执，请先查阅稿件')
      return receipt(id)
    },
  }
}
