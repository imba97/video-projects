import type { Run } from '../huasheng.ts'
import type { Library } from '../library.ts'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { it } from 'node:test'
import { readText, writeJson } from '../files.ts'
import { library, refreshLibrary } from '../library.ts'
import { fixture } from './fixture.ts'

const folders = [
  { id: '1', name: '公共 - 开场', purpose: '开场' },
  { id: '2', name: '公共 - 片尾', purpose: '收尾' },
]

const initial: Library = {
  folders,
  assets: [
    {
      id: '100',
      name: '旧版',
      folder: '1',
      status: 'ready',
      aliases: ['小动画'],
      usage: '开场',
      restrictions: '仅自有频道',
    },
  ],
}

it('公共素材跨目录移动后保留别名和限制，只访问登记的文件夹', () => {
  const run: Run = (...args) => {
    assert.deepEqual(args.slice(0, 2), ['material', 'ls'])
    if (!args.includes('--folder')) {
      return {
        total: 3,
        materials: [],
        folders: [
          ...folders,
          { id: '3', name: '私人' },
        ],
      }
    }
    assert.ok(['1', '2'].includes(args[3]))
    return args[3] === '1'
      ? { total: 0, materials: [] }
      : {
          total: 1,
          materials: [
            {
              id: 100,
              name: '新版',
              status: 3,
              status_label: 'ready',
              url: 'private',
            },
          ],
        }
  }
  const next = refreshLibrary(initial, run)
  assert.deepEqual(next.assets, [
    { ...initial.assets[0], folder: '2', name: '新版' },
  ])
  assert.deepEqual(refreshLibrary(next, run), next)
})

it('缺失的素材只标记，目录不匹配或列表不全时不改写本地索引', (t) => {
  const { workspace } = fixture(t)
  const path = join(workspace.mirror, 'library/index.json')
  writeJson(path, initial)
  const saved = readText(path)
  const empty = { total: 0, materials: [] }
  assert.throws(() => library(workspace, '', () => empty), /账号/)
  assert.throws(() => library(workspace, '', (...args) => args.includes('--folder')
    ? { total: 3, materials: [] }
    : { ...empty, folders }), /不完整/)
  assert.equal(readText(path), saved)
  const next = refreshLibrary(initial, () => ({ ...empty, folders }))
  assert.deepEqual(next.assets[0], { ...initial.assets[0], missing: true })
})

it('离线检索可按别名找到素材，保留使用限制', (t) => {
  const { workspace } = fixture(t)
  writeJson(join(workspace.mirror, 'library/index.json'), initial)
  const log = t.mock.method(console, 'log', () => {})
  library(workspace, '小动画')
  const output = log.mock.calls.map(call => call.arguments.join(' ')).join('\n')
  assert.match(output, /仅自有频道/)
  assert.doesNotMatch(output, /公共 - 片尾/)
  assert.throws(() => workspace.init('library'), /不可使用/)
})
