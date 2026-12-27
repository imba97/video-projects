import type { Context } from '../distribution/types.ts'
import assert from 'node:assert/strict'
import { it } from 'node:test'
import { bilibili } from '../distribution/adapters/index.ts'

const data = {
  title: '标题',
  description: '简介',
  tags: ['测试'],
  options: { category: 231 },
}
const upload = {
  filename: 'test',
  cid: 10,
  coverUrl: 'https://example.org/cover.jpg',
  category: 231,
}

function setup(interrupted = false) {
  const row = {
    id: 1,
    mid: 123,
    title: data.title,
    cid: upload.cid,
    validate: true,
    duration: 0,
  }
  const rows: typeof row[] = []
  const view: Record<string, unknown> = { id: row.id, mid: row.mid }
  const writes: string[] = []
  const ctx: Context = {
    alias: 'default',
    file: 'unused',
    env: {
      CI: 'true',
      BILIBILI_SESSION: JSON.stringify({ SESSDATA: 'test', DedeUserID: '123', bili_jct: 'example' }),
    },
    request: async (input, init) => {
      const url = input as URL
      if (init?.method === 'POST') {
        writes.push(url.pathname)
        assert.equal(url.pathname, '/x/vupre/web/draft/add')
        const body = JSON.parse(String(init.body))
        assert.equal(body.csrf, 'example')
        assert.equal(body.videos[0].cid, upload.cid)
        assert.ok(!body.dtime && !body.id)
        rows.push(row)
        Object.assign(view, body)
        if (interrupted)
          throw new Error('连接中断')
        return Response.json({ code: 0 })
      }
      if (url.pathname === '/x/vupre/web/draft/list')
        return Response.json({ code: 0, data: rows })
      assert.equal(url.pathname, '/x/vupre/web/draft/view')
      assert.equal(url.searchParams.get('id'), '1')
      return Response.json({ code: 0, data: view })
    },
  }
  return { ctx, writes, view, rows, row }
}

it('B 站只保存一次草稿并回查，保留用户在网页上的编辑', async () => {
  const { ctx, writes, view } = setup()
  const saved = await bilibili.draft(ctx, data, upload, '123')
  assert.equal(saved.id, '1')
  assert.equal(saved.reused, false)
  view.cover = '//example.org/cover.jpg'
  assert.equal((await bilibili.draft(ctx, data, upload, '123')).reused, true)
  view.desc = '手动编辑'
  await assert.rejects(bilibili.draft(ctx, data, upload, '123'), /保留线上内容/)
  assert.deepEqual(writes, ['/x/vupre/web/draft/add'])
})

it('保存和回查创作声明与合集，优先使用嵌套声明，网页更改后不覆盖', async () => {
  const { ctx, writes, view } = setup()
  const options = { category: 231, creationStatementId: 1, seasonId: 42 }
  const input = { ...data, options }
  view.creation_statement_id = 0
  await bilibili.draft(ctx, input, upload, '123')
  assert.deepEqual(view.creation_statement, { id: 1 })
  assert.equal(view.season_id, 42)
  view.creation_statement = { id: 2 }
  await assert.rejects(bilibili.draft(ctx, input, upload, '123'), /声明/)
  view.creation_statement = { id: 1 }
  view.season_id = 43
  await assert.rejects(bilibili.draft(ctx, input, upload, '123'), /合集/)
  await assert.rejects(bilibili.draft(ctx, {
    ...data,
    options: { ...options, seasonId: 0 },
  }, upload, '123'), /seasonId/)
  assert.equal(writes.length, 1)
})

it('网页分区与旧 tid 分开保存和核对', async () => {
  const { ctx, writes, view } = setup()
  const input = {
    ...data,
    options: { category: 231, humanType2: 1010 },
  }
  await bilibili.draft(ctx, input, upload, '123')
  assert.equal(view.tid, 231)
  assert.equal(view.human_type2, 1010)
  view.human_type2 = { id: 1010 }
  assert.ok((await bilibili.draft(ctx, input, upload, '123')).reused)
  view.human_type2 = 1011
  await assert.rejects(bilibili.draft(ctx, input, upload, '123'), /网页分区/)
  assert.equal(writes.length, 1)
})

it('保存回执中断后只读核对，视频不符时停止', async () => {
  const { ctx, writes, view } = setup(true)
  assert.equal((await bilibili.draft(ctx, data, upload, '123')).id, '1')
  view.videos = []
  await assert.rejects(bilibili.draft(ctx, data, upload, '123'), /视频不匹配/)
  assert.equal(writes.length, 1)
})

it('拒绝缺少 CID 的旧回执、账号变化和同名的其他视频', async () => {
  const { ctx, rows, row, writes } = setup()
  await assert.rejects(bilibili.draft(ctx, data, { ...upload, cid: undefined }, '123'), /CID/)
  await assert.rejects(bilibili.draft(ctx, data, upload, '234'), /账号/)
  rows.push({ ...row, cid: 11 })
  await assert.rejects(bilibili.draft(ctx, data, upload, '123'), /同名/)
  assert.equal(writes.length, 0)
})
