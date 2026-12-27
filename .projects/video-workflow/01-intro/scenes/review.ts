import type { OverlayOptions } from 'sharp'
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import sharp from 'sharp'

const picks = [
  1.6,
  11,
  13.5,
  5.6,
  19.3,
  7,
  22.9,
  4.6,
  5.2,
  10.3,
  4.45,
  21.45,
  18.2,
  9.48,
  8.5,
  6.96,
  13.73,
  12.55,
  6.55,
  6.7,
  18,
  4.83,
  3.8,
  5.65,
  11.1,
  9.6,
]
const names = [
  '两条视频',
  '视频工作流迭代',
  'Git 提交记录',
  '博客变成视频',
  '稿子和画面',
  '花生配音',
  '交给 Codex 录屏',
  '录制脚本',
  '定位请求',
  '跟随口播标注',
  '替换分镜',
  '记住要求',
  '项目索引',
  'Hobo 验签',
  'Motion Canvas',
  '本地合成',
  '复用组件',
  '改动钥匙',
  '逐帧预览',
  '按镜头重绘',
  'CosyVoice',
  '逐字点亮',
  'Cinetic Studio',
  '拉回播放器',
  '审稿和审片',
  '项目地址',
]
const root = join(import.meta.dirname, '../previews')
const data: { at: number, id: string }[] = JSON.parse(readFileSync(join(root, 'voice/timeline.json'), 'utf8'))
assert(/^[\w-]+\.mp4$/.test(process.argv[2]))
const source = join(root, 'local', process.argv[2])
const font = 'Microsoft YaHei'
function text(x: number, y: number, str: string, size: number, color = '#eef3ff') {
  return `<text font-family="${font}" x="${x}" y="${y}" fill="${color}" font-weight="bold" font-size="${size}">${str}</text>`
}
async function main() {
  const frames: OverlayOptions[] = []
  const svg = [
    text(42, 79, '做一个视频工作流', 50),
    text(1522, 76, '视频工作流迭代   /   01', 31, '#a9ccff'),
  ]
  for (const [i, item] of data.entries()) {
    const time = item.at + picks[i]
    const input = execFileSync('ffmpeg', [
      '-v',
      'error',
      '-ss',
      time.toFixed(4),
      '-i',
      source,
      '-frames:v',
      '1',
      '-vf',
      'scale=448:252:flags=lanczos',
      '-f',
      'image2pipe',
      '-vcodec',
      'png',
      '-',
    ], { windowsHide: true })
    const left = 39 + i % 4 * 465
    const top = 130 + Math.floor(i / 4) * 330
    const timestamp = new Date(Math.floor(item.at) * 1000).toISOString().slice(14, 19)
    frames.push({ input, left, top })
    svg.push(text(left, top + 293, item.id, 24, '#84eacb'), text(left + 53, top + 293, names[i], 24), text(left + 365, top + 293, timestamp, 23, '#b4c4db'))
  }
  svg.push(text(1100, 2243, 'github.com/imba97/video-projects', 37), text(1100, 2317, '26 镜     /     06:22     /     1080p     /     30 fps', 28, '#a9ccff'))
  frames.push({
    input: Buffer.from(`<svg width="1920" height="2460" xmlns="http://www.w3.org/2000/svg">${svg.join('')}</svg>`),
  })
  await sharp({
    create: {
      width: 1920,
      height: 2460,
      channels: 3,
      background: '#101c34',
    },
  }).composite(frames).jpeg({ quality: 94, chromaSubsampling: '4:4:4' }).toFile(source.replace(/\.mp4$/, '-index.jpg'))
}
main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
