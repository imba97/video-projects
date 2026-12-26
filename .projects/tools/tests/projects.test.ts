import type { Run } from '../huasheng.ts'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { readText, writeText } from '../files.ts'
import { status, syncOne } from '../projects.ts'
import { checkedSnapshot, snapshot } from '../snapshot.ts'
import { Workspace } from '../workspace.ts'
import { fixture, pid, repo } from './fixture.ts'

it('重复初始化保留手写记忆、别名和系列', (t) => {
  const { workspace, root, entry, memory, index } = fixture(t)
  writeText(memory, '# 手写\n保留原声\n')
  const first = readText(index)
  syncOne(workspace, workspace.init(entry.path))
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
  status(workspace, () => ({ projects: [], total: 0, materials: [] }))
  const output = JSON.stringify(log.mock.calls)
  assert.doesNotMatch(output, /node_modules|无关目录/)
  assert.match(output, /漫游\/第二集/)
})

it('核对 PID、分镜和手改冲突，重复同步不产生差异', (t) => {
  const { workspace, entry, memory, root } = fixture(t)
  const run: Run = (...args) => {
    if (args[0] === 'project') {
      assert.equal(args[2], pid)
      return {
        pid,
        script: '第一幕',
        state: 'READY',
        clip_count: 1,
        project_url: 'https://secret',
        name: '小巷',
      }
    }
    assert.deepEqual(args, ['clip', 'ls', '--pid', pid])
    return {
      pid,
      clips: [
        { clip_id: 123456789, content: '开场 https://secret', preview_url: 'https://secret' },
      ],
    }
  }
  const remote = {
    run,
    items: new Map(),
  }
  syncOne(workspace, entry, remote, pid)
  assert.ok(readText(memory).includes(pid))
  assert.equal(new Workspace(root).get(entry.path).state, 'READY')
  const path = workspace.record(entry, 'clips.json')
  const previous = readText(path)
  syncOne(workspace, entry, remote)
  assert.equal(readText(path), previous)
  assert.equal(JSON.parse(previous).clips[0].clip_id, 123456789)
  assert.doesNotMatch(previous + readText(workspace.record(entry, 'project.json')), /secret/)
  writeText(path, previous.replace('开场', '手改'))
  assert.throws(() => syncOne(workspace, entry, remote), /本地修改/)
  assert.match(readText(path), /手改/)
  const other = workspace.init('另一期')
  assert.throws(() => syncOne(workspace, other, remote, pid), /已用于/)
  assert.throws(() => syncOne(workspace, entry, remote, '999999999999999'), /已关联/)
})

it('兼容原版有小数尾零的快照及校验值', (t) => {
  const { root } = fixture(t)
  const path = join(root, 'clips.json')
  const original = `{"clips": [{"clip_id": 123456789, "duration_s": 3.0}], "pid": "${pid}"}`
  const hash = createHash('sha256').update(original).digest('hex')
  writeText(path, `${original.slice(0, -1)}, "_digest": "${hash}"}`)
  const next = checkedSnapshot(path, JSON.parse(original))
  assert.equal(next.clips?.length, 1)
})

it('flow 仅保留版本，不记录带签名的时间线链接', () => {
  const result = snapshot((...args) => args.includes('--timeline')
    ? {
        pid,
        revision: 4,
        version: 3,
        timeline: { url: 'secret' },
      }
    : { pid, session: {}, state: 'READY' }, pid)
  assert.equal(result.clips, null)
  assert.ok('timeline' in result.project)
  assert.deepEqual(result.project.timeline, { revision: 4, version: 3 })
  assert.doesNotMatch(JSON.stringify(result), /secret/)
})

it('云端读取失败不改索引和项目记忆', (t) => {
  const { workspace, entry, index, memory } = fixture(t)
  const before = [
    readText(index),
    readText(memory),
  ]
  const run = () => {
    throw new Error('PROJECT_NOT_FOUND')
  }
  assert.throws(() => syncOne(workspace, entry, {
    run,
    items: new Map(),
  }, pid), /PROJECT_NOT_FOUND/)
  assert.deepEqual([
    readText(index),
    readText(memory),
  ], before)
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
    '.projects/library/index.json',
    '.projects/tools/tests/example.test.ts',
    '.projects/独立/project.json',
    '.projects/漫游/第一集/materials.json',
    '.projects/漫游/第一集/文稿.md',
    '.projects/独立/clips.json',
  ]
  const ignore = [
    '漫游/AGENTS.md',
    'projects/漫游/第一集/原片.mp4',
    'projects/漫游/第一集/图/样张.PNG',
    '.env',
    '.hs/credentials.json',
    '.projects/漫游/第一集/.cache/files.json',
    '.projects/独立/exports/project.json',
    '.projects/独立/log.txt',
    '.projects/漫游/第一集/签名链接.json',
    '素材.zip',
    '.agents/skills/tool-setup/private.json',
    '.projects/library/片头.mp4',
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
