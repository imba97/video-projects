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

export async function loadPlan(workspace: Workspace, entry: Entry, profile: Profile): Promise<Plan> {
  workspace.memory(entry)
  const record = (file: string) => workspace.record(entry, file)
  const film: Film = (await import(pathToFileURL(record('scenes/studio.ts')).href)).default
  const voiceDir = record('previews/voice')
  const voice = checkedFile(voiceDir, film.voice)
  const cues = parseSrt(readText(checkedFile(voiceDir, film.subtitles)))
  const recordings: Record<string, Screen[]> = Object.create(null)
  for (const scene of film.scenes) {
    if (!scene.terminal)
      continue
    const { name } = scene.terminal
    recordings[name] = readJson<Screen[]>(record(`previews/terminal/${recordingName(name)}`), [])
  }
  const scenes = compileTimeline(film, cues, voiceSeconds(voice), profile, recordings)
  const scripts = new Map<string, string>()
  const media = safePath(workspace.projects, entry.path)
  for (const shot of scenes) {
    if (!scripts.has(shot.entry))
      scripts.set(shot.entry, await sceneSource(record('scenes'), shot.entry))
    shot.assets = Object.fromEntries(Object.entries(shot.assets).map(([key, path]) => [
      key,
      dataUrl(checkedFile(media, path)),
    ]))
  }
  return {
    profile,
    voice,
    directory: record(`.cache/studio/${profile}`),
    scenes,
    scripts,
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
