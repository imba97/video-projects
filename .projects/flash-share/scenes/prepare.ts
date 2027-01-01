// 从无声录屏提取两个操作区，保留原始比例。素材随本地 ZIP 归档。
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const base = resolve(import.meta.dirname, '../../../projects/flash-share')
const out = resolve(base, '镜头')
mkdirSync(out, { recursive: true })
function strip(id: string, start: number, crop: string, name: string) {
  const dir = resolve(base, '录屏')
  const file = readdirSync(dir).find(f => f.startsWith(`${id}-`) && f.endsWith('.mp4'))!
  execFileSync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-ss',
    String(start),
    '-i',
    resolve(dir, file),
    '-vf',
    `fps=8,crop=${crop},tile=6x6`,
    '-frames:v',
    '1',
    resolve(out, `${name}.png`),
  ])
}
strip('05', 3.2, '500:360:470:220', 'upload')
strip('04', 7.4, '790:286:0:0', 'search')
