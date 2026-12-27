import type { Plan } from './plan.ts'
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdirSync, renameSync, rmSync } from 'node:fs'
import { basename, join } from 'node:path'
import { writeText } from '../../files.ts'
import { decodeMedia, verifyMedia } from '../media.ts'
import { contactSheet, reviewFrames } from '../review.ts'

export function assemble(plan: Plan, files: string[], destination: string) {
  const { scenes, profile, directory, voice } = plan
  assert(files.length === scenes.length && files.length > 0, '合成必须包含全部分镜')
  const frames = scenes.reduce((sum, shot) => sum + shot.frames, 0)
  const points = reviewFrames(scenes, plan.review)
  const list = join(directory, `${randomUUID()}.txt`)
  const target = join(destination, `${profile}-${new Date().toISOString().replace(/[-:.]/g, '')}-${randomUUID().slice(0, 8)}.mp4`)
  const pending = join(directory, `${randomUUID()}.mp4`)
  const sheet = pending.replace(/\.mp4$/, '-review.jpg')
  mkdirSync(destination, { recursive: true })
  try {
    const sequence = files.map((file, i) => {
      const name = basename(file)
      assert(/^[a-f0-9]{64}\.mp4$/.test(name) && file === join(directory, name), '合成文件路径无效')
      return `file ${name}\nduration ${(scenes[i].frames / scenes[i].fps).toFixed(9)}`
    })
    writeText(list, `${sequence.join('\n')}\n`)
    execFileSync('ffmpeg', [
      '-v',
      'error',
      '-xerror',
      '-f',
      'concat',
      '-safe',
      '1',
      '-i',
      list,
      '-i',
      voice,
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-movflags',
      '+faststart',
      pending,
    ], { stdio: 'inherit', windowsHide: true })
    verifyMedia(pending, profile, frames, true)
    decodeMedia(pending)
    contactSheet(pending, sheet, points)
    renameSync(sheet, target.replace(/\.mp4$/, '-review.jpg'))
    renameSync(pending, target)
    console.log('本地合成已通过完整解码检查', target)
    return target
  }
  finally {
    rmSync(sheet, { force: true })
    rmSync(list, { force: true })
    rmSync(pending, { force: true })
  }
}
