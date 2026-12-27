import type { TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import sharp from 'sharp'
import { douyin } from '../distribution/adapters/index.ts'
import { records } from '../distribution/history.ts'
import { check, job } from '../distribution/job.ts'
import { pendingPath, publish, status } from '../distribution/publish.ts'
import { stage } from '../distribution/stage.ts'
import { readJson, readText, writeJson, writeText } from '../files.ts'
import { versions } from '../versions.ts'
import { fixture } from './fixture.ts'

const id = '7555555555555555555'
const file = '片.mp4'
const md = `[封面](../../../projects/漫游/第一集/图.jpg)
## 标题
【01】测试
## 简介
简介
## 标签
开发、视频
## 投稿备注
仅自己看`

async function setup(t: TestContext) {
  const { workspace, entry } = fixture(t)
  const manuscript = workspace.record(entry, '投稿.md')
  writeText(manuscript, md)
  const video = workspace.record(entry, `previews/local/${file}`)
  writeText(video, '')
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-f',
    'lavfi',
    '-i',
    'color=s=160x90',
    '-f',
    'lavfi',
    '-i',
    'anullsrc',
    '-t',
    '0.2',
    '-y',
    video,
  ], { windowsHide: true })
  await sharp({
    create: {
      width: 1280,
      height: 720,
      channels: 3,
      background: 'white',
    },
  }).jpeg().toFile(join(workspace.projects, entry.path, '图.jpg'))
  versions(workspace, entry, file, 'reviewed')
  versions(workspace, entry, file, 'final')
  writeJson(workspace.record(entry, 'distribution.json'), {
    platforms: {
      douyin: {
        options: { declaration: 'aigc', mixId: '1234567890123456789' },
      },
    },
  })
  const task = job(workspace, entry, douyin)
  const data = await check(task)
  const dir = workspace.record(entry, '.cache/distribution/douyin/default')
  for (const kind of ['video', 'cover'] as const) {
    const sha256 = kind === 'video'
      ? data.sha256
      : data.coverHash
    writeJson(join(dir, `${kind}-${sha256}.json`), {
      userId: '123',
      kind,
      sha256,
      size: statSync(data[kind]).size,
      id: `secret-${kind}`,
      parts: 1,
    })
  }

  const fake = {
    uid: '123',
    replies: () => new Response(`{"status_code":0,"item_id":${id}}`),
    calls: 0,
  }
  task.ctx.env = {
    CI: 'true',
    DOUYIN_SESSION: JSON.stringify({
      userId: '123',
      cookies: { sessionid: 'mock' },
    }),
  }
  task.ctx.request = async (input, init) => {
    const url = input as URL
    assert.equal(url.origin, 'https://creator.douyin.com')
    assert.equal(init?.redirect, 'error')
    assert.equal(new Headers(init.headers).get('cookie'), 'sessionid=mock')
    if (init.method === 'POST') {
      fake.calls++
      assert.equal(url.pathname, '/web/api/media/aweme/create_v2/')
      assert.equal(url.searchParams.get('read_aid'), '2906')
      assert.equal(new Headers(init.headers).get('content-type'), 'application/json')
      const cached = readJson<{ fields: object }>(join(dir, 'form.json'), { fields: {} })
      const sent = JSON.parse(String(init.body))
      assert.equal(sent.item.common.video_id, 'secret-video')
      assert.equal(sent.item.cover.poster, 'secret-cover')
      assert.equal(sent.item.mix.mix_id, '1234567890123456789')
      assert.match(sent.item.declare.user_declare_info, /aigc/)
      assert.doesNotMatch(String(init.body), /仅自己看|投稿备注|sessionid/)
      assert.deepEqual(sent, { item: cached.fields })
      return fake.replies()
    }
    assert.equal(init.method, 'GET')
    switch (url.pathname) {
      case '/web/api/media/user/info/':
        return Response.json({
          status_code: 0,
          user: { uid: fake.uid, nickname: '测试' },
        })
      case '/web/api/media/video/transend/':
        return Response.json({
          status_code: 0,
          encode: 1,
          width: 160,
          height: 90,
          duration: 0.2,
          size: statSync(video).size,
        })
      case '/janus/douyin/creator/pc/work_list':
        return Response.json({
          status_code: 0,
          aweme_list: [
            { aweme_id: id },
          ],
        })
      default: throw new Error('不允许其他请求')
    }
  }
  return {
    task,
    fake,
    manuscript,
    video,
    history: () => records(workspace, entry),
  }
}

it('抖音试传不能发布，只有定稿和新确认值允许发送一次已预览表单', async (t) => {
  const { task, fake, manuscript, history } = await setup(t)
  const trial = await stage(task, false, file)
  assert.equal(trial.confirm, undefined)
  assert.ok(!existsSync(pendingPath(task)))
  await assert.rejects(publish(task, 'invalid'), /缺失/)
  const initial = await stage(task)
  assert.ok(initial.confirm)
  assert.ok(initial.reused)
  assert.doesNotMatch(JSON.stringify(initial), /secret-|sessionid/)
  assert.equal((await stage(task)).confirm, initial.confirm)
  await assert.rejects(stage(task, false, file), /正式待投稿/)
  fake.uid = '456'
  await assert.rejects(publish(task, initial.confirm), /账号/)
  fake.uid = '123'
  writeText(manuscript, md.replace('【01】测试', '改标题'))
  await assert.rejects(publish(task, initial.confirm), /投稿信息/)
  const latest = await stage(task)
  assert.ok(latest.confirm && latest.confirm !== initial.confirm)
  await assert.rejects(publish(task, initial.confirm), /确认值/)
  assert.equal(fake.calls, 0)
  assert.equal(history().history.length, 0)
  assert.deepEqual(await publish(task, latest.confirm), { id, state: 'submitted' })
  assert.equal(history().history[0].id, id)
  assert.doesNotMatch(readText(history().file), /secret-|mock/)
  assert.ok(!existsSync(pendingPath(task)))
  await assert.rejects(publish(task, latest.confirm), /缺失/)
  await assert.rejects(stage(task), /避免重复/)
  assert.equal(fake.calls, 1)
  assert.equal((await status(task)).state, 'submitted')
  assert.equal((await status(task, '99')).state, 'unknown')
})

it('定稿发生变化时不发送抖音发布请求', async (t) => {
  const { task, fake, video, history } = await setup(t)
  const { confirm } = await stage(task)
  assert.ok(confirm)
  writeText(video, 'changed')
  await assert.rejects(publish(task, confirm), /内容已变/)
  assert.equal(fake.calls, 0)
  assert.equal(history().history.length, 0)
})

it('抖音要求额外验证时停止并保留待核实记录，禁止重试，允许按作品编号补登', async (t) => {
  const { task, fake, history } = await setup(t)
  fake.replies = () => Response.json({ status_code: 4031, status_msg: 'secret' })
  const { confirm } = await stage(task)
  assert.ok(confirm)
  await assert.rejects(publish(task, confirm), { message: '抖音投稿失败，状态码 4031，请在官方页面核对' })
  assert.equal(history().history[0].state, 'unknown')
  await assert.rejects(publish(task, confirm), /避免重复/)
  assert.equal(fake.calls, 1)
  await assert.rejects(status(task, '99', true), /未核实/)
  assert.equal((await status(task, id, true)).state, 'submitted')
  assert.equal(history().history[0].id, id)
})

it('抖音缺少作品编号时不能当作成功，也不会自动重投', async (t) => {
  const { task, fake, history } = await setup(t)
  fake.replies = () => Response.json({ status_code: 0 })
  const { confirm } = await stage(task)
  assert.ok(confirm)
  await assert.rejects(publish(task, confirm), /未返回有效作品编号/)
  await assert.rejects(publish(task, confirm), /避免重复/)
  assert.equal(history().history[0].state, 'unknown')
  assert.equal(fake.calls, 1)
})
