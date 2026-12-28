import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { readText, writeText } from '../files.ts'
import { scan, status } from '../projects.ts'
import { Workspace } from '../workspace.ts'
import { fixture, repo } from './fixture.ts'

it('重复初始化保留手写记忆、别名和系列', (t) => {
  const { workspace, root, entry, memory, index } = fixture(t)
  writeText(memory, '# 手写\n保留原声\n')
  const first = readText(index)
  scan(workspace, workspace.init(entry.path).path)
  assert.equal(readText(index), first)
  assert.match(readText(memory), /保留原声/)
  assert.ok(existsSync(join(root, 'projects/漫游/AGENTS.md')))
  assert.ok(existsSync(workspace.record(entry, 'materials.json')))
  assert.equal(new Workspace(root).get(entry.path).alias, '第一站')
})

it('独立项目和系列接受索引路径和短路径，镜像不重复项目根目录', (t) => {
  const { workspace, root, index } = fixture(t)
  const entry = workspace.init('projects/独立')
  assert.equal(workspace.memoryPath(entry), join(root, 'projects/独立/AGENTS.md'))
  assert.equal(workspace.record(entry, '文稿.md'), join(root, '.projects/独立/文稿.md'))
  assert.equal(workspace.init('独立'), entry)
  assert.equal(workspace.get('projects\\漫游\\第一集').path, '漫游/第一集')
  assert.match(readText(index), /\| projects\/漫游\/第一集 \|/)
  assert.match(readText(index), /\| projects\/独立 \|/)
  assert.equal(new Workspace(root).get('独立').path, '独立')
  assert.ok(!existsSync(join(root, '独立')))
})

it('拒绝越界和同名系列，盘点只查看 projects 内的项目与系列', (t) => {
  const { workspace, root } = fixture(t)
  for (const bad of [
    '../逃逸',
    '/root',
    'D:\\temp',
    '系列/../文件',
    'a|b',
    'tools',
    '.git',
    '漫游',
    'node_modules',
    'projects',
    'projects/../逃逸',
    'projects/漫游/第一集/多余',
  ])
    assert.throws(() => workspace.init(bad))
  writeText(join(root, '无关目录/文件'), '')
  writeText(join(root, 'projects/node_modules/pkg/package.json'), '{}')
  writeText(join(root, 'projects/漫游/第二集/文件'), '')
  const log = t.mock.method(console, 'log', () => {})
  status(workspace)
  const output = JSON.stringify(log.mock.calls)
  assert.doesNotMatch(output, /node_modules|无关目录/)
  assert.match(output, /漫游\/第二集/)
  assert.match(output, /漫游\/第一集/)
  assert.match(output, /筹备中/)
})

it('索引记录本地进度，扫描不改动手写内容', (t) => {
  const { index, memory, root, entry } = fixture(t)
  const updated = readText(index).replace('筹备中', '已审片')
  writeText(index, updated)
  const workspace = new Workspace(root)
  assert.equal(workspace.get(entry.path).state, '已审片')
  const before = readText(memory)
  scan(workspace)
  assert.equal(readText(index), updated)
  assert.equal(readText(memory), before)
})

it('git 收录记忆、配置和脚本，排除媒体、密钥、依赖和缓存', (t) => {
  const { root } = fixture(t)
  const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })
  git('init', '-q')
  writeText(join(root, '.gitignore'), readText(join(repo, '.gitignore')))
  const keep = [
    'AGENTS.md',
    '.gitignore',
    'projects/独立/AGENTS.md',
    'projects/漫游/AGENTS.md',
    'projects/漫游/第一集/AGENTS.md',
    'package.json',
    'tsconfig.json',
    'pnpm-workspace.yaml',
    'pnpm-lock.yaml',
    'eslint.config.ts',
    '.projects/tools/videos.ts',
    '.agents/skills/tool-setup/SKILL.md',
    '.agents/skills/tool-setup/agents/openai.yaml',
    '.projects/tools/tests/example.test.ts',
    '.projects/漫游/第一集/materials.json',
    '.projects/漫游/第一集/文稿.md',
    '.projects/独立/clips.json',
  ]
  const ignore = [
    '漫游/AGENTS.md',
    'projects/漫游/第一集/原片.mp4',
    'projects/漫游/第一集/图/样张.PNG',
    '.env',
    '.projects/漫游/第一集/.cache/files.json',
    '.projects/独立/exports/materials.json',
    '.projects/独立/log.txt',
    '.projects/漫游/第一集/签名链接.json',
    '素材.zip',
    '.agents/skills/tool-setup/private.json',
    'node_modules/foo/AGENTS.md',
  ]
  for (const path of [
    ...keep,
    ...ignore,
  ]) {
    if (!existsSync(join(root, path)))
      writeText(join(root, path), '')
  }
  const files = git('ls-files', '-o', '--exclude-standard', '-z').split('\0').filter(Boolean)
  assert.deepEqual(files.sort(), keep.sort())
})
