import type { Context, Manifest } from '../distribution/types.ts'
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { api, session } from '../distribution/adapters/bilibili/api/client.ts'
import { generate, poll } from '../distribution/adapters/bilibili/login.ts'
import { uploadVideo } from '../distribution/adapters/bilibili/upload.ts'
import { bilibili } from '../distribution/adapters/index.ts'
import { edit } from '../distribution/edit.ts'
import { job } from '../distribution/job.ts'
import { readJson, writeJson, writeText } from '../files.ts'
import { fileHash } from '../materials.ts'
import { fixture } from './fixture.ts'

const id = 'BV1abcd12345'
const auth = { SESSDATA: 'example%3D', DedeUserID: '123', bili_jct: 'csrf-test' }
const env = {
  CI: 'true',
  BILIBILI_SESSION: JSON.stringify(auth),
}
const user = { mid: 123, uname: '测试', isLogin: true }

function client(handler: (url: URL, init: RequestInit) => Response): Context {
  return {
    alias: 'default',
    file: 'unused',
    env,
    request: async (input, init) => handler(input as URL, init!),
  }
}

function ok(data?: unknown) {
  return Response.json({ code: 0, data })
}

it('扫码等待、手机确认、过期和成功，核对账号后只写入允许的 Cookie', async (t) => {
  const { root } = fixture(t)
  let code = 86101
  const ctx = client((url, init) => {
    if (url.pathname.endsWith('/generate'))
      return ok({ url: 'https://account.bilibili.com/h5/test', qrcode_key: 'key' })
    if (url.pathname.endsWith('/nav')) {
      assert.ok(new Headers(init.headers).get('cookie')?.includes('SESSDATA=example%3D'))
      return ok(user)
    }
    assert.equal(url.searchParams.get('qrcode_key'), 'key')
    const res = ok({ code })
    for (const [key, value] of Object.entries({ ...auth, extra: 'ignore' }))
      res.headers.append('set-cookie', `${key}=${value}; Path=/; Secure`)
    return res
  })
  await assert.rejects(bilibili.login(ctx), /CI/)
  ctx.file = join(root, 'web-session.json')
  ctx.env = {}
  const key = (await generate(ctx)).qrcode_key
  assert.equal(await poll(ctx, key), 86101)
  code = 86090
  assert.equal(await poll(ctx, key), 86090)
  code = 86038
  await assert.rejects(poll(ctx, key), /过期/)
  assert.equal(readJson(ctx.file, null), null)
  code = 0
  assert.deepEqual(await poll(ctx, key), { id: '123', name: '测试' })
  assert.deepEqual(readJson(ctx.file, null), auth)
  writeJson(ctx.file, { ...auth, DedeUserID: '456' })
  await assert.rejects(poll(ctx, key), /别名/)
  assert.equal(session(ctx).DedeUserID, '456')
})

it('CI 不读取本地会话，账号隔离，登录失效和网络异常不泄密', async (t) => {
  const { root } = fixture(t)
  const ctx = client(() => Response.json({ code: -101 }))
  ctx.file = join(root, 'web-session.json')
  writeJson(ctx.file, auth)
  assert.throws(() => session({ ...ctx, alias: 'second' }), /SESSION_SECOND/)
  assert.throws(() => session({
    ...ctx,
    env: { CI: 'true' },
  }), /未注入/)
  await assert.rejects(bilibili.account(ctx), /重新扫码/)
  await assert.rejects(api(ctx, 'https://example.com'), /拒绝/)
  ctx.request = async (input) => {
    throw new Error(String(input))
  }
  await assert.rejects(api(ctx, '/test', { body: {} }), (error) => {
    assert.doesNotMatch(String(error), /csrf-test|example%3D/)
    return true
  })
})

const bucket = {
  OK: 1,
  endpoint: '//up.bilivideo.com',
  upos_uri: 'upos://bucket/video-key.mp4',
  auth: 'upload-only',
  biz_id: 55,
  chunk_size: 10,
}

it('按 UPOS 指定大小分片，上传域不携带登录态，合片后再单独投稿', async (t) => {
  const { root } = fixture(t)
  const video = join(root, 'demo.mp4')
  const cover = join(root, 'image.jpg')
  writeFileSync(video, Buffer.alloc(17, 11))
  writeText(cover, 'image')
  const parts: number[] = []
  let merged = false
  let submitted = false
  const ctx = client((url, init) => {
    const headers = new Headers(init.headers)
    const path = url.pathname.split('/').pop()!
    assert.equal(init.redirect, 'error')
    if (url.hostname === 'up.bilivideo.com') {
      assert.equal(headers.has('cookie'), false)
      assert.equal(headers.get('x-upos-auth'), 'upload-only')
      if (url.searchParams.has('uploads'))
        return Response.json({ upload_id: 'upload-id' })
      assert.equal(url.searchParams.get('uploadId'), 'upload-id')
      if (init.method === 'PUT') {
        assert.equal(url.searchParams.get('partNumber'), String(parts.length + 1))
        assert.equal(url.searchParams.get('chunk'), String(parts.length))
        assert.equal(url.searchParams.get('start'), String(parts.length * 10))
        assert.ok(init.body instanceof Uint8Array)
        parts.push(init.body.byteLength)
        return new Response('')
      }
      assert.equal(JSON.parse(String(init.body)).parts.length, 2)
      merged = true
      return Response.json({ OK: 1 })
    }
    assert.equal(url.hostname, 'member.bilibili.com')
    assert.ok(headers.get('cookie')?.includes('DedeUserID=123'))
    if (path === 'pre') {
      return ok({
        typelist: [
          {
            children: [
              { id: 231, name: '计算机技术' },
            ],
          },
        ],
      })
    }
    if (path === 'up') {
      assert.ok(init.body instanceof URLSearchParams)
      assert.equal(init.body.get('csrf'), auth.bili_jct)
      assert.match(init.body.get('cover')!, /^data:image\/jpeg;base64,/)
      return ok({ url: 'https://example.com/image.jpg' })
    }
    if (path === 'preupload')
      return Response.json(bucket)
    if (path === 'view') {
      return ok({
        archive: {
          mid: 123,
          bvid: id,
          state: -1,
          state_desc: '审核中',
        },
      })
    }
    assert.equal(path, 'v3')
    assert.equal(url.searchParams.get('csrf'), auth.bili_jct)
    const body = JSON.parse(String(init.body))
    assert.equal(body.tag, '技术,开发')
    assert.equal(body.tid, 231)
    assert.equal(body.videos[0].filename, 'video-key')
    submitted = true
    return ok({ bvid: id })
  })
  const data: Manifest = {
    video,
    cover,
    sha256: fileHash(video),
    coverHash: fileHash(cover),
    width: 1920,
    height: 1080,
    title: '标题',
    description: '简介',
    tags: ['技术', '开发'],
    options: { category: '计算机技术' },
  }
  const result = await bilibili.upload(ctx, data)
  assert.equal(result.cid, bucket.biz_id)
  assert.deepEqual(parts, [10, 7])
  assert.ok(merged && !submitted)
  assert.equal((await bilibili.publish(ctx, data, result)).id, id)
  assert.equal((await bilibili.status(ctx, id)).state, 'reviewing')
})

it('拒绝非 UPOS 目标，任一分片失败不合片', async (t) => {
  const { root } = fixture(t)
  const path = join(root, 'clip.mp4')
  writeText(path, 'video')
  const fake = client(() => Response.json({ ...bucket, endpoint: '//up.bilivideo.com.example.com' }))
  await assert.rejects(uploadVideo(fake, path, fileHash(path)), /域名/)
  let calls = 0
  const ctx = client(() => {
    calls++
    if (calls === 1)
      return Response.json(bucket)
    if (calls === 2)
      return Response.json({ upload_id: 'upload-id' })
    return new Response('', { status: 503 })
  })
  await assert.rejects(uploadVideo(ctx, path, fileHash(path)), /503/)
  assert.equal(calls, 3)
})

it('编辑保留分 P 及线上设置，拒绝过期确认和跨账号稿件', async (t) => {
  const { workspace, entry } = fixture(t)
  const task = job(workspace, entry, bilibili)
  writeText(workspace.record(entry, '投稿.md'), '## 标题\n新标题\n## 简介\n本地简介\n## 标签\n演示')
  const archive = {
    mid: 123,
    aid: 1,
    bvid: id,
    title: '旧标题',
    cover: 'https://example.com/cover',
    desc: '线上简介',
    tag: '旧标签',
    tid: 231,
    no_reprint: 1,
    is_only_self: 1,
  }
  const part = {
    cid: 12,
    filename: 'video-1',
    title: '第一段',
    desc: '',
  }
  let writes = 0
  task.ctx = client((url, init) => {
    if (url.pathname.endsWith('/nav'))
      return ok(user)
    if (url.pathname.endsWith('/view')) {
      return ok({
        archive,
        videos: [
          { ...part, aid: 1 },
        ],
      })
    }
    assert.ok(url.pathname.endsWith('/edit'))
    assert.equal(url.searchParams.get('csrf'), auth.bili_jct)
    assert.deepEqual(JSON.parse(String(init.body)), {
      ...archive,
      title: '新标题',
      videos: [part],
    })
    writes++
    return ok({ bvid: id })
  })
  const plan = await edit(task, ['title'], id)
  assert.ok('confirm' in plan && plan.confirm)
  archive.title = '远端已修改'
  await assert.rejects(edit(task, ['title'], id, plan.confirm), /重新预览/)
  assert.equal(writes, 0)
  archive.title = '旧标题'
  await edit(task, ['title'], id, plan.confirm)
  assert.equal(writes, 1)
  archive.mid = 456
  await assert.rejects(bilibili.status(task.ctx, id), /账号不匹配/)
})
