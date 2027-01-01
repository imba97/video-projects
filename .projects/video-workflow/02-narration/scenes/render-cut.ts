import { strict as assert } from 'node:assert'
import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { encoding } from '../../../tools/render/video.ts'
import { paint } from './browser.ts'
import { actions, root, timeline, wave, waveform } from './voice-clock.ts'

const cache = resolve(root, '.cache/cut-v1')
const media = resolve(root, '../../../projects/video-workflow/02-narration/图片')
const fps = 30
const stamp = (ms: number) => Math.round(ms * fps / 1000)
const shots = timeline.shots.map(({ startMs, endMs }, i) => ({
  id: i + 1,
  start: stamp(startMs),
  end: stamp(endMs),
}))
const pathFor = (n: number) => resolve(cache, `s${n}.mp4`)
function data() {
  const imgs: Record<string, string> = {}
  for (const file of readdirSync(media)) {
    const key = [
      '',
      'wide',
      'tall',
      'first',
      'second',
      'playing',
      'share',
    ][Number(file.slice(0, 2))]
    if (key) {
      imgs[key] = `data:image/${file.endsWith('.png')
        ? 'png'
        : 'jpeg'};base64,${readFileSync(resolve(media, file)).toString('base64')}`
    }
  }
  const pcm = execFileSync('ffmpeg', [
    '-v',
    'error',
    '-i',
    wave,
    '-ar',
    '16000',
    '-f',
    'f32le',
    '-',
  ], { maxBuffer: 24e6 })
  const pcmSamples = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4)
  // Keep two short test recordings on the same 5 ms grid, after the voice-over.
  const clips = resolve(media, '../音频')
  const extra = [5, 6].map((id) => {
    const name = readdirSync(clips).find(f => f.startsWith(`0${id}-`))!
    const bytes = execFileSync('ffmpeg', [
      '-v',
      'error',
      '-i',
      resolve(clips, name),
      '-ar',
      '16000',
      '-f',
      'f32le',
      '-',
    ])
    return new Float32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4)
  })
  const peaks: number[] = []
  const clipStarts: number[] = []
  for (const samples of [pcmSamples, ...extra]) {
    clipStarts.push(peaks.length * 5)
    for (let n = 0; n < samples.length; n += 80) {
      const part = samples.subarray(n, n + 80)
      peaks.push(Math.sqrt(part.reduce((sum, x) => sum + x * x, 0) / part.length))
    }
  }
  return {
    imgs,
    clipStarts: clipStarts.slice(1),
    actions,
    peaks: waveform(),
    timeline,
    levels: peaks,
  }
}
async function render(list: typeof shots, proof: boolean) {
  const sources = JSON.stringify(data())
  async function worker() {
    await paint('cut.ts', async (page) => {
      await page.evaluate(`scene.init(${sources})`)
      while (list.length) {
        const shot = list.shift()!
        const { id, start, end } = shot
        const dir = resolve(cache, String(id))
        mkdirSync(dir, { recursive: true })
        const indexes = proof
          ? [0.24, 0.79].map(x => Math.floor((end - start) * x))
          : Array.from({ length: end - start }, (_, i) => i)
        for (const i of indexes) {
          const jpeg = await page.evaluate<string>(`scene.frame(${id},${start + i},${proof})`)
          writeFileSync(resolve(dir, `${i}.jpg`), Buffer.from(jpeg, 'base64'))
        }
        if (!proof) {
          execFileSync('ffmpeg', [
            '-v',
            'error',
            '-y',
            '-framerate',
            '30',
            '-i',
            resolve(dir, '%d.jpg'),
            ...encoding(),
            '-threads',
            '3',
            '-pix_fmt',
            'yuv420p',
            pathFor(id),
          ])
          rmSync(dir, { recursive: true, force: true })
        }
        console.log(id)
      }
    })
  }
  await Promise.all(Array.from({
    length: Math.min(3, list.length),
  }, worker))
}
function assemble() {
  const manifest = resolve(cache, 'list.txt')
  writeFileSync(manifest, shots.map(({ id, start, end }) => `file 's${id}.mp4'\nduration ${((end - start) / fps).toFixed(6)}`).join('\n'))
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-f',
    'concat',
    '-i',
    manifest,
    '-i',
    wave,
    '-map',
    '0:v',
    '-map',
    '1:a',
    '-c:v',
    'copy',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-movflags',
    '+faststart',
    resolve(root, 'previews/第二期初剪-V1.mp4'),
  ])
}
async function main() {
  mkdirSync(cache, { recursive: true })
  const [mode, ...ids] = process.argv.slice(2)
  assert(shots.length === 40 && timeline.cues.length === 121)
  if (mode !== 'assemble')
    await render(shots.filter(x => !ids.length || ids.includes(String(x.id))), mode === 'proof')
  if (!mode || mode === 'assemble')
    assemble()
}
main().catch((e: Error) => {
  console.error(e.message.slice(0, 900))
  process.exitCode = 1
})
