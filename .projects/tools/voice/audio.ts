import type { Buffer } from 'node:buffer'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, renameSync, statSync } from 'node:fs'
import { dirname } from 'node:path'
import { voiceSeconds } from '../render/media.ts'

export function convert(source: string | Buffer, file: string, filters: string[] = []) {
  const args = typeof source === 'string'
    ? ['-i', source]
    : [
        '-f',
        's16le',
        '-ar',
        '24000',
        '-ac',
        '1',
        '-i',
        'pipe:0',
      ]
  mkdirSync(dirname(file), { recursive: true })
  execFileSync('ffmpeg', [
    '-nostdin',
    '-v',
    'error',
    '-xerror',
    '-y',
    ...args,
    '-map',
    '0:a:0',
    '-map_metadata',
    '-1',
    '-vn',
    ...filters,
    '-ar',
    '24000',
    '-ac',
    '1',
    '-c:a',
    'pcm_s16le',
    '-f',
    'wav',
    `${file}.part`,
  ], {
    windowsHide: true,
    input: typeof source === 'string'
      ? undefined
      : source,
  })
  voiceSeconds(`${file}.part`)
  renameSync(`${file}.part`, file)
}

export function measure(path: string) {
  const result = spawnSync('ffmpeg', [
    '-nostdin',
    '-hide_banner',
    '-nostats',
    '-i',
    path,
    '-vn',
    '-af',
    'loudnorm=I=-20:TP=-1.5:LRA=12:print_format=json',
    '-f',
    'null',
    '-',
  ], { encoding: 'utf8', windowsHide: true })
  const json = result.stderr?.match(/\{[^{}]*"input_i"[^{}]*\}/)?.[0]
  if (result.status !== 0 || !json)
    throw new Error(`无法分析 ${path}`)
  const info = JSON.parse(json)
  const lufs = Number(info.input_i)
  const peak = Number(info.input_tp)
  if (!Number.isFinite(lufs) || !Number.isFinite(peak) || lufs < -55)
    throw new Error(`未检测到有效声音 ${path}`)
  return {
    seconds: voiceSeconds(path),
    lufs,
    peak,
  }
}

export function checkReference(path: string) {
  const stats = measure(path)
  if (stats.seconds < 10 || stats.seconds > 20 || statSync(path).size > 10_000_000)
    throw new Error('请先从录音中选取 10～20 秒干净人声')
  return stats
}
