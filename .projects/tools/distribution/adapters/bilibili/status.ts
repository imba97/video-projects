import type { Context, Receipt } from '../../types.ts'
import assert from 'node:assert/strict'
import { api, session } from './api/client.ts'

interface Archive {
  aid: number
  bvid: string
  mid: number
  title: string
  desc: string
  desc_v2?: { type_id?: number, type?: number, raw_text: string, biz_id: string }[]
  tag: string
  tid: number
  cover: string
  no_reprint: number
  state: number
  state_desc: string
  reject_reason?: string
  is_only_self?: number
  limited_free?: number
}

interface View {
  archive: Archive
  videos: { aid: number, cid: number, filename: string, title: string, desc: string }[]
}

export function receipt(id: string, state: Receipt['state'] = 'submitted'): Receipt {
  assert(typeof id === 'string' && /^BV[a-zA-Z0-9]{10}$/.test(id), '未取得有效 BV 号，请核对线上稿件')
  return { id, state, url: `https://www.bilibili.com/video/${id}` }
}

export async function view(ctx: Context, id: string) {
  receipt(id)
  const auth = session(ctx)
  const data = await api<View>(ctx, '/x/vupre/web/archive/view', {
    query: { bvid: id },
    auth,
  })
  assert(data?.archive?.bvid === id && String(data.archive.mid) === auth.DedeUserID, '稿件编号或投稿账号不匹配')
  return data
}

export async function status(ctx: Context, id: string) {
  const { archive } = await view(ctx, id)
  if (archive.state === 0)
    return receipt(id, archive.is_only_self ? 'private' : 'published')
  if (archive.reject_reason || /打回|退回|不通过|未通过/.test(archive.state_desc))
    return receipt(id, 'rejected')
  if (/审核|转码|处理中/.test(archive.state_desc))
    return receipt(id, 'reviewing')
  return receipt(id, 'unknown')
}
