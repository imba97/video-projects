import type { Plan } from './plan.ts'
import type { Profile, Segment } from './timeline.ts'
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, renameSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { chromium } from 'playwright-core'
import { readText, writeText } from '../../files.ts'
import { fileHash } from '../../materials.ts'
import { encoding } from '../video.ts'
import { encode } from './encode.ts'
import { fontSignature } from './environment.ts'
import { bundle, rendererFile, sceneKey } from './plan.ts'
import { profiles } from './timeline.ts'

export interface Options {
  force?: boolean
  shot?: string
  draft?: boolean
}

export function verifyMedia(path: string, profile: Profile, frames: number, withAudio = false) {
  const stdout = execFileSync('ffprobe', [
    '-v',
    'error',
    '-of',
    'json',
    '-show_entries',
    'stream=codec_type,codec_name,width,height,nb_frames,avg_frame_rate,duration',
    path,
  ], { encoding: 'utf8', windowsHide: true })
  const { streams } = JSON.parse(stdout)
  const { width, height, fps } = profiles[profile]
  const video = streams.find((s: { codec_type: string }) => s.codec_type === 'video')
  assert(video && video.width === width && video.height === height && video.codec_name === 'h264', '视频尺寸或编码错误')
  const [n, d] = video.avg_frame_rate.split('/').map(Number)
  assert(Number(video.nb_frames) === frames && Math.abs(n / d - fps) < 0.005 && Math.abs(Number(video.duration) - frames / fps) < 1 / fps, '画面时长或帧数不符')
  const audio = streams.find((s: { codec_type: string }) => s.codec_type === 'audio')
  if (withAudio)
    assert(audio && Math.abs(Number(audio.duration) - frames / fps) <= 1 / fps, '音画长度偏差超过一帧')
  else
    assert(!audio, '分镜中不能夹带音频')
}

export function reusable(file: string) {
  return existsSync(file) && existsSync(`${file}.sha256`) && readText(`${file}.sha256`).trim() === fileHash(file)
}

export function selectScenes(scenes: Segment[], shot?: string) {
  if (!shot)
    return scenes
  const ids = new Set(shot.split(','))
  const selected = scenes.filter(s => ids.has(s.id))
  assert(selected.length === ids.size, '镜号不存在，请检查 --shot')
  return selected
}

export async function render(plan: Plan, options: Options) {
  const { profile, directory } = plan
  const selected = selectScenes(plan.scenes, options.shot)
  mkdirSync(directory, { recursive: true })
  const engine = await bundle(rendererFile('exporter'))
  const codec = encoding(profile === 'final'
    ? 15
    : 21)
  const version = execFileSync('ffmpeg', ['-version'], { encoding: 'utf8', windowsHide: true }).split('\n')[0]
  const fonts = fontSignature()
  const browser = await chromium.launch({
    channel: process.env.CHROME_PATH ? undefined : 'chrome',
    executablePath: process.env.CHROME_PATH,
  })
  const settings = JSON.stringify([
    browser.version(),
    fonts,
    codec,
    version,
    plan.revision,
    process.env.CHROME_PATH ?? 'chrome',
  ])
  const files: string[] = []
  try {
    for (const shot of selected) {
      const source = plan.scripts.get(shot.entry)!
      const key = sceneKey(shot, source, engine, profile, settings)
      const file = join(directory, `${key}.mp4`)
      if (!options.force && reusable(file)) {
        console.log(shot.id, '复用', file)
      }
      else {
        const pending = join(directory, `${randomUUID()}.mp4`)
        try {
          const code = ['window.painters={};', source, engine].join('\n')
          await encode(browser, shot, profile, code, codec, pending)
          verifyMedia(pending, profile, shot.frames)
          const hash = fileHash(pending)
          renameSync(pending, file)
          writeText(`${file}.sha256`, `${hash}\n`)
        }
        finally {
          rmSync(pending, { force: true })
        }
        console.log(shot.id, '重绘', file)
      }
      files.push(file)
    }
    return files
  }
  finally {
    await browser.close()
  }
}
