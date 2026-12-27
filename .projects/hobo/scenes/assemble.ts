import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { constants, copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { formatSrt } from '../../tools/render/captions.ts'
import { decodeMedia, probeMedia, verifyMedia } from '../../tools/render/media.ts'
import { contactSheet } from '../../tools/render/review.ts'
import { encoding } from '../../tools/render/video.ts'
import './timeline.ts'

// 画面可以跨镜，音轨只取一次。按累计时间确定剪切帧，避免逐段取整引起漂移。
const inputs = [
  { first: 1, last: 3, path: 'start/preview.mp4' },
  { first: 4, last: 6, path: 'principles/04-06-keys.mp4' },
  { first: 7, last: 7, path: 'principles/07-sign.mp4' },
  { first: 8, last: 8, path: 'principles/08-alias.mp4' },
  ...Array.from({ length: 13 }, (_, i) => ({
    first: 9 + i,
    last: 9 + i,
    path: `demo/${String(i + 9).padStart(2, '0')}.mp4`,
  })),
  { first: 22, last: 24, path: 'network-timed/22-24-network.mp4' },
  { first: 25, last: 25, path: 'ending/25-travel.mp4' },
  { first: 26, last: 26, path: 'ending/26-repo.mp4' },
]
interface Shot {
  no: string
  start: number
  end: number
  captions: { start: number, end: number, text: string }[]
}
const cwd = resolve(import.meta.dirname, '../previews')
const name = `hobo-full-${new Date().toISOString().replace(/[-:.]/g, '')}-${randomUUID().slice(0, 8)}`
const folder = `../.cache/${name}`
const { shots }: { shots: Shot[] } = JSON.parse(readFileSync(resolve(cwd, 'voice/timeline.json'), 'utf8'))
const selection = shots.slice(inputs[0].first - 1, inputs.at(-1)!.last)
const offset = selection[0].start
const duration = selection.at(-1)!.end - offset
const fps = 30
const frame = (t: number) => Math.round((t - offset) * fps)
const captions = selection.flatMap(s => s.captions)
mkdirSync(resolve(cwd, folder), { recursive: true })
mkdirSync(resolve(cwd, 'local'), { recursive: true })
try {
  writeFileSync(resolve(cwd, folder, `${name}.srt`), formatSrt(captions, offset))

  const filters = inputs.map(({ first, last, path }, i) => {
    assert(first <= last && (!i || first === inputs[i - 1].last + 1), '镜号不连续')
    const frames = frame(shots[last - 1].end) - frame(shots[first - 1].start)
    const video = probeMedia(resolve(cwd, path)).streams.find(s => s.codec_type === 'video')
    assert(video && video.width === 1920 && video.height === 1080 && video.r_frame_rate === '30/1', path)
    assert(Math.abs(Number(video.nb_frames) - frames) <= 1, `${path} 时长已变化，请核对口播`)
    return `[${i}:v]tpad=stop=1:stop_mode=clone,trim=end_frame=${frames},setpts=PTS-STARTPTS,setsar=1[v${i}]`
  })
  const pads = inputs.map((_, i) => `[v${i}]`).join('')
  const style = 'FontName=Microsoft YaHei,FontSize=15,Bold=1,BorderStyle=1,Outline=1.2,Shadow=0,MarginV=23,PrimaryColour=&H00FFFFFF,OutlineColour=&H003B2315'
  filters.push(`${pads}concat=n=${inputs.length}:v=1:a=0,subtitles=${folder}/${name}.srt:force_style='${style}'[picture]`)
  const target = `${folder}/${name}.mp4`
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    ...inputs.flatMap(s => ['-threads', '2', '-i', s.path]),
    '-ss',
    String(offset),
    '-t',
    String(duration),
    '-i',
    'voice/hobo.m4a',
    '-filter_complex_threads',
    '3',
    '-filter_complex',
    filters.join(';'),
    '-map',
    '[picture]',
    '-map',
    `${inputs.length}:a:0`,
    ...encoding(16),
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '160k',
    '-movflags',
    '+faststart',
    target,
  ], { cwd, stdio: 'inherit' })
  const movie = resolve(cwd, target)
  verifyMedia(movie, 'final', frame(selection.at(-1)!.end), true)
  decodeMedia(movie)
  console.log(`${target} · ${duration.toFixed(3)} s · ${captions.length} 条字幕`)

  // 在每镜的动作落点抽帧。连接列表和签名往返各多取一帧，完整覆盖 26 镜。
  const points = [
    4.8,
    16.65,
    21.85,
    29.82,
    47.64,
    63.31,
    80.98,
    93.37,
    96.48,
    121.42,
    131.72,
    153.03,
    164.21,
    180.02,
    193.45,
    208.43,
    232.09,
    241.02,
    249.29,
    259.73,
    277.36,
    285.92,
    303.35,
    314.25,
    333.04,
    344.52,
    365.14,
    372.71,
  ]
  assert(selection.every(shot => points.some(t => t >= shot.start && t < shot.end)), '总览漏镜')
  contactSheet(movie, resolve(cwd, folder, `${name}-review.jpg`), points.map(frame))
  // 只有成片通过检查且总览导出成功后才发布。即使重名也不能覆盖先前的版本。
  for (const suffix of ['.srt', '-review.jpg', '.mp4']) {
    const filename = name + suffix
    copyFileSync(resolve(cwd, folder, filename), resolve(cwd, 'local', filename), constants.COPYFILE_EXCL)
  }
  console.log('新版本', resolve(cwd, 'local', `${name}.mp4`))
}
finally {
  rmSync(resolve(cwd, folder), { recursive: true, force: true })
}
