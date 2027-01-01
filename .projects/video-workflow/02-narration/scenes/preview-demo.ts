import { strict as assert } from 'node:assert'
import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { encoding } from '../../../tools/render/video.ts'
import { paint } from './browser.ts'

const base = resolve(import.meta.dirname, '..')
const dir = resolve(base, '../../../projects/video-workflow/02-narration/图片')
const jpg = (file: string) => `data:image/jpeg;base64,${readFileSync(resolve(dir, file)).toString('base64')}`
const cues: [number, string][] = [
  [0, '不同平台对封面的要求不一样。'],
  [2.9, '现在我让 Codex 做封面，'],
  [5.1, '它就直接给我出这两张。'],
]
const duration = 7.5
async function preview() {
  const text = readFileSync(resolve(base, '文稿.md'), 'utf8').replaceAll('\n', '')
  assert(text.includes(cues.map(row => row[1]).join('')), '请核对口播稿和试剪字幕')
  const cache = mkdtempSync(resolve(base, '.cache/demo-'))
  try {
    await paint('sample.ts', async (page) => {
      const data = {
        wide: jpg('01-封面-人声克隆更好了.jpg'),
        tall: jpg('02-封面-人声克隆更好了-抖音竖版.jpg'),
      }
      await page.evaluate(`scene.load(${JSON.stringify(data)})`)
      for (let frame = 0; frame < duration * 30; frame++) {
        const caption = cues.findLast(row => row[0] <= frame / 30)![1]
        const result = await page.evaluate<string>(`scene.sample(${frame},${JSON.stringify(caption)},${duration})`)
        writeFileSync(resolve(cache, `${frame}.jpg`), Buffer.from(result, 'base64'))
      }
    })
    const file = resolve(base, 'previews/封面演示.mp4')
    execFileSync('ffmpeg', [
      '-loglevel',
      'error',
      '-y',
      '-framerate',
      '30',
      '-i',
      resolve(cache, '%d.jpg'),
      ...encoding(),
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      file,
    ])
    console.log(file)
  }
  finally {
    rmSync(cache, { recursive: true, force: true })
  }
}
preview().catch((error: Error) => {
  console.error(error.message)
  process.exitCode = 1
})
