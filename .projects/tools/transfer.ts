import type { CloudFile, Id, MaterialState, Run } from './huasheng.ts'
import type { Materials } from './materials.ts'
import { basename, extname } from 'node:path'
import { catalog, materialStatus } from './huasheng.ts'
import { fileHash } from './materials.ts'

interface LinkOptions {
  file?: string
  source: CloudFile['origin']
  clip?: string
}

export function link(run: Run, assets: Materials, pid: string, id: string, options: LinkOptions) {
  const { file, source, clip } = options
  if (clip && (pid === '-' || !/^(?:\d{6}|\d{9})$/.test(clip)))
    throw new Error('记录分镜请先关联 PID，并使用 6 位或 9 位 clip_id')
  if (!/^\d+$/.test(id))
    throw new Error('请填写数字 ID')
  const asset = file
    ? assets.select(file).asset
    : undefined
  if (source === 'flow') {
    if (!file || pid === '-')
      throw new Error('登记 Flow 附件需要已关联项目及 --file')
    assets.link({
      origin: source,
      id,
      name: file,
      status: '手工登记',
    }, asset, clip)
  }
  else {
    const item = catalog(run, { origin: source, id }).items.get(`${source}:${id}`)
    if (!item)
      throw new Error('指定来源中没有该 ID，请检查 status')
    assets.link(item, asset, clip)
  }
  assets.save()
  console.log(assets.summary())
}

interface Estimate {
  estimated_credits_total?: number
  estimated_credits_partial?: boolean
  items?: { already_id?: Id }[]
}

interface Receipt {
  failed?: unknown[]
  added?: (MaterialState & { file_id: Id })[]
}

export function send(run: Run, assets: Materials, relative: string, folder?: string, approved?: number) {
  const { path, asset } = assets.select(relative)
  if (![
    '.mp4',
    '.mov',
    '.mkv',
    '.webm',
    '.png',
    '.jpg',
    '.jpeg',
  ].includes(extname(path).toLowerCase())) {
    throw new Error('花生素材库不支持这个格式，请保留原件或选用其他方式')
  }
  if (asset.cloud.some(c => c.origin === 'library'))
    throw new Error('本记录已有入库 ID，请先核对，避免重复上传')
  const args = ['material', 'add', path]
  if (folder !== undefined && !/^\d+$/.test(folder))
    throw new Error('文件夹 ID 必须为数字')
  // hs 估价只接受素材本身，目标文件夹在确认上传时指定。
  const estimate = run(...args, '--estimate') as Estimate
  const cost = estimate.estimated_credits_total
  if (estimate.estimated_credits_partial || !Number.isFinite(cost) || estimate.items?.length !== 1)
    throw new Error('报价不完整，不执行上传')
  console.log(`${relative} 预计 ${cost} 积分，目标文件夹 ${folder ?? '顶层'}`)
  if (estimate.items[0].already_id) {
    console.log('已上传过，请用 link 核对 ID', estimate.items[0].already_id)
    return
  }
  if (approved === undefined)
    return
  if (approved !== cost || approved < 0)
    throw new Error('最新报价与授权不一致，未上传')
  if (fileHash(path) !== asset.sha256)
    throw new Error('报价后文件发生变化，未上传')
  if (folder !== undefined)
    args.push('--folder', folder)
  const result = run(...args) as Receipt
  if (result.failed?.length || result.added?.length !== 1 || !result.added[0].file_id)
    throw new Error('未确认上传结果，请先查询素材库，勿直接重试')
  const { file_id } = result.added[0]
  const status = materialStatus(result.added[0])
  console.log(`入库 ID ${file_id}，状态 ${status}，稍后用 sync 复核`)
  assets.link({
    origin: 'library',
    id: String(file_id),
    name: basename(path),
    folder,
    status,
  }, asset)
  assets.save()
}
