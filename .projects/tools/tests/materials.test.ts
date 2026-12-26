import type { TestContext } from 'node:test'
import type { CloudFile, Run } from '../huasheng.ts'
import assert from 'node:assert/strict'
import { renameSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { writeText } from '../files.ts'
import { catalog } from '../huasheng.ts'
import { Materials } from '../materials.ts'
import { show } from '../projects.ts'
import { link, send } from '../transfer.ts'
import { fixture, pid } from './fixture.ts'

const name = '街口.mp4'
const remote: CloudFile = {
  origin: 'library',
  id: '123',
  name,
  bytes: 6,
}
const estimate = {
  items: [{}],
  estimated_credits_total: 6,
}

function sample(t: TestContext) {
  const { workspace, entry, root } = fixture(t)
  const file = join(root, 'projects', entry.path, name)
  writeText(file, 'sample')
  const assets = () => new Materials(workspace, entry)
  return { assets, file, workspace, entry }
}

it('复制与改名按内容去重，原件移除后能离线查看云端关联', (t) => {
  const { assets, file, workspace, entry } = sample(t)
  const first = assets()
  first.link(remote, first.local.get(name), '123456789')
  first.save()
  const renamed = file.replace(name, '航拍.mp4')
  renameSync(file, renamed)
  writeText(file, 'sample')
  const second = assets()
  assert.equal(second.assets.length, 1)
  assert.equal(second.local.size, 2)
  second.save()
  unlinkSync(renamed)
  unlinkSync(file)
  const third = assets()
  third.refresh(new Map())
  assert.deepEqual(third.assets[0].clip_ids, ['123456789'])
  assert.equal(third.assets[0].cloud[0].id, '123')
  assert.match(third.summary(), /未在本机找到 1/)
  const log = t.mock.method(console, 'log', () => {})
  show(workspace, entry)
  const output = log.mock.calls.map(call => call.arguments.join(' ')).join('\n')
  assert.match(output, /本机无文件/)
  assert.match(output, /library {2}123/)
})

it('编辑上传可按 6 位和 9 位分镜 ID 登记，拒绝镜头序号和未关联的项目', (t) => {
  const { assets } = sample(t)
  const run: Run = (...args) => args.includes('--uploads')
    ? {
        materials: [
          { id: 123, name },
        ],
        total: 1,
      }
    : { materials: [], total: 0 }
  const attach = (clip: string, project = pid) =>
    link(run, assets(), project, '123', { source: 'upload', clip })
  attach('100013')
  attach('123456789')
  assert.throws(() => attach('13'), /clip_id/)
  assert.throws(() => attach('100014', '-'), /PID/)
  const uploaded = assets().assets.find(asset => asset.cloud.some(item => item.origin === 'upload' && item.id === '123'))
  assert.deepEqual(uploaded?.clip_ids, ['100013', '123456789'])
})

it('同路径换内容不会继承云端 ID', (t) => {
  const { file, assets } = sample(t)
  const first = assets()
  first.link(remote, first.local.get(name))
  first.save()
  writeText(file, 'new video')
  const second = assets()
  assert.equal(second.assets.length, 2)
  assert.deepEqual(second.local.get(name)?.cloud, [])
})

it('先登记云端素材，再补本地关联，不重复登记', (t) => {
  const { assets } = sample(t)
  const first = assets()
  first.link(remote)
  first.save()
  const second = assets()
  second.link(remote, second.local.get(name))
  second.link(remote, second.local.get(name))
  assert.equal(second.assets.length, 1)
  assert.equal(second.assets[0].cloud.length, 1)
  assert.throws(() => second.select('../街口.mp4'))
})

it('仅报价、报价变化及不完整报价均不得上传', (t) => {
  const { assets } = sample(t)
  let partial = false
  const calls: string[][] = []
  const run: Run = (...args) => {
    calls.push(args)
    return { ...estimate, estimated_credits_partial: partial }
  }
  send(run, assets(), name)
  assert.throws(() => send(run, assets(), name, undefined, 5), /不一致/)
  partial = true
  assert.throws(() => send(run, assets(), name, undefined, 6), /不完整/)
  assert.equal(calls.length, 3)
  assert.ok(calls.every(args => args.at(-1) === '--estimate'))
})

it('图片报价为零时保留解析状态，优先使用花生的状态文字', (t) => {
  const { assets, file } = sample(t)
  renameSync(file, file.replace(name, '头像.png'))
  const calls: string[][] = []
  const run: Run = (...args) => {
    calls.push(args)
    if (args.includes('--estimate')) {
      return {
        items: [{}],
        estimated_credits_total: 0,
      }
    }
    return {
      added: [
        { file_id: 51, status: 2, status_label: 'analysing' },
      ],
    }
  }
  send(run, assets(), '头像.png', '77', 0)
  assert.equal(calls.length, 2)
  assert.equal(assets().assets[0].cloud[0].status, 'analysing')
})

it('模拟批准单文件上传，记录素材 ID 并阻止重复上传', (t) => {
  const { assets, file } = sample(t)
  const calls: string[][] = []
  const run: Run = (...args) => {
    calls.push(args)
    return args.includes('--estimate')
      ? estimate
      : {
          added: [
            { file_id: 435, status: 'analysing' },
          ],
        }
  }
  send(run, assets(), name, '77', 6)
  assert.deepEqual(calls[0], [
    'material',
    'add',
    file,
    '--estimate',
  ])
  assert.deepEqual(calls[1], [
    'material',
    'add',
    file,
    '--folder',
    '77',
  ])
  assert.equal(assets().assets[0].cloud[0].id, '435')
  assert.throws(() => send(run, assets(), name, '77', 6), /重复上传/)
  assert.equal(calls.length, 2)
})

it('同 ID 的素材库、编辑上传独立保存，过滤临时地址', () => {
  const row = { id: 123, name: '片段', url: 'sensitive' }
  const responses = [
    {
      total: 1,
      folders: [
        { id: 42, name: '合集' },
      ],
      materials: [],
    },
    {
      total: 1,
      materials: [row],
    },
    {
      total: 1,
      materials: [row],
    },
  ]
  const { items, folders } = catalog(() => responses.shift())
  assert.equal(folders.get('42'), '合集')
  assert.equal(items.get('library:123')?.folder, '42')
  assert.equal(items.get('upload:123')?.folder, null)
  assert.doesNotMatch(JSON.stringify([...items]), /sensitive/)
})
