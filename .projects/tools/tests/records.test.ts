import assert from 'node:assert/strict'
import { existsSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { backupFiles } from '../backup.ts'
import { readText, writeText } from '../files.ts'
import { scan } from '../projects.ts'
import { fontSignature } from '../render/studio/environment.ts'
import { RecordBatch } from '../transaction.ts'
import { versions } from '../versions.ts'
import { fixture } from './fixture.ts'

it('后续写入失败时恢复旧记录并移除新增记录', (t) => {
  const { root, memory } = fixture(t)
  const batch = new RecordBatch()
  const original = readText(memory)
  const created = join(root, 'new.json')
  batch.set(memory, 'new')
  batch.set(created, 'value')
  batch.set(join(memory, 'invalid'), 'blocked')
  assert.throws(() => batch.commit())
  assert.equal(readText(memory), original)
  assert(!existsSync(created))
})
it('扫描前索引被另行修改时保留用户更新', (t) => {
  const { workspace, index, entry } = fixture(t)
  writeText(index, '用户更新')
  assert.throws(() => scan(workspace), /总索引已被修改/)
  assert.equal(readText(index), '用户更新')
  assert(!existsSync(workspace.record(entry, 'materials.json')))
})
it('批量扫描最后一个项目缺少记忆时不写入前一个项目', (t) => {
  const { workspace, entry } = fixture(t)
  const other = workspace.init('第二项')
  unlinkSync(workspace.memoryPath(other))
  assert.throws(() => scan(workspace), /记忆缺失/)
  assert(!existsSync(workspace.record(entry, 'materials.json')))
})
it('定稿绑定已审内容并纳入备份，文件被替换时提示失效', (t) => {
  const { workspace, entry } = fixture(t)
  const file = workspace.record(entry, 'previews/local/第一版.mp4')
  writeText(file, 'first')
  assert.equal(versions(workspace, entry)[0].state, '未标记')
  const mark = (state: string) => versions(workspace, entry, '第一版.mp4', state)
  assert.throws(() => mark('final'), /审片/)
  mark('reviewed')
  assert.equal(mark('final')[0].final, '定稿')
  assert(backupFiles(workspace, entry).some(p => p.endsWith('/versions.json')))
  writeText(file, 'changed')
  assert.equal(versions(workspace, entry)[0].final, '定稿失效')
  assert.throws(() => mark('final'), /审片/)
})
it('字体新增和替换使渲染环境签名变化', (t) => {
  const { root } = fixture(t)
  const signature = () => fontSignature([root])
  const first = signature()
  writeText(join(root, 'fonts', 'test.ttf'), 'one')
  const next = signature()
  assert.notEqual(first, next)
  writeText(join(root, 'fonts', 'test.ttf'), 'new face')
  assert.notEqual(next, signature())
})
