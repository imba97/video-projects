import { strict as assert } from 'node:assert'
import { Buffer } from 'node:buffer'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import sharp from 'sharp'

async function draw() {
  const { outputFiles } = await build({
    entryPoints: [
      resolve(import.meta.dirname, 'jacket.ts'),
    ],
    platform: 'browser',
    bundle: true,
    write: false,
    format: 'iife',
    define: { 'import.meta.env': '{}' },
  })
  const browser = await chromium.launch({
    channel: process.env.CHROME_PATH ? undefined : 'chrome',
    executablePath: process.env.CHROME_PATH,
  })
  try {
    const page = await browser.newPage()
    await page.addScriptTag({ content: outputFiles[0].text })
    const data = await page.evaluate(() => Array.from(document.querySelectorAll('canvas'), canvas => canvas.toDataURL()))
    assert.equal(data.length, 2)
    return data.map(src => Buffer.from(src.split(',')[1], 'base64'))
  }
  finally {
    await browser.close()
  }
}

async function main() {
  const [cover, foreground] = await draw()
  const { info } = await sharp(foreground).trim({ threshold: 1 }).png().toBuffer({ resolveWithObject: true })
  const left = -(info.trimOffsetLeft ?? 0)
  const right = 1920 - left - info.width
  console.log({ left, right })
  assert(Math.min(left, right) >= 270, '前景未通过中央 4:3 裁切检查')
  const cache = resolve(import.meta.dirname, '../.cache/cover')
  await mkdir(cache, { recursive: true })
  const jpg = await sharp(cover).jpeg({ quality: 97, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer()
  const { width, height } = await sharp(jpg).metadata()
  assert(width === 1920 && height === 1080)
  const full = await sharp(jpg).resize(416, 234).png().toBuffer()
  const crop = await sharp(jpg).extract({
    left: 240,
    top: 0,
    width: 1440,
    height: 1080,
  }).resize(312, 234).png().toBuffer()
  await sharp({
    create: {
      width: 750,
      height: 234,
      channels: 3,
      background: '#303540',
    },
  })
    .composite([
      { input: full, left: 0, top: 0 },
      { input: crop, left: 438, top: 0 },
    ])
    .png()
    .toFile(resolve(cache, 'check.png'))
  const folder = process.argv.includes('--proof')
    ? cache
    : resolve(import.meta.dirname, '../../../projects/hobo/图片')
  await mkdir(folder, { recursive: true })
  const file = resolve(folder, '02-封面-Hobo.jpg')

  await writeFile(file, jpg)
  console.log(file)
}
void main()
