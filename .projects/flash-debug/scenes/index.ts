import { execFileSync } from 'node:child_process'
import process from 'node:process'
import { output } from './art.ts'
import { brand } from './brand.ts'
import { demo } from './demos.ts'
import { end } from './end.ts'
import { story } from './story.ts'
import { timing } from './timing.ts'

function renderer(i: number) {
  if ([1, 6, 7, 9, 26, 30].includes(i))
    return brand
  if ([2, 3, 4, 5, 8, 10, 27, 29].includes(i))
    return story
  if ([20, 23, 24, 25, 28].includes(i))
    return end
  return demo
}

async function main() {
  const args = process.argv.slice(2)
  if (!args.length || args.includes('--help')) {
    console.log('用 pnpm videos render flash-debug 7 18 重绘指定镜头，或用 --all 重绘全部。只写入本地 .cache/render。')
  }
  else {
    const indexes = args.length === 1 && args[0] === '--all'
      ? Array.from({ length: 30 }, (_, k) => k + 1)
      : [
          ...new Set(args.map(Number)),
        ]
    for (const i of indexes) timing(i)
    for (const i of indexes) {
      await renderer(i)(i)
      const file = output(i)
      const probe = execFileSync('ffprobe', [
        '-v',
        'error',
        '-show_entries',
        'stream=width,height,duration,codec_name',
        '-of',
        'json',
        file,
      ], { encoding: 'utf8' })
      const { streams } = JSON.parse(probe)
      const [video] = streams
      if (streams.length !== 1 || video.codec_name !== 'h264' || video.width !== 1920 || video.height !== 1080
        || !(Number(video.duration) >= Math.max(3, timing(i).seconds))) {
        throw new Error(`请核对镜 ${i} 的编码、画幅或时长`)
      }
      console.log(file)
    }
  }
}

main().catch((error: Error) => {
  console.error(error.message)
  process.exitCode = 1
})
