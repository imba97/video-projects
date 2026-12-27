import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { backupFiles } from '../backup.ts'
import { readText, writeText } from '../files.ts'
import { sync, syncOne } from '../projects.ts'
import { fontSignature } from '../render/studio/environment.ts'
import { RecordBatch } from '../transaction.ts'
import { versions } from '../versions.ts'
import { fixture, pid } from './fixture.ts'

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
it('同步期间保留新写入的手工记忆并恢复内存项目号', (t) => {
  const { workspace, entry, memory } = fixture(t)
  const run = () => {
    writeText(memory, '用户更新')
    return { pid, state: 'PLANNING' }
  }
  assert.throws(() => syncOne(workspace, entry, {
    run,
    items: new Map(),
  }, pid), /记录发生变化/)
  assert.equal(readText(memory), '用户更新')
  assert.equal(entry.pid, '-')
  assert(!existsSync(workspace.record(entry, 'project.json')))
})
it('批量扫描最后一个项目有冲突时不写入前一个项目', (t) => {
  const { workspace, entry } = fixture(t)
  const other = workspace.init('第二项')
  writeText(workspace.memoryPath(other), '- 花生 PID：冲突')
  assert.throws(() => sync(workspace), /冲突/)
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
