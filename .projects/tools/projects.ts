import type { Inventory, Run } from './huasheng.ts'
import type { Entry, Workspace } from './workspace.ts'
import { existsSync, readdirSync } from 'node:fs'
import { label, safePath } from './files.ts'
import { catalog, listing } from './huasheng.ts'
import { Materials } from './materials.ts'
import { checkedSnapshot, snapshot } from './snapshot.ts'
import { RecordBatch } from './transaction.ts'

export function show(workspace: Workspace, entry: Entry) {
  workspace.memory(entry)
  const assets = new Materials(workspace, entry)
  console.log(entry.name, entry.path, entry.pid, entry.state)
  console.log(assets.summary())
  for (const asset of assets.assets) {
    const local = asset.paths.filter(p => assets.local.get(p) === asset)
    const names = local.length
      ? local
      : asset.paths.slice(-1)
    const labels = names.length
      ? names
      : asset.cloud.map(file => file.name)
    console.log(`  ${labels.join(', ')}  [${local.length ? '本机' : '本机无文件'}]`)
    for (const file of asset.cloud)
      console.log(`    ${file.origin}  ${file.id}  ${file.status || '-'}`)
    if (asset.clip_ids.length)
      console.log('    已用分镜', asset.clip_ids.join(', '))
  }
}

function inspectDirectories(workspace: Workspace, parent?: string) {
  const root = parent
    ? safePath(workspace.projects, parent)
    : workspace.projects
  if (!existsSync(root))
    return
  for (const child of readdirSync(root, { withFileTypes: true })) {
    if (!child.isDirectory() || child.name.startsWith('.') || child.name.toLowerCase() === 'node_modules')
      continue
    const path = parent
      ? `${parent}/${child.name}`
      : child.name
    const entry = workspace.entries.get(path.toLowerCase())
    if (!entry)
      console.log(`  发现未登记目录 ${path}，请核对类型`)
    else if (entry.kind === '系列')
      inspectDirectories(workspace, path)
  }
}

export function status(workspace: Workspace, run: Run) {
  const videos = listing(run, 'projects', 'project', 'ls')
  const { items, folders } = catalog(run)
  const entries = Array.from(workspace.entries.values()).filter(e => e.kind === '项目')
  const byPid = new Map(entries.filter(e => e.pid !== '-').map(e => [e.pid, e]))
  const seen = new Set<string>()
  console.log(`花生项目 ${videos.total} 个，素材文件夹 ${folders.size} 个，素材库和编辑上传共 ${items.size} 条`)
  for (const project of videos.projects) {
    const pid = String(project.pid)
    seen.add(pid)
    const match = byPid.get(pid)
    console.log(`  ${pid}  ${project.name}  →  ${match?.path ?? '待关联'}`)
  }
  for (const entry of entries) {
    if (!seen.has(entry.pid)) {
      console.log(' ', entry.path, entry.pid, entry.pid === '-'
        ? '本地筹备'
        : '本次未在云端列表找到')
    }
  }
  for (const [key, name] of folders)
    console.log('  文件夹', key, name)
  for (const item of items.values())
    console.log(' ', item.origin, item.id, item.name, item.status, '文件夹', item.folder ?? '-')
  inspectDirectories(workspace)
}

interface Remote { run: Run, items: Inventory }

function prepare(workspace: Workspace, batch: RecordBatch, entry: Entry, remote?: Remote, pid = entry.pid) {
  const memoryPath = workspace.memoryPath(entry)
  const materialPath = workspace.record(entry, 'materials.json')
  batch.watch(memoryPath)
  batch.watch(materialPath)
  workspace.verifyPid(entry, pid)
  const memory = workspace.memory(entry, pid)
  const assets = new Materials(workspace, entry)
  if (remote) {
    assets.refresh(remote.items)
    if (pid !== '-') {
      const projectPath = workspace.record(entry, 'project.json')
      const clipsPath = workspace.record(entry, 'clips.json')
      batch.watch(projectPath)
      batch.watch(clipsPath)
      const { project, clips } = snapshot(remote.run, pid)
      const state = label(project.state)
      // 先核对两个快照，有冲突时保留整组记录。
      const nextProject = checkedSnapshot(projectPath, project)
      const nextClips = clips && checkedSnapshot(clipsPath, clips)
      batch.json(projectPath, nextProject)
      if (nextClips)
        batch.json(clipsPath, nextClips)
      entry.pid = pid
      entry.state = state
    }
  }
  batch.json(materialPath, { assets: assets.assets })
  batch.set(memoryPath, memory)
  return assets.summary()
}

function syncBatch(workspace: Workspace, entries: Entry[], remote?: Remote, pid?: string) {
  const batch = new RecordBatch()
  workspace.checkIndex()
  batch.watch(workspace.index)
  const previous = entries.map(({ pid, state }) => ({ pid, state }))
  let summaries: string[]
  try {
    summaries = entries.map(entry => prepare(workspace, batch, entry, remote, pid))
    batch.set(workspace.index, workspace.indexText())
    batch.commit()
    workspace.acceptIndex()
  }
  catch (error) {
    entries.forEach((entry, i) => Object.assign(entry, previous[i]))
    throw error
  }
  entries.forEach((entry, i) => console.log(entry.path, entry.pid, entry.state, summaries[i]))
}

export function syncOne(workspace: Workspace, entry: Entry, remote?: Remote, pid?: string) {
  syncBatch(workspace, [entry], remote, pid)
}

export function sync(workspace: Workspace, path?: string, run?: Run, pid?: string) {
  if (pid !== undefined && !path)
    throw new Error('--pid 需要指定本地项目目录')
  const entries = path
    ? [
        workspace.get(path),
      ]
    : Array.from(workspace.entries.values()).filter(e => e.kind === '项目')
  if (!entries.length) {
    console.log('本地尚无项目。用 status 查看云端，用 init 登记本地项目。')
    return
  }
  const remote = run && { run, items: catalog(run).items }
  syncBatch(workspace, entries, remote, pid)
}
