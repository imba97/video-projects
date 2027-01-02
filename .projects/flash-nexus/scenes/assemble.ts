import type { Shot } from './cut.ts'
import { Buffer } from 'node:buffer'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { createReadStream, readdirSync, readFileSync, renameSync } from 'node:fs'
import { join } from 'node:path'

async function main() {
  const root = join(import.meta.dirname, '..')
  const dir = join(root, '.cache/production/frames')
  const voice = join(root, 'previews/voice')
  const { shots, duration }: { shots: Shot[], duration: number } = JSON.parse(readFileSync(join(voice, '时间轴.json'), 'utf8'))
  const files = readdirSync(voice).filter(s => s.startsWith('hd-joined-') && s.endsWith('.wav'))
  if (files.length !== 1)
    throw new Error('Expected a single approved narration')
  const output = join(root, '.cache/production/first-cut.mp4')
  const renderer = spawn('ffmpeg', [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-xerror',
    '-threads',
    '3',
    '-f',
    'mjpeg',
    '-framerate',
    '30',
    '-i',
    'pipe:0',
    '-i',
    join(voice, files[0]),
    '-map',
    '0:v',
    '-map',
    '1:a',
    '-vf',
    'scale=1920:1080:in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    '-color_range',
    'tv',
    '-colorspace',
    'bt709',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-c:v',
    'libopenh264',
    '-b:v',
    '10M',
    '-g',
    '60',
    '-threads',
    '4',
    '-coder',
    'cabac',
    '-profile:v',
    'high',
    '-af',
    'aresample=48000,volume=4.8dB,alimiter=limit=0.78:attack=5:release=65:level=0:latency=1,pan=stereo|c0=c0|c1=c0',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-movflags',
    '+faststart',
    output,
  ], {
    stdio: ['pipe', 'ignore', 'inherit'],
  })
  const complete = once(renderer, 'exit')
  let total = 0
  try {
    for (const s of shots) {
      const stream = createReadStream(join(dir, `${s.n}.mjpg`), { highWaterMark: 1024 * 1024 })
      let count = 0
      let last = 0
      for await (const raw of stream) {
        const buf: Buffer = raw
        if (last === 255 && buf[0] === 216)
          count++
        const magic = Buffer.from([255, 216])
        for (let idx = buf.indexOf(magic); idx >= 0; idx = buf.indexOf(magic, idx + 2))count++
        last = buf.at(-1)!
        if (!renderer.stdin.write(buf))
          await once(renderer.stdin, 'drain')
      }
      total += count
      if (total !== Math.round(s.end * 0.03))
        throw new Error(`Unexpected frame count at ${s.n} / ${total}`)
      console.log(s.n, count, total)
    }
    if (total !== Math.round(duration * 0.03))
      throw new Error('Audio clock mismatch')
    renderer.stdin.end()
    const [code] = await complete
    if (code !== 0)
      throw new Error(`Encoder exit ${code}`)
    // OpenH264 may omit the VUI fields. Tag the BT.709 conversion in both the stream and the MP4.
    const tagged = join(root, '.cache/production/tagged.mp4')
    execFileSync('ffmpeg', [
      '-v',
      'error',
      '-y',
      '-i',
      output,
      '-map',
      '0',
      '-c',
      'copy',
      '-color_range',
      'tv',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-colorspace',
      'bt709',
      '-bsf:v',
      'h264_metadata=video_full_range_flag=0:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
      '-movflags',
      '+write_colr+faststart',
      tagged,
    ])
    renameSync(tagged, join(root, 'previews/Flash-Nexus-V1.mp4'))
  }
  finally { renderer.kill() }
}

void main()
