import { Buffer } from 'node:buffer'
import { join } from 'node:path'
import process from 'node:process'
import sharp from 'sharp'
import { bg, mid, pic, root, violet, white } from './art.ts'

const title = '一个随时启动的日志收集工具'
const width = 1920
const height = 1080
const safeWidth = height * 4 / 3

function svg(content: string) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}">${content}</svg>`)
}

async function cover() {
  const foreground = svg(
    pic('logo', 754, 116, 412)
    + mid(676, 'Flash Debug', 180, white)
    + mid(865, title, 94, violet),
  )

  // 平台裁切时左右各减 240 px。用实际绘制的文字宽度检查换机后的字体差异。
  const bounds = await sharp(foreground).trim({ threshold: 1 }).png().toBuffer({ resolveWithObject: true })
  const left = -(bounds.info.trimOffsetLeft ?? 0)
  const margin = (width - safeWidth) / 2 + 80
  if (left < margin || left + bounds.info.width > width - margin)
    throw new Error('标题超出 4:3 安全区，请检查字体和字号')

  const file = join(root, '图片/06-封面-Flash-Debug.jpg')
  await sharp(svg(bg(2.45, '#38364e')))
    .composite([
      { input: foreground },
    ])
    .jpeg({ quality: 97, chromaSubsampling: '4:4:4', mozjpeg: true })
    .toFile(file)
  console.log(file, { left, right: width - left - bounds.info.width })
}

cover().catch((error: Error) => {
  console.error(error.message)
  process.exitCode = 1
})
