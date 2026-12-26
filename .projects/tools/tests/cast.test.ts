import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { it } from 'node:test'
import { backupFiles } from '../backup.ts'
import { readText, writeText } from '../files.ts'
import { decodeCast, importCast } from '../render/studio/cast.ts'
import { fixture } from './fixture.ts'

function build(version: number, events: unknown[]) {
  return [
    JSON.stringify(version === 2
      ? { version, width: 60, height: 5 }
      : {
          version,
          term: { cols: 60, rows: 5 },
        }),
    ...events.map(row => JSON.stringify(row)),
  ].join('\n')
}

it('兼容绝对与相对时间，只保留屏幕输出并重放覆盖、换行与颜色', async () => {
  for (const v of [2, 3]) {
    const frames = await decodeCast(build(v, [
      [0, 'o', '\x1B[32m10%\x1B[0m'],
      [0.2, 'i', 'sensitive'],
      [
        v === 2
          ? 0.3
          : 0.1,
        'o',
        '\r90%',
      ],
      [8, 'o', '\r\nsecret'],
    ]), {
      idle: 0.5,
      mask: ['secret'],
    })
    assert.deepEqual(frames.map(r => r.lines), [
      ['10%'],
      ['90%'],
      ['90%', '•••'],
    ])
    assert.ok(Math.abs(frames[1].at - 0.3) < 1e-8)
    assert.equal(frames[2].at, 0.8)
  }
})

it('截取时恢复起始屏幕并排除尾部，校样确认与备份隔离', async (t) => {
  const { entry, workspace } = fixture(t)
  const source = build(3, [
    [0, 'o', 'a'],
    [2, 'o', 'b'],
    [1, 'o', 'c'],
  ])
  assert.deepEqual(await decodeCast(source, { from: 1, to: 3 }), [
    {
      at: 0,
      lines: ['a'],
    },
    {
      at: 1,
      lines: ['ab'],
    },
  ])
  const local = (file: string) => workspace.record(entry, `.cache/recordings/demo.${file}`)
  const target = workspace.record(entry, 'previews/terminal/demo.json')
  writeText(local('cast'), source)
  await importCast(workspace, entry, 'demo')
  assert.ok(!existsSync(target))
  const digest = createHash('sha256').update(JSON.stringify(JSON.parse(readText(local('review.json'))))).digest('hex')
  await assert.rejects(importCast(workspace, entry, '../demo', digest))
  await assert.rejects(importCast(workspace, entry, 'demo', 'wrong'))
  await importCast(workspace, entry, 'demo', digest)
  assert.ok(existsSync(target))
  const files = backupFiles(workspace, entry).join('\n')
  assert.match(files, /terminal\/demo\.json/)
  assert.doesNotMatch(files, /recordings|review\.json/)
})
