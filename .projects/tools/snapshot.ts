import type { Id, Run } from './huasheng.ts'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readText } from './files.ts'
import { cleanText } from './huasheng.ts'

interface Project {
  pid: Id
  name?: string
  script?: string
  state: string
  aspect_ratio?: string
  clip_count?: number
  clips_ready?: number
  session?: unknown
}

interface Clip {
  idx?: number
  clip_id: Id
  state?: string
  content?: string
  duration_s?: number
  footage_s?: number
  pinned?: boolean
  apply_from?: number
}

function verifyPid(actual: Id, pid: string) {
  if (String(actual) !== pid)
    throw new Error('花生返回的项目号与请求不符')
}

function summary(clip: Clip) {
  const { idx, clip_id, state, duration_s, footage_s, pinned, apply_from } = clip
  return {
    idx,
    clip_id,
    state,
    duration_s,
    footage_s,
    pinned,
    apply_from,
    content: cleanText(clip.content ?? ''),
  }
}

export function snapshot(run: Run, pid: string) {
  const data = run('project', 'show', pid) as Project
  verifyPid(data.pid, pid)
  const { state, aspect_ratio, clip_count, clips_ready } = data
  const info = {
    pid,
    state,
    aspect_ratio,
    clip_count,
    clips_ready,
    name: cleanText(data.name ?? ''),
    script: cleanText(data.script ?? ''),
  }
  if ('session' in data) {
    let timeline
    if (state === 'READY') {
      const detail = run('project', 'show', pid, '--timeline') as { pid: Id, version: number, revision: number }
      verifyPid(detail.pid, pid)
      timeline = { version: detail.version, revision: detail.revision }
    }
    return {
      project: { ...info, mode: 'Flow', timeline },
      clips: null,
    }
  }
  let clips: Clip[] = []
  if (clip_count || state === 'READY') {
    const detail = run('clip', 'ls', '--pid', pid) as { pid: Id, clips: Clip[] }
    verifyPid(detail.pid, pid)
    clips = detail.clips.map(summary)
    if (clip_count && clips.length !== clip_count)
      throw new Error('项目和分镜数量暂不一致，请稍后重新同步')
  }
  return {
    project: { ...info, mode: '标准版' },
    clips: { pid, clips },
  }
}

interface RecordData {
  pid: string
  mode?: string
  script?: string
  clips?: Clip[]
  _digest?: string
}

// 旧版快照可能将整数秒写为 3.0。校验时保留原始数字文本。
class NumberLiteral {
  constructor(readonly source: string) {}
}

function canonical(value: unknown): string {
  if (value instanceof NumberLiteral)
    return value.source
  if (Array.isArray(value))
    return `[${value.map(canonical).join(', ')}]`
  if (!value || typeof value !== 'object')
    return JSON.stringify(value)
  const entries = Object.entries(value).filter(([, item]) => item !== undefined)
  entries.sort(([a], [b]) => a < b
    ? -1
    : 1)
  return `{${entries.map(([key, item]) => `${JSON.stringify(key)}: ${canonical(item)}`).join(', ')}}`
}

function digest(data: RecordData) {
  return createHash('sha256').update(canonical(data)).digest('hex')
}

export function checkedSnapshot(path: string, remote: RecordData) {
  if (existsSync(path)) {
    const previous: RecordData = JSON.parse(readText(path), (_key, value, context?: { source: string }) =>
      context && typeof value === 'number'
        ? new NumberLiteral(context.source)
        : value)
    const expected = previous._digest
    delete previous._digest
    if (expected !== digest(previous))
      throw new Error(`${path} 有本地修改，保留原文件，请先用 git diff 核对`)
    if (previous.pid !== remote.pid)
      throw new Error(`${path} 属于另一项目`)
    if (previous.mode && previous.mode !== remote.mode)
      throw new Error('云端项目模式与本地不一致，保留原记录')
    if (previous.clips?.length && !remote.clips?.length)
      throw new Error('远端分镜列表为空，保留原记录，请核对项目状态')
    if (previous.script && !remote.script)
      throw new Error('远端文稿为空，保留原记录，请核对项目状态')
  }
  return {
    ...remote,
    _digest: digest(remote),
  }
}
