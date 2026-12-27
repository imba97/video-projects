import type { TestContext } from 'node:test'
import type { Context, Manifest } from '../distribution/types.ts'
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { crc32 } from 'node:zlib'
import { storage } from '../distribution/adapters/douyin/api/storage.ts'
import { form, validate } from '../distribution/adapters/douyin/form.ts'
import { douyin } from '../distribution/adapters/index.ts'
import { fileHash } from '../materials.ts'
import { fixture } from './fixture.ts'

const user = { id: '123', name: '测试账号' }
const size = 8 * 1024 ** 2 + 27

function setup(t: TestContext) {
  const { root } = fixture(t)
  const video = join(root, '成片.mp4')
  const cover = join(root, '封面.jpg')
  writeFileSync(video, Buffer.alloc(size, 11))
  writeFileSync(cover, 'cover')
  const data: Manifest = {
    video,
    cover,
    sha256: fileHash(video),
    coverHash: fileHash(cover),
    width: 1920,
    height: 1080,
    title: '【01】演示',
    description: '开发 🎬 <script>文本</script>',
    tags: ['测试', 'Demo'],
    options: { declaration: 'aigc' },
  }
  const dir = join(root, '.cache')
  const sent: string[] = []
  const parts: string[] = []
  let fail = false
  let ready = false

  const ctx: Context = {
    alias: 'default',
    file: 'unused',
    env: {
      CI: 'true',
      DOUYIN_SESSION: JSON.stringify({
        userId: user.id,
        cookies: { sessionid: 'test' },
      }),
    },
    request: async (input, init) => {
      const url = input as URL
      const headers = new Headers(init?.headers)
      assert.equal(init?.redirect, 'error')
      if (url.hostname === 'creator.douyin.com') {
        assert.equal(init?.method, 'GET')
        assert.equal(headers.get('cookie'), 'sessionid=test')
        if (url.pathname === '/web/api/media/upload/auth/v5/') {
          return Response.json({
            status_code: 0,
            auth: JSON.stringify({ AccessKeyID: 'test', SecretAccessKey: 'test-secret', SessionToken: 'test-token' }),
          })
        }
        assert.equal(url.searchParams.get('video_id'), 'video-id')
        if (url.pathname === '/web/api/media/video/enable/') {
          ready = true
          return Response.json({ status_code: 0 })
        }
        assert.equal(url.pathname, '/web/api/media/video/transend/')
        return Response.json({
          status_code: 0,
          encode: Number(ready),
          size,
          width: 1920,
          height: 1080,
          duration: 35,
        })
      }
      assert.ok(!headers.has('cookie'))
      if (url.hostname === 'tos-lf-x.douyin.com') {
        assert.equal(headers.get('authorization'), 'store-only')
        assert.ok(!headers.has('x-amz-security-token'))
        assert.equal(init?.method, 'POST')
        const phase = url.searchParams.get('phase')
        if (phase === 'finish') {
          assert.equal(init.body, parts.join(','))
          return Response.json({
            code: 2000,
            data: { key: 'merged' },
          })
        }
        const crc = crc32(init.body as Uint8Array).toString(16).padStart(8, '0')
        assert.equal(headers.get('Content-CRC32'), crc)
        if (phase === 'transfer') {
          if (fail)
            return Response.json({ code: 500, message: 'secret' })
          const part = url.searchParams.get('part_number')
          assert.equal(Number(part), parts.length + 1)
          parts.push(`${part}:${crc}`)
        }
        return Response.json({
          code: 2000,
          data: { crc32: crc },
        })
      }
      assert.ok(['vod.bytedanceapi.com', 'imagex.bytedanceapi.com'].includes(url.hostname))
      assert.equal(headers.get('x-amz-security-token'), 'test-token')
      assert.match(headers.get('authorization')!, /^AWS4-HMAC-SHA256 /)
      const action = url.searchParams.get('Action')!
      sent.push(action)
      const host = 'tos-lf-x.douyin.com'
      const node = {
        StoreInfos: [
          { StoreUri: 'fixture', Auth: 'store-only', UploadID: 'part-id' },
        ],
        SessionKey: 'session-key',
      }
      switch (action) {
        case 'ApplyImageUpload': return Response.json({
          Result: {
            UploadAddress: {
              ...node,
              UploadHosts: [host],
            },
          },
        })
        case 'CommitImageUpload': return Response.json({
          Result: {
            Results: [
              { Uri: 'cover-id', UriStatus: 2000 },
            ],
          },
        })
        case 'ApplyUploadInner': return Response.json({
          Result: {
            InnerUploadAddress: {
              UploadNodes: [
                { ...node, UploadHost: host },
              ],
            },
          },
        })
        case 'CommitUploadInner': return Response.json({
          Result: {
            Results: [
              { Vid: 'video-id' },
            ],
          },
        })
        default: throw new Error('非上传请求')
      }
    },
  }
  return {
    data,
    dir,
    ctx,
    sent,
    parts,
    setFailure: (next: boolean) => { fail = next },
  }
}

it('封面完成后分片失败不合片，恢复时复用封面，只生成本地表单', async (t) => {
  const { data, dir, ctx, sent, parts, setFailure } = setup(t)
  setFailure(true)
  await assert.rejects(douyin.stage(ctx, data, user, dir, false), /错误码 500/)
  assert.deepEqual(sent, ['ApplyImageUpload', 'CommitImageUpload', 'ApplyUploadInner'])
  setFailure(false)
  const result = await douyin.stage(ctx, data, user, dir, false)
  assert.equal(result.parts, 2)
  assert.equal(parts.length, 2)
  assert.ok(!result.reused)
  const page = readFileSync(result.preview, 'utf8')
  assert.match(page, /&lt;script&gt;/)
  assert.doesNotMatch(page, /<script|session-key|test-secret|test-token|video-id|cover-id/)
  const saved = JSON.parse(readFileSync(join(dir, 'form.json'), 'utf8'))
  assert.equal(saved.fields.cover.poster, 'cover-id')
  assert.equal(saved.fields.common.video_id, 'video-id')
  assert.equal(saved.state, 'local-preview')
  assert.ok(!('confirm' in saved))
  data.description = '修改文案'
  assert.ok((await douyin.stage(ctx, data, user, dir, false)).reused)
  assert.deepEqual(sent.slice(3), ['ApplyUploadInner', 'CommitUploadInner'])
  await assert.rejects(douyin.stage(ctx, data, { ...user, id: '456' }, dir, false), /回执与账号/)
})

it('抖音话题在完整文案和简介中位置正确，声明与合集分平台配置', (t) => {
  const { data } = setup(t)
  validate(data)
  const fields = form(data, 'video', 'image')
  assert.deepEqual(JSON.parse(fields.declare!.user_declare_info), { choose_value: 'aigc' })
  assert.equal(fields.mix, undefined)
  const { common } = fields
  for (const topic of JSON.parse(common.text_extra)) {
    assert.equal(common.text.slice(topic.start, topic.end), `#${topic.hashtag_name}`)
    assert.equal(common.caption.slice(topic.caption_start, topic.caption_end), `#${topic.hashtag_name}`)
  }
  assert.throws(() => validate({
    ...data,
    options: { seasonId: 42 },
  }), /表单参数/)
  assert.throws(() => validate({
    ...data,
    tags: ['有 空格'],
  }), /话题/)
  assert.equal(common.visibility_type, 0)
  assert.equal(common.timing, 0)
})

it('拒绝向非抖音存储服务发送上传凭据', () => {
  assert.throws(() => storage({
    SessionKey: 'test',
    StoreInfos: [
      { StoreUri: 'file', Auth: 'test' },
    ],
    UploadHost: 'tos-test.douyin.com.example.org',
  }, user.id), /未知抖音上传域名/)
})
