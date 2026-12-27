import type { TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import sharp from 'sharp'
import { backupFiles } from '../backup.ts'
import { bilibili } from '../distribution/adapters/index.ts'
import { exclusive } from '../distribution/approval.ts'
import { checkDuplicate, records } from '../distribution/history.ts'
import { check, job, settings } from '../distribution/job.ts'
import { publicFields } from '../distribution/manifest.ts'
import { draft, pendingPath, publish, status, trialPath, upload } from '../distribution/publish.ts'
import { platform } from '../distribution/registry.ts'
import { sessionFile } from '../distribution/utils/session.ts'
import { readText, writeJson, writeText } from '../files.ts'
import { finalVideo, versions } from '../versions.ts'
import { fixture } from './fixture.ts'

const md = `# 测试
[封面](../../../projects/漫游/第一集/图.jpg)
## 标题
第一期
## 简介
第一行
第二行
## 视频章节
00:00 开始
## 标签
开发、视频，开发
## 置顶评论
点这里
## 投稿备注（仅自己看）
内部信息
`

it('分发只读取三个公开字段，可按平台覆盖，不传播私人备注', () => {
  assert.deepEqual(publicFields(md, { title: '新标题' }), {
    title: '新标题',
    tags: ['开发', '视频'],
    description: '第一行\n第二行',
  })
  assert.throws(() => publicFields(`${md}\n## 标题\n重复`), /重复/)
  assert.throws(() => publicFields(md, { description: '<!--私密-->' }), /私人/)
  assert.throws(() => platform('missing'), /暂不支持/)
})

it('分发账号彼此隔离，备份保留配置和回执，排除会话', (t) => {
  const { workspace, entry } = fixture(t)
  const path = sessionFile(workspace, 'bilibili', 'default')
  assert.notEqual(path, sessionFile(workspace, 'bilibili', 'second'))
  assert.throws(() => sessionFile(workspace, 'bilibili', '../other'))
  writeJson(path, {})
  writeJson(workspace.record(entry, 'distribution.json'), {
    platforms: {
      bilibili: { account: 'second' },
    },
  })
  assert.equal(job(workspace, entry, bilibili).alias, 'second')
  const files = backupFiles(workspace, entry)
  assert.ok(files.some(path => path.endsWith('distribution.json')))
  assert.ok(!files.some(path => /web-session\.json|\.cache/.test(path)))
})

it('同账号继承系列参数，单集优先，文案和历史独立备份', (t) => {
  const { workspace, entry } = fixture(t)
  const parent = workspace.entries.get('漫游')!
  writeJson(workspace.record(parent, 'distribution.json'), {
    platforms: {
      bilibili: {
        title: '不要继承',
        options: { seasonId: 21, creationStatementId: 1 },
      },
    },
  })
  writeJson(workspace.record(entry, 'distribution.json'), {
    platforms: {
      bilibili: {
        options: { category: 231, seasonId: 22 },
      },
    },
  })
  assert.deepEqual(settings(job(workspace, entry, bilibili)), {
    options: { seasonId: 22, creationStatementId: 1, category: 231 },
  })
  const next = workspace.init('漫游/第二集')
  assert.equal(settings(job(workspace, next, bilibili)).options?.seasonId, 21)
  assert.deepEqual(settings(job(workspace, next, bilibili, 'other')), {})
  assert.deepEqual(settings(job(workspace, workspace.init('独立'), bilibili)), {})
  assert.ok(backupFiles(workspace, entry).includes('.projects/漫游/distribution.json'))
})

it('分发锁拒绝并发', async (t) => {
  const { root } = fixture(t)
  const lock = join(root, 'test.lock')
  await exclusive(lock, async () => {
    await assert.rejects(exclusive(lock, async () => {}), /任务在运行/)
  })
})

async function ready(t: TestContext) {
  const { workspace, entry } = fixture(t)
  writeText(workspace.record(entry, '投稿.md'), md)
  const file = '片.mp4'
  const path = workspace.record(entry, `previews/local/${file}`)
  writeText(path, 'init')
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
    path,
  ], { windowsHide: true })
  await sharp({
    create: {
      width: 1280,
      height: 720,
      channels: 3,
      background: 'white',
    },
  })
    .jpeg()
    .toFile(join(workspace.projects, entry.path, '图.jpg'))
  assert.throws(() => finalVideo(workspace, entry), /定稿/)
  versions(workspace, entry, file, 'reviewed')
  versions(workspace, entry, file, 'final')
  writeJson(workspace.record(entry, 'distribution.json'), {
    platforms: {
      bilibili: {
        options: { category: 201 },
      },
    },
  })
  const task = job(workspace, entry, {
    ...bilibili,
    account: async () => ({ id: '123', name: '测试账号' }),
    upload: async () => ({ filename: 'upload-secret', coverUrl: 'https://example.com/cover.jpg', category: 201 }),
    publish: async () => ({ id: 'BV1abcd12345', state: 'submitted' }),
  })
  const data = await check(task)
  return { workspace, entry, task, data, path }
}

it('分发拒绝修改过的定稿和跨项目的封面路径', async (t) => {
  const { workspace, entry, task, path } = await ready(t)
  writeText(path, 'changed')
  await assert.rejects(check(task), /内容已变/)
  writeText(workspace.record(entry, '投稿.md'), md.replace('/第一集/', '/其他集/'))
  await assert.rejects(check(task), /本项目内/)
})

it('试传不修改定稿、不生成可发布回执，正式审片后可复用相同文件', async (t) => {
  const { workspace, entry, task } = await ready(t)
  const register = workspace.record(entry, 'previews/local/versions.json')
  rmSync(register)
  await assert.rejects(upload(task, false, '../片.mp4'), /文件名/)
  const sample = await upload(task, false, '片.mp4')
  assert.equal(sample.confirm, undefined)
  assert.ok(existsSync(trialPath(task)))
  assert.ok(!existsSync(register) && !existsSync(pendingPath(task)))
  await assert.rejects(publish(task, 'invalid'), /缺失/)
  await assert.rejects(upload(task), /定稿/)
  versions(workspace, entry, '片.mp4', 'reviewed')
  versions(workspace, entry, '片.mp4', 'final')
  const staged = await upload(task)
  assert.ok(staged.reused && staged.confirm)
})

it('存草稿复用同账号同版本上传记录，不创建投稿记录或确认值', async (t) => {
  const { workspace, entry, task } = await ready(t)
  let calls = 0
  task.adapter.draft = async (_, data, file, userId) => {
    assert.equal(file.filename, 'upload-secret')
    assert.equal(userId, '123')
    calls++
    return {
      id: '1',
      title: data.title,
      reused: false,
      url: 'https://example.org/',
    }
  }
  await assert.rejects(draft(task, '片.mp4'), /先用 upload/)
  await upload(task, false, '片.mp4')
  const result = await draft(task, '片.mp4')
  assert.ok(!('confirm' in result) && !existsSync(pendingPath(task)))
  assert.deepEqual(records(workspace, entry).history, [])
  await upload(task)
  await draft(task)
  writeText(workspace.record(entry, '投稿.md'), md.replace('第一行', '变更'))
  await assert.rejects(draft(task), /文案已变化/)
  task.adapter.account = async () => ({ id: '999', name: '其他账号' })
  await assert.rejects(draft(task, '片.mp4'), /账号不符/)
  assert.equal(calls, 2)
})

it('确认值绑定账号和内容，跨任务发布无需保存浏览器、视频和封面', async (t) => {
  const { workspace, entry, task, data, path } = await ready(t)
  const staged = await upload(task)
  assert.ok(staged.confirm)
  assert.equal((await upload(task)).confirm, staged.confirm)
  assert.ok(existsSync(pendingPath(task)))
  assert.doesNotMatch(JSON.stringify(staged), /upload-secret/)
  await assert.rejects(publish(task, 'invalid'), /确认/)
  const fresh = job(workspace, entry, task.adapter)
  fresh.ctx.env.CI = 'true'
  writeText(workspace.record(entry, '投稿.md'), md.replace('第一期', '改过标题'))
  await assert.rejects(publish(fresh, staged.confirm), /投稿信息/)
  writeText(workspace.record(entry, '投稿.md'), md)
  const other = job(workspace, entry, {
    ...task.adapter,
    account: async () => ({ id: 'other', name: '用户' }),
  })
  await assert.rejects(publish(other, staged.confirm), /账号/)
  assert.equal(records(workspace, entry).history.length, 0)
  rmSync(path)
  rmSync(data.cover)
  rmSync(workspace.record(entry, 'previews/local/versions.json'))
  assert.equal((await publish(fresh, staged.confirm)).state, 'submitted')
  assert.ok(!existsSync(pendingPath(task)))
  assert.doesNotMatch(readText(records(workspace, entry).file), /upload-secret/)
  await assert.rejects(publish(fresh, staged.confirm), /缺失/)
})

it('回执中断后阻止重复提交，人工核对编号后补登', async (t) => {
  const { workspace, entry, task, data } = await ready(t)
  let calls = 0
  task.adapter.publish = async () => {
    calls++
    throw new Error('回执中断')
  }
  const { confirm } = await upload(task)
  assert.ok(confirm)
  await assert.rejects(publish(task, confirm), /回执中断/)
  assert.equal(records(workspace, entry).history[0].state, 'unknown')
  await assert.rejects(publish(task, confirm), /避免重复/)
  assert.equal(calls, 1)
  assert.throws(() => checkDuplicate(workspace, 'bilibili', '123', data.sha256), /漫游\/第一集/)
  assert.doesNotThrow(() => checkDuplicate(workspace, 'bilibili', '456', data.sha256))
  task.adapter.status = async (_, id) => ({ id, state: 'reviewing' })
  await status(task, 'BV1abcd12345', true)
  const history = records(workspace, entry).history
  assert.equal(history.length, 1)
  assert.equal(history[0].id, 'BV1abcd12345')
  assert.equal(history[0].state, 'reviewing')
  await assert.rejects(status(task, 'BV1abcd12345', true), /缺少编号/)
})
