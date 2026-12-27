import type { Metadata, UploadResult } from '../../types.ts'
import assert from 'node:assert/strict'
import { validateMetadata } from './validate.ts'

export function archive(data: Metadata, uploaded: UploadResult) {
  validateMetadata(data)
  assert(uploaded.filename && uploaded.coverUrl && uploaded.category, 'Web 上传回执不完整，请核对后重新上传')
  const { creationStatementId, seasonId, humanType2 } = data.options
  return {
    creation_statement: typeof creationStatementId === 'number'
      ? { id: creationStatementId }
      : undefined,
    season_id: typeof seasonId === 'number'
      ? seasonId
      : undefined,
    title: data.title,
    desc: data.description,
    desc_v2: [
      { type: 1, raw_text: data.description, biz_id: '' },
    ],
    tag: data.tags.join(','),
    videos: [
      { filename: uploaded.filename, title: data.title, desc: '' },
    ],
    cover: uploaded.coverUrl,
    human_type2: typeof humanType2 === 'number'
      ? humanType2
      : undefined,
    tid: uploaded.category,
    no_reprint: data.options.noReprint ? 1 : 0,
    copyright: 1,
    source: '',
    dynamic: '',
  }
}
