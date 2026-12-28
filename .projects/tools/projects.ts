import type { Entry, Workspace } from './workspace.ts'
import { existsSync, readdirSync } from 'node:fs'
import { safePath } from './files.ts'
import { Materials } from './materials.ts'
import { RecordBatch } from './transaction.ts'

export function show(workspace: Workspace, entry: Entry) {
  workspace.memory(entry)
  const assets = new Materials(workspace, entry)
  console.log(entry.name, entry.path, entry.state)
  console.log(assets.summary())
  for (const asset of assets.assets) {
    const local = asset.paths.filter(p => assets.local.get(p) === asset)
    const names = local.length
      ? local
      : asset.paths.slice(-1)
    console.log(`  ${names.join(', ')}  [${local.length ? '本机' : '本机无文件'}]`)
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

export function status(workspace: Workspace) {
  for (const entry of workspace.entries.values()) {
    if (entry.kind !== '项目')
      continue
    const missing = !existsSync(workspace.memoryPath(entry))
    console.log(entry.path, entry.name, missing ? '目录或记忆缺失' : entry.state)
  }
  inspectDirectories(workspace)
}

export function scan(workspace: Workspace, path?: string) {
  const entries = path
    ? [
        workspace.get(path),
      ]
    : Array.from(workspace.entries.values()).filter(e => e.kind === '项目')
  const batch = new RecordBatch()
  workspace.checkIndex()
  batch.watch(workspace.index)
  const summaries = entries.map((entry) => {
    batch.watch(workspace.memoryPath(entry))
    workspace.memory(entry)
    const file = workspace.record(entry, 'materials.json')
    batch.watch(file)
    const materials = new Materials(workspace, entry)
    batch.json(file, { assets: materials.assets })
    return materials.summary()
  })
  batch.commit()
  entries.forEach((entry, i) => console.log(entry.path, summaries[i]))
}
