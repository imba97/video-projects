import assert from 'node:assert/strict'
import { join } from 'node:path'
import { it } from 'node:test'
import { backupFiles } from '../backup.ts'
import { writeText } from '../files.ts'
import { Workspace } from '../workspace.ts'
import { fixture } from './fixture.ts'

it('系列备份只恢复当前集和父级索引，跳过其余项目、缓存与云端回执', (t) => {
  const { root, index, workspace, entry } = fixture(t)
  workspace.init('漫游/第二集')
  workspace.init('独立项目')
  writeText(join(root, 'projects/漫游/第一集/素材/原片.mp4'), 'video')
  writeText(join(root, 'projects/漫游/第二集/原片.mp4'), 'other')
  for (const file of [
    'previews/voice/timeline.json',
    'previews/voice/回执.json',
    'previews/local/成片.mp4',
    'scenes/render.ts',
    '.cache/测试.mp4',
    'exports/旧备份.zip',
  ])
    writeText(workspace.record(entry, file), 'data')
  writeText(workspace.record(entry, '投稿.md'), '章节和简介')
  const paths = backupFiles(workspace, entry)
  assert.ok(paths.includes('.projects/漫游/第一集/投稿.md'))
  assert.ok(paths.includes('projects/漫游/AGENTS.md'))
  assert.ok(paths.includes('projects/漫游/第一集/素材/原片.mp4'))
  assert.ok(paths.includes('.projects/漫游/第一集/scenes/render.ts'))
  assert.ok(paths.includes('.projects/漫游/第一集/previews/local/成片.mp4'))
  assert.ok(paths.includes('.projects/漫游/第一集/previews/voice/timeline.json'))
  assert.doesNotMatch(paths.join('\n'), /回执|测试|第二集|旧备份/)
  writeText(index, workspace.snapshot(entry))
  const restored = new Workspace(root)
  assert.deepEqual(restored.get('漫游/第一集'), entry)
  assert.equal(restored.entries.size, 2)
})
