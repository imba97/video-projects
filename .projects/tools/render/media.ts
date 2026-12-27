import type { Profile } from './studio/timeline.ts'
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { profiles } from './studio/profiles.ts'

interface Stream {
  codec_type: string
  codec_name: string
  width: number
  height: number
  avg_frame_rate: string
  r_frame_rate: string
  duration?: string
  nb_frames?: string
}

export function probeMedia(path: string) {
  const output = execFileSync('ffprobe', [
    '-v',
    'error',
    '-of',
    'json',
    '-show_entries',
    'stream=codec_type,codec_name,width,height,nb_frames,avg_frame_rate,r_frame_rate,duration:format=duration',
    path,
  ], { encoding: 'utf8', windowsHide: true })
  return JSON.parse(output) as { streams: Stream[], format: { duration?: string } }
}
export function voiceSeconds(path: string) {
  const { streams, format } = probeMedia(path)
  const audio = streams.find(s => s.codec_type === 'audio')
  const seconds = Number(audio?.duration ?? format.duration)
  assert(audio && Number.isFinite(seconds) && seconds > 0, '配音没有有效的音轨时长')
  return seconds
}
export function decodeMedia(path: string) {
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-xerror',
    '-i',
    path,
    '-f',
    'null',
    '-',
  ], { stdio: 'inherit', windowsHide: true })
}

export function verifyMedia(path: string, profile: Profile, frames: number, withAudio = false) {
  const { streams } = probeMedia(path)
  const { width, height, fps } = profiles[profile]
  const video = streams.find(s => s.codec_type === 'video')
  assert(video && video.width === width && video.height === height && video.codec_name === 'h264', '视频尺寸或编码错误')
  const [n, d] = video.avg_frame_rate.split('/').map(Number)
  assert(Number(video.nb_frames) === frames && Math.abs(n / d - fps) < 0.005 && Math.abs(Number(video.duration) - frames / fps) < 1 / fps, '画面时长或帧数不符')
  const audio = streams.find(s => s.codec_type === 'audio')
  if (withAudio)
    assert(audio && Math.abs(Number(audio.duration) - frames / fps) <= 1 / fps, '音画长度偏差超过一帧')
  else
    assert(!audio, '分镜中不能夹带音频')
}
