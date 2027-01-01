import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { encoding } from '../../../tools/render/video.ts'
import { paint } from './browser.ts'
import { actions, duration, root, timeline, wave, waveform } from './voice-clock.ts'

async function preview() {
  mkdirSync(resolve(root, '.cache'), { recursive: true })
  const dir = mkdtempSync(resolve(root, '.cache/opening-'))
  const fps = 30
  const file = resolve(root, 'previews/开场双音轨.mp4')
  try {
    const audio = {
      peaks: waveform(),
      actions,
    }
    await paint('sample.ts', async (page) => {
      for (let frame = 0; frame < Math.round(duration * fps); frame++) {
        const ms = (frame + 0.5) * 1000 / fps
        const caption = timeline.cues.find(c => c.startMs <= ms && ms < c.endMs)?.text ?? ''
        const args = JSON.stringify([frame, caption, duration, audio])
        const result = await page.evaluate<string>(`scene.sample(...${args})`)
        writeFileSync(resolve(dir, `${frame}.jpg`), Buffer.from(result, 'base64'))
      }
    })
    execFileSync('ffmpeg', [
      '-v',
      'error',
      '-y',
      '-framerate',
      String(fps),
      '-i',
      resolve(dir, '%d.jpg'),
      '-i',
      wave,
      '-t',
      String(duration),
      ...encoding(),
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-movflags',
      '+faststart',
      file,
    ])
    console.log(file)
  }
  finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
preview().catch((error: Error) => {
  console.error(error.message)
  process.exitCode = 1
})
