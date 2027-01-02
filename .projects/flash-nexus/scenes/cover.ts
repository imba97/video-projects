import { Buffer } from 'node:buffer'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const pictures = resolve(import.meta.dirname, '../../../projects/flash-nexus/图片')
const proof = resolve(import.meta.dirname, '../.cache/cover')
mkdirSync(pictures, { recursive: true })
mkdirSync(proof, { recursive: true })

async function cover() {
  const bundle = await build({
    entryPoints: [
      resolve(import.meta.dirname, 'cover-art.ts'),
    ],
    bundle: true,
    format: 'iife',
    globalName: 'art',
    write: false,
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--no-sandbox'],
  })
  const bytes = (url: string) => Buffer.from(url.split(',')[1], 'base64')
  const checks: Buffer[] = []
  try {
    const page = await browser.newPage()
    await page.addScriptTag({ content: bundle.outputFiles[0].text })
    for (const portrait of [false, true]) {
      const name = portrait ? '02-封面-Flash-Nexus-抖音竖版.jpg' : '01-封面-Flash-Nexus.jpg'
      const file = resolve(pictures, name)
      const { layer, image } = await page.evaluate<Awaited<ReturnType<typeof import('./cover-art.ts').draw>>>(`art.draw(${portrait})`)
      const width = portrait ? 1080 : 1920
      const height = portrait ? 1440 : 1080
      const { info } = await sharp(bytes(layer)).trim({ threshold: 16 }).png().toBuffer({ resolveWithObject: true })
      const left = -(info.trimOffsetLeft ?? 0) / 2
      const right = width - left - info.width / 2
      const top = -(info.trimOffsetTop ?? 0) / 2
      const bottom = height - top - info.height / 2
      console.log(name, { left, right, top, bottom })
      if (Math.min(left, right) < (portrait ? 48 : 270) || Math.min(top, bottom) < 48)
        throw new Error('前景超出安全区')
      await sharp(bytes(image)).resize(width, height).jpeg({ quality: 97, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(file)
      checks.push(await sharp(file).resize(portrait ? 234 : 416).png().toBuffer())
      if (!portrait) {
        checks.push(await sharp(file).extract({
          left: 240,
          top: 0,
          width: 1440,
          height,
        }).resize(312).png().toBuffer())
      }
    }
  }
  finally {
    await browser.close()
  }
  await sharp({
    create: {
      width: 1010,
      height: 336,
      channels: 3,
      background: '#242430',
    },
  })
    .composite(checks.map((input, i) => ({
      input,
      left: [12, 440, 764][i],
      top: i === 2
        ? 12
        : 51,
    })))
    .png()
    .toFile(resolve(proof, 'sizes.png'))
}

cover().catch((error: Error) => {
  console.error(error.message)
  process.exitCode = 1
})
