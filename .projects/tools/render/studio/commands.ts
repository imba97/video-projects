import type { Entry, Workspace } from '../../workspace.ts'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { writeJson } from '../../files.ts'
import { assemble } from './assemble.ts'
import { loadPlan } from './plan.ts'
import { preview } from './preview.ts'
import { render } from './render.ts'

export async function studio(action: string, workspace: Workspace, entry: Entry, args: string[]) {
  const { values } = parseArgs({
    args,
    options: {
      draft: { type: 'boolean' },
      force: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
      shot: { type: 'string' },
      jobs: { type: 'string' },
    },
  })
  if (values.help) {
    console.log('默认 1080p / 30 fps，--draft 为 720p / 15 fps。render 支持 --shot a,b。render 和 assemble 支持 --force 和 --jobs auto|1|2|3|4。')
    return
  }
  if (values.shot !== undefined && (action !== 'render' || !values.shot.trim()))
    throw new Error('仅 render 支持 --shot，多个镜号用逗号分隔')
  if (values.jobs !== undefined && !['render', 'assemble'].includes(action))
    throw new Error('仅 render 和 assemble 支持 --jobs')
  if (values.force && !['render', 'assemble'].includes(action))
    throw new Error('仅 render 和 assemble 支持 --force')
  const plan = await loadPlan(workspace, entry, values.draft ? 'draft' : 'final', values.shot)
  const summary = plan.scenes.map(({ id, first, frames, fps, actions, cues }) => ({
    id,
    first,
    frames,
    fps,
    actions,
    cues: cues.map(c => c.number),
  }))
  const timeline = join(plan.directory, 'timeline.json')
  writeJson(timeline, summary)
  if (action === 'timeline') {
    console.table(summary.map(({ id, first, frames, fps }) => ({ id, first, frames, fps })))
    console.log(timeline)
    return
  }
  if (action === 'preview')
    return preview(plan)
  const files = await render(plan, values)
  if (action === 'assemble') {
    const out = values.draft
      ? join(plan.directory, 'reviews')
      : workspace.record(entry, 'previews/local')
    assemble(plan, files, out)
  }
}
