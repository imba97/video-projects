import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { it } from 'node:test'
import { backup, backupFiles, verifyArchive } from '../backup.ts'
import { readText, writeText } from '../files.ts'
import { fileHash } from '../materials.ts'
import { scan } from '../projects.ts'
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
  scan(workspace, entry.path)
  writeText(workspace.record(entry, 'clips.json'), '{"clips":[]}')
  writeText(workspace.record(entry, '投稿.md'), '章节和简介')
  const paths = backupFiles(workspace, entry)
  assert.ok(paths.includes('.projects/漫游/第一集/投稿.md'))
  assert.ok(paths.includes('.projects/漫游/第一集/clips.json'))
  assert.ok(paths.includes('.projects/漫游/第一集/materials.json'))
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
it('真实 ZIP 解压后逐项复算，拒绝清单与压缩内容不符', (t) => {
  const { root } = fixture(t)
  const tar = process.platform === 'win32'
    ? 'tar.exe'
    : 'bsdtar'
  const dir = join(root, 'source')
  mkdirSync(dir)
  const file = join(dir, '文稿.md')
  const zip = join(root, 'test.zip')
  writeText(file, 'before')
  const sums = [`${fileHash(file)}  文稿.md`]
  writeText(join(dir, 'SHA256SUMS.txt'), `${sums[0]}\n`)
  const pack = () => execFileSync(tar, [
    '-acf',
    zip,
    '--options',
    'zip:hdrcharset=UTF-8',
    '.',
  ], { cwd: dir })
  pack()
  verifyArchive(zip, sums, root, tar)
  writeText(file, 'after')
  pack()
  assert.throws(() => verifyArchive(zip, sums, root, tar), /内容不一致/)
})
it('打包完成后仅发布 ZIP 和外部校验值，支持中文路径与版本标记', (t) => {
  const { workspace, entry, root } = fixture(t)
  for (const file of [
    'package.json',
    'pnpm-lock.yaml',
    'pnpm-workspace.yaml',
    'eslint.config.ts',
    'tsconfig.json',
    '.gitignore',
  ]) {
    writeText(join(root, file), 'fixture')
  }
  writeText(workspace.record(entry, 'previews/local/versions.json'), '{}')
  writeText(workspace.record(entry, 'previews/local/成片.mp4'), 'media')
  backup(workspace, entry)
  const folder = workspace.record(entry, 'exports')
  const [name] = readdirSync(folder)
  const dir = join(folder, name)
  const zip = `${name}.zip`
  assert.deepEqual(readdirSync(dir).sort(), [zip, `${zip}.sha256`])
  assert.equal(readText(join(dir, `${zip}.sha256`)), `${fileHash(join(dir, zip))}  ${zip}\n`)
})
