import type { Run } from './huasheng.ts'
import type { Workspace } from './workspace.ts'
import { readText, safePath, writeJson } from './files.ts'
import { cleanText, listing, materialStatus } from './huasheng.ts'

interface Folder {
  id: string
  name: string
  purpose: string
}

interface SharedAsset {
  id: string
  name: string
  folder: string
  status: string
  aliases: string[]
  usage: string
  restrictions: string
  missing?: boolean
}

export interface Library {
  folders: Folder[]
  assets: SharedAsset[]
}

// 只读已登记的公共文件夹。核对 ID 和名称，避免把其他账号的素材写进索引。
export function refreshLibrary(index: Library, run: Run): Library {
  const root = listing(run, 'materials', 'material', 'ls')
  const folders = new Map(root.folders?.map(f => [
    String(f.id),
    f.name,
  ]))
  for (const folder of index.folders) {
    if (folders.get(folder.id) !== folder.name)
      throw new Error(`公共文件夹 ${folder.id} 与记录不符，请核对花生账号和目录名称`)
  }

  const previous = new Map(index.assets.map(asset => [asset.id, asset]))
  const current = new Map<string, SharedAsset>()
  for (const folder of index.folders) {
    const page = listing(run, 'materials', 'material', 'ls', '--folder', folder.id)
    if (page.materials.length !== page.total)
      throw new Error(`${folder.name} 列表不完整，已保留原索引`)
    for (const file of page.materials) {
      if (file.is_folder)
        continue
      const id = String(file.id)
      if (!/^\d+$/.test(id) || current.has(id))
        throw new Error(`公共素材 ID 异常或重复：${id}`)
      const saved = previous.get(id)
      current.set(id, {
        id,
        name: cleanText(file.name),
        folder: folder.id,
        status: materialStatus(file),
        aliases: saved?.aliases ?? [],
        usage: saved?.usage ?? '',
        restrictions: saved?.restrictions ?? '',
      })
    }
  }
  for (const asset of index.assets) {
    if (!current.has(asset.id))
      current.set(asset.id, { ...asset, missing: true })
  }
  const assets = Array.from(current.values()).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }))
  return { folders: index.folders, assets }
}

export function library(workspace: Workspace, query = '', run?: Run) {
  const path = safePath(workspace.mirror, 'library/index.json')
  const local: Library = JSON.parse(readText(path))
  const index = run
    ? refreshLibrary(local, run)
    : local
  if (run)
    writeJson(path, index)

  const matches = (parts: string[]) => parts.join(' ').toLowerCase().includes(query.toLowerCase())
  let shown = 0
  for (const folder of index.folders) {
    const category = matches([folder.id, folder.name, folder.purpose])
    const files = index.assets.filter(a => a.folder === folder.id
      && (category || matches([
        a.id,
        a.name,
        ...a.aliases,
        a.usage,
        a.restrictions,
      ])))
    if (!category && !files.length)
      continue
    shown++
    console.log(`${folder.name}  #${folder.id}  ${folder.purpose}（${files.length}）`)
    for (const item of files) {
      console.log(' ', item.id, item.name, item.missing ? '本次未找到，请核对' : item.status, item.aliases.join('、'))
      if (item.usage || item.restrictions)
        console.log('   ', item.usage, item.restrictions)
    }
  }
  if (!shown)
    console.log('没有匹配的公共素材或分类')
}
