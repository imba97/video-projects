import type { Context, Metadata, UploadResult } from '../../types.ts'
import assert from 'node:assert/strict'
import { api, session } from './api/client.ts'
import { archive } from './archive.ts'

const base = '/x/vupre/web/draft/'
const url = 'https://member.bilibili.com/platform/upload-manager/article?group=draft'

interface DraftRow {
  id: number
  cid: number
  mid: number
  title: string
  validate: boolean
  duration: number
}

type DraftView = Omit<ReturnType<typeof archive>, 'videos' | 'human_type2'> & {
  human_type2?: number | { id: number }
  id: number
  mid: number
  creation_statement_id?: number
  videos: { cid: number, filename: string }[]
  dtime?: number
}

export async function draft(ctx: Context, data: Metadata, uploaded: UploadResult, userId: string) {
  const { cid } = uploaded
  assert(cid && Number.isSafeInteger(cid) && cid > 0, '缺少视频 CID，请核对旧回执后重新上传')
  const auth = session(ctx)
  assert(auth.DedeUserID === userId, '保存草稿时账号发生变化')
  const { desc_v2: _, ...fields } = archive(data, uploaded)

  async function find() {
    const rows = await api<DraftRow[]>(ctx, `${base}list`, { auth })
    assert(Array.isArray(rows) && rows.every(row => String(row.mid) === userId && row.title && row.cid), '草稿列表异常，请在创作中心核对')
    const matches = rows.filter(row => row.cid === cid || row.title === fields.title)
    assert(matches.length <= 1 && matches.every(row => row.cid === cid), '已有同名或重复草稿，请在创作中心核对')
    return matches.at(0)
  }

  let row = await find()
  const reused = !!row
  if (!row) {
    // 仅新建云端草稿。保存超时也只查列表，不自动重发或覆盖用户的编辑。
    try {
      await api(ctx, `${base}add`, {
        auth,
        body: {
          ...fields,
          videos: fields.videos.map(video => ({ ...video, cid })),
          csrf: auth.bili_jct,
        },
      })
    }
    catch (error) {
      row = await find()
      if (!row)
        throw error
    }
    row ??= await find()
  }
  assert(row?.validate && Number.isSafeInteger(row.id) && row.id > 0, '未确认有效草稿，请先核对创作中心，勿重复保存')
  const view = await api<DraftView>(ctx, `${base}view`, {
    auth,
    query: {
      id: String(row.id),
    },
  })
  assert(view.id === row.id && String(view.mid) === userId && view.videos?.length === 1
    && view.videos[0].cid === cid && view.videos[0].filename === uploaded.filename, '草稿视频不匹配，请在创作中心核对')
  // 新版草稿可同时返回有效的嵌套声明和为 0 的旧字段。
  const statementId = view.creation_statement?.id ?? view.creation_statement_id
  const humanType = typeof view.human_type2 === 'number'
    ? view.human_type2
    : view.human_type2?.id
  assert(fields.human_type2 === undefined || humanType === fields.human_type2, '网页分区与本地不一致，已保留线上内容')
  assert((statementId ?? 0) === (fields.creation_statement?.id ?? 0)
    && (view.season_id ?? 0) === (fields.season_id ?? 0), '创作声明或合集不一致，已保留线上内容')
  assert(view.title === fields.title && view.tag === fields.tag && view.desc === fields.desc
    && view.tid === fields.tid && view.copyright === fields.copyright && view.no_reprint === fields.no_reprint
    && !view.dtime && view.cover && new URL(view.cover, url).pathname === new URL(fields.cover, url).pathname, '草稿内容与本地不一致，已保留线上内容，请在创作中心核对')
  return {
    id: String(row.id),
    title: view.title,
    reused,
    url,
    duration: row.duration,
  }
}
