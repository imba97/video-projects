import { Buffer } from 'node:buffer'
import { execFileSync, spawnSync } from 'node:child_process'
import { join } from 'node:path'
import sharp from 'sharp'

export type Layer = [start: number, svg: string, end?: number]

export function frameCount(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0)
    throw new Error('分镜时长必须大于零')
  // 编辑上传至少 3 秒，给截取与时间舍入留出末帧。
  return Math.ceil(Math.max(3.3, seconds + 0.32) * 30)
}

let encoder: string | undefined

export function encoding(quality = 16) {
  if (!encoder) {
    const candidates = ['h264_nvenc', 'libx264', 'libopenh264']
    encoder = candidates.find((codec) => {
      const probe = spawnSync('ffmpeg', [
        '-v',
        'error',
        '-f',
        'lavfi',
        '-i',
        'color=s=1920x1080:d=0.1',
        '-frames:v',
        '1',
        '-c:v',
        codec,
        '-f',
        'null',
        '-',
      ], { windowsHide: true })
      return probe.status === 0
    })
    if (!encoder)
      throw new Error('FFmpeg 缺少可用的 H.264 编码器，请用工具初始化技能核对环境')
  }
  if (encoder === 'libx264') {
    return [
      '-c:v',
      encoder,
      '-preset',
      'veryfast',
      '-crf',
      String(quality),
    ]
  }
  if (encoder === 'libopenh264')
    return ['-c:v', encoder, '-b:v', '12M']
  return [
    '-c:v',
    encoder,
    '-preset',
    'p4',
    '-rc',
    'constqp',
    '-qp',
    String(quality),
  ]
}

interface Scene {
  dir: string
  output: string
  background: string
  layers: Layer[]
  seconds: number
  footage?: { file: string, x: number, y: number }
  riseTime?: number
}

function frame(svg: string) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1920" height="1080">${svg}</svg>`)
}

// 按播放时间排布图层，底图和录屏始终在标注下方，字幕和配音由花生保留。
export async function renderLandscape(scene: Scene) {
  const { dir, output, background, layers, seconds, footage, riseTime = 0.32 } = scene
  const frames = frameCount(seconds)
  const svg = [
    background,
    ...layers.map(layer => layer[1]),
  ]
  const args = [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
  ]
  const filters: string[] = []
  for (const [index, art] of svg.entries()) {
    const png = `layer-${index}.png`
    await sharp(frame(art)).png({ compressionLevel: 2 }).toFile(join(dir, png))
    args.push('-framerate', '30', '-i', png)
  }
  filters.push('[0:v]loop=loop=-1:size=1:start=0,setpts=N/(30*TB),fps=30,format=yuv420p[v0]')
  let last = 'v0'
  if (footage) {
    args.push('-i', footage.file)
    filters.push(`[${svg.length}:v]setpts=PTS-STARTPTS[demo]`)
    filters.push(`[v0][demo]overlay=x=${footage.x}:y=${footage.y}:repeatlast=1[back]`)
    last = 'back'
  }
  for (const [k, [start, , end]] of layers.entries()) {
    if (start < 0 || start >= seconds || (end !== undefined && end <= start))
      throw new Error(`第 ${k + 1} 层的时间超出分镜，请复核字幕`)
    const n = k + 1
    const until = end ?? frames / 30
    const offset = start === 0
      ? '0'
      : `28*pow(max(0,1-(t-${start})/${riseTime}),3)`
    filters.push(`[${n}:v]format=yuva420p[img${n}]`)
    filters.push(`[${last}][img${n}]overlay=x=0:y='${offset}':enable='gte(t,${start})*lt(t,${until})'[v${n}]`)
    last = `v${n}`
  }
  args.push('-filter_complex_threads', '3', '-filter_complex', filters.join(';'), '-map', `[${last}]`, '-an', '-threads', '5', '-frames:v', String(frames), '-r', '30', ...encoding(), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', output)
  execFileSync('ffmpeg', args, { cwd: dir, windowsHide: true })
}
