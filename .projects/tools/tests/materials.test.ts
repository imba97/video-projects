import type { TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { renameSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { writeText } from '../files.ts'
import { Materials } from '../materials.ts'
import { scan, show } from '../projects.ts'
import { fixture } from './fixture.ts'

const name = '街口.mp4'
function sample(t: TestContext) {
  const { workspace, entry, root } = fixture(t)
  const file = join(root, 'projects', entry.path, name)
  writeText(file, 'sample')
  const assets = () => new Materials(workspace, entry)
  return { assets, file, workspace, entry }
}

it('复制与改名按内容去重，原件移除后保留路径记录', (t) => {
  const { assets, file, workspace, entry } = sample(t)
  scan(workspace)
  const renamed = file.replace(name, '航拍.mp4')
  renameSync(file, renamed)
  writeText(file, 'sample')
  const second = assets()
  assert.equal(second.assets.length, 1)
  assert.equal(second.local.size, 2)
  scan(workspace, entry.path)
  unlinkSync(renamed)
  unlinkSync(file)
  const third = assets()
  assert.deepEqual(third.assets[0].paths, [name, '航拍.mp4'])
  assert.deepEqual(Object.keys(third.assets[0]).sort(), ['bytes', 'paths', 'sha256'])
  assert.match(third.summary(), /未在本机找到 1/)
  const log = t.mock.method(console, 'log', () => {})
  show(workspace, entry)
  const output = log.mock.calls.map(call => call.arguments.join(' ')).join('\n')
  assert.match(output, /本机无文件/)
  assert.match(output, /航拍.mp4/)
})
