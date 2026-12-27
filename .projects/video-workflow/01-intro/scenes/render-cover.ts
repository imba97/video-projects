import { strict as assert } from 'node:assert'
import { Buffer } from 'node:buffer'
import { mkdir, writeFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import process from 'node:process'
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import sharp from 'sharp'

async function draw(scenes: string) {
  const { outputFiles } = await build({
    entryPoints: [
      resolve(scenes, 'jacket.ts'),
    ],
    platform: 'browser',
    bundle: true,
    write: false,
    format: 'iife',
  })
  const browser = await chromium.launch({
    channel: process.env.CHROME_PATH ? undefined : 'chrome',
    executablePath: process.env.CHROME_PATH,
  })
  try {
    const page = await browser.newPage()
    const errors: Error[] = []
    page.on('pageerror', error => errors.push(error))
    await page.addScriptTag({ content: outputFiles[0].text })
    const layers = await page.evaluate(() => Array.from(document.querySelectorAll('canvas'), canvas => canvas.toDataURL()))
    if (errors.length)
      throw errors[0]
    assert.equal(layers.length, 2)
    return layers.map(src => Buffer.from(src.split(',')[1], 'base64'))
  }
  finally {
    await browser.close()
  }
}

export async function renderCover(scenes: string, fileName: string) {
  assert(basename(fileName) === fileName && fileName.endsWith('.jpg'))
  const episode = resolve(scenes, '..')
  const [base, art] = await draw(scenes)
  const { info } = await sharp(art).trim({ threshold: 1 }).png().toBuffer({ resolveWithObject: true })
  const left = -(info.trimOffsetLeft ?? 0)
  const right = 1920 - left - info.width
  const top = -(info.trimOffsetTop ?? 0)
  const bottom = 1080 - top - info.height
  console.log('4:3 裁切后关键图层留白', {
    left: left - 240,
    right: right - 240,
    top,
    bottom,
  })
  assert(Math.min(left, right) >= 296 && Math.min(top, bottom) >= 50, '请检查封面字体与安全区')

  const jpg = await sharp(base).composite([
    { input: art },
  ]).jpeg({
    quality: 97,
    mozjpeg: true,
    chromaSubsampling: '4:4:4',
  }).toBuffer()
  const { width, height } = await sharp(jpg).metadata()
  assert(width === 1920 && height === 1080 && width * 9 === height * 16)
  const wide = await sharp(jpg).resize(416, 234).toBuffer()
  const home = await sharp(jpg).extract({
    left: 240,
    top: 0,
    width: 1440,
    height,
  }).resize(312, 234).toBuffer()
  const cache = resolve(episode, '.cache/cover')
  await mkdir(cache, { recursive: true })
  await sharp({
    create: {
      width: 748,
      height: 234,
      channels: 3,
      background: '#111f3f',
    },
  })
    .composite([
      { input: wide, left: 0, top: 0 },
      { input: home, left: 436, top: 0 },
    ])
    .png()
    .toFile(resolve(cache, 'check.png'))
  const dir = process.argv.includes('--proof')
    ? cache
    : resolve(episode, '../../../projects/video-workflow', basename(episode), '图片')
  await mkdir(dir, { recursive: true })
  const file = resolve(dir, fileName)
  await writeFile(file, jpg)
  console.log(file)
}
