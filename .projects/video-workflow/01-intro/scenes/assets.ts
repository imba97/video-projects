import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const base = 'projects/video-workflow/01-intro/镜头'
mkdirSync(base, { recursive: true })
const to = (name: string) => join(base, `${name}.jpg`)
const folder = 'projects/flash-debug/录屏'
const fd = (i: number) => `.projects/flash-debug/.cache/scenes/FD-140-${String(i).padStart(2, '0')}.mp4`
function take(name: string, input: string, start: number, filter = 'null', count = 1) {
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-ss',
    String(start),
    '-i',
    input,
    '-vf',
    filter,
    '-frames:v',
    String(count),
    '-start_number',
    '0',
    '-q:v',
    '2',
    '-y',
    to(name),
  ], { windowsHide: true })
}
for (const [i, letter] of [...'ABCD'].entries()) {
  const raw = join(folder, readdirSync(folder).find(n => n.startsWith(`${letter}-`))!)
  take(letter, raw, [11, 19, 13, 9][i], 'scale=900:-2')
  if (letter === 'B') {
    take('log', raw, 0)
    take('error', raw, 6.7)
    take('json', raw, 31)
    take('row', raw, 29)
    take('web%d', raw, 1.18, 'fps=6,crop=760:910:0:80', 23)
    take('search%d', raw, 13.44, 'fps=5,crop=1160:394:364:0', 19)
    take('resp%d', raw, 27.72, 'fps=6,scale=1320:-2', 20)
  }
}
for (const [n, id, t] of [
  ['code', 18, 0.45],
  ['msg', 18, 3.1],
  ['nil', 18, 7],
  ['bug', 18, 11],
  ['app', 6, 3],
  ['trace', 17, 4],
  ['success', 3, 2.1],
  ['after', 19, 4],
] as const)take(n, fd(id), t)
take('git', '.projects/hobo/previews/demo/17.mp4', 3.5)
take('sign', '.projects/hobo/previews/motion/03-sign.mp4', 5.3)
copyFileSync('.projects/flash-debug/previews/Flash-Debug-分镜总览.jpg', to('grid'))
copyFileSync('projects/flash-debug/图片/06-封面-Flash-Debug.jpg', to('flash'))
copyFileSync('projects/hobo/图片/02-封面-Hobo.jpg', to('hobo'))
