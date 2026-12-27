import type { Entry, Workspace } from '../../workspace.ts'
import type { Film, Profile, Screen, Segment } from './timeline.ts'
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { readJson, readText, safePath } from '../../files.ts'
import { recordingName } from './cast.ts'
import { compileTimeline, parseSrt, profiles } from './timeline.ts'

export interface Plan {
  profile: Profile
  voice: string
  directory: string
  scenes: Segment[]
  scripts: Map<string, string>
  images: Record<string, string>
  revision: string
}

export function checkedFile(folder: string, path: string) {
  assert(path && !path.includes(':') && path.split(/[\\/]/).every(p => p && !p.startsWith('.')), '文件路径必须位于指定目录内')
  return safePath(folder, path)
}

export async function bundle(file: string, requireDraw = false) {
  const { outputFiles } = await build({
    entryPoints: requireDraw
      ? undefined
      : [file],
    stdin: requireDraw
      ? {
          contents: `import draw from ${JSON.stringify(file)}; export default draw`,
          resolveDir: import.meta.dirname,
          sourcefile: 'scene-entry.ts',
          loader: 'ts',
        }
      : undefined,
    bundle: true,
    write: false,
    platform: 'browser',
    format: 'iife',
    globalName: 'VideoModule',
    target: 'chrome120',
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
    loader: { '.png': 'dataurl', '.jpg': 'dataurl', '.webp': 'dataurl' },
  })
  return outputFiles[0].text
}

async function sceneSource(dir: string, entry: string) {
  const code = await bundle(checkedFile(dir, entry), true)
  return `${code}\n;window.painters[${JSON.stringify(entry)}]=VideoModule.default;\n`
}

export class ImagePool {
  readonly images: Record<string, string> = Object.create(null)
  private paths = new Map<string, string>()
  add(path: string) {
    const known = this.paths.get(path)
    if (known)
      return known
    const data = dataUrl(path)
    const id = createHash('sha256').update(data).digest('hex')
    this.paths.set(path, id)
    this.images[id] ??= data
    return id
  }
}

export function selectScenes<T extends { id: string }>(scenes: T[], shot?: string) {
  if (!shot)
    return scenes
  const ids = new Set(shot.split(','))
  const selected = scenes.filter(s => ids.has(s.id))
  assert(selected.length === ids.size, '镜号不存在，请检查 --shot')
  return selected
}

function dataUrl(path: string) {
  const suffix = path.split('.').at(-1)!.toLowerCase()
  assert(['png', 'jpeg', 'jpg', 'webp'].includes(suffix), '请使用 PNG、JPG 或 WebP 图片')
  const type = suffix === 'jpg'
    ? 'jpeg'
    : suffix
  return `data:image/${type};base64,${readFileSync(path).toString('base64')}`
}

export function voiceSeconds(voice: string) {
  const info = execFileSync('ffprobe', [
    '-v',
    'error',
    '-select_streams',
    'a:0',
    '-show_entries',
    'stream=duration:format=duration',
    '-of',
    'json',
    voice,
  ], { encoding: 'utf8', windowsHide: true })
  const { streams, format } = JSON.parse(info)
  const duration = Number(streams[0]?.duration ?? (streams.length ? format.duration : 0))
  assert(Number.isFinite(duration) && duration > 0, '配音没有有效的音轨时长')
  return duration
}

export async function loadPlan(workspace: Workspace, entry: Entry, profile: Profile, only?: string): Promise<Plan> {
  workspace.memory(entry)
  const record = (file: string) => workspace.record(entry, file)
  const film: Film = (await import(pathToFileURL(record('scenes/studio.ts')).href)).default
  const voiceDir = record('previews/voice')
  const voice = checkedFile(voiceDir, film.voice)
  const cues = parseSrt(readText(checkedFile(voiceDir, film.subtitles)))
  const recordings: Record<string, Screen[]> = Object.create(null)
  const selected = new Set(selectScenes(film.scenes, only))
  for (const scene of selected) {
    if (!scene.terminal)
      continue
    const { name } = scene.terminal
    recordings[name] ??= readJson<Screen[]>(record(`previews/terminal/${recordingName(name)}`), [])
  }
  // 所有切点均按全片计算。选镜渲染跳过无关的终端文件、脚本和图片。
  const layout = only
    ? {
        ...film,
        scenes: film.scenes.map(scene => selected.has(scene)
          ? scene
          : { ...scene, terminal: undefined }),
      }
    : film
  const scenes = compileTimeline(layout, cues, voiceSeconds(voice), profile, recordings)
  const pool = new ImagePool()
  const scripts = new Map<string, string>()
  const media = safePath(workspace.projects, entry.path)
  for (const shot of selectScenes(scenes, only)) {
    if (!scripts.has(shot.entry))
      scripts.set(shot.entry, await sceneSource(record('scenes'), shot.entry))
    shot.assets = Object.fromEntries(Object.entries(shot.assets).map(([key, path]) => [
      key,
      pool.add(checkedFile(media, path)),
    ]))
  }
  return {
    profile,
    voice,
    directory: record(`.cache/studio/${profile}`),
    scenes,
    scripts,
    images: pool.images,
    revision: film.revision ?? '',
  }
}

export const rendererFile = (name: string) => join(import.meta.dirname, `${name}.ts`)

export function sceneKey(shot: Segment, source: string, engine: string, profile: Profile, revision: string) {
  // 整片入点不暴露给绘制函数。前段变长时，后续内容和镜内时钟未变的镜头可继续使用。
  const inputs = JSON.stringify({
    ...shot,
    first: 0,
    revision,
    profile: profiles[profile],
  })
  return createHash('sha256').update(inputs).update(source).update(engine).digest('hex')
}
