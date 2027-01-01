import { strict as assert } from 'node:assert'
import { Buffer } from 'node:buffer'
import { resolve } from 'node:path'
import process from 'node:process'
import sharp from 'sharp'
import { renderCover } from '../../01-intro/scenes/render-cover.ts'
import { paint } from './browser.ts'

async function cover() {
  const base = import.meta.dirname
  const cache = resolve(base, '../.cache/cover')
  const dir = process.argv.includes('--proof')
    ? cache
    : resolve(base, '../../../../projects/video-workflow/02-narration/图片')
  await renderCover(base, '01-封面-人声克隆更好了.jpg')
  await paint('portrait.ts', async (page) => {
    const src = await page.evaluate<string>('scene.portrait()')
    const file = resolve(dir, '02-封面-人声克隆更好了-抖音竖版.jpg')
    const { width, height } = await sharp(Buffer.from(src.split(',')[1], 'base64')).jpeg({
      quality: 97,
      mozjpeg: true,
      chromaSubsampling: '4:4:4',
    }).toFile(file)
    assert(width === 1080 && height === 1440 && width * 4 === height * 3)
    const thumb = await sharp(file).resize(234, 312).png().toBuffer()
    await sharp(resolve(cache, 'check.png'))
      .extend({
        top: 39,
        bottom: 39,
        left: 0,
        right: 254,
        background: '#111f3f',
      })
      .composite([
        { input: thumb, left: 768, top: 0 },
      ])
      .png()
      .toFile(resolve(cache, 'three.png'))
    console.log(file)
  })
}
cover().catch((error: Error) => {
  console.error(error.message)
  process.exitCode = 1
})
