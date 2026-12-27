// 显式运行，依赖本机 Chrome、FFmpeg 和 FFprobe。所有输入和成片都在临时项目。
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import process from 'node:process'
import { it } from 'node:test'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { writeText } from '../files.ts'
import { assemble } from '../render/studio/assemble.ts'
import { loadPlan } from '../render/studio/plan.ts'
import { preview } from '../render/studio/preview.ts'
import { render } from '../render/studio/render.ts'
import { fixture } from './fixture.ts'

it('临时项目单镜加载、预览跳转、并发出片与串行复用', async (t) => {
  const { workspace, entry, root } = fixture(t)
  const path = (p: string) => workspace.record(entry, p)
  writeText(join(root, 'package.json'), '{"type":"module"}')
  writeText(path('previews/voice/test.srt'), '1\n00:00:00,000 --> 00:00:00,900\n样例')
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-f',
    'lavfi',
    '-i',
    'anullsrc=r=48000',
    '-t',
    '1',
    path('previews/voice/test.wav'),
  ])
  const image = join(workspace.projects, entry.path, 'logo.png')
  await sharp({
    create: {
      width: 16,
      height: 16,
      channels: 3,
      background: 'white',
    },
  }).png().toFile(image)
  const scenes = ['a', 'b'].map((id, i) => ({
    id,
    start: i / 2,
    entry: `${id}.ts`,
    assets: { logo: 'logo.png' },
  }))
  writeText(path('scenes/studio.ts'), `export default ${JSON.stringify({ voice: 'test.wav', subtitles: 'test.srt', scenes })}`)
  const draw = (color: string) => `export default (ctx,state)=>{ctx.fillStyle='${color}';ctx.fillRect(0,0,1920,1080);ctx.drawImage(state.images.logo,0,0)}`
  writeText(path('scenes/a.ts'), draw('red'))
  const single = await loadPlan(workspace, entry, 'final', 'a')
  assert.equal(single.scripts.size, 1)
  writeText(path('scenes/b.ts'), draw('blue'))
  const plan = await loadPlan(workspace, entry, 'final')
  assert.equal(Object.keys(plan.images).length, 1)
  await preview(plan)
  const browser = await chromium.launch({
    channel: process.env.CHROME_PATH ? undefined : 'chrome',
    executablePath: process.env.CHROME_PATH,
  })
  try {
    const page = await browser.newPage()
    page.setDefaultTimeout(8000)
    page.on('pageerror', error => console.error(error.message))
    await page.goto(pathToFileURL(join(plan.directory, 'preview.html')).href)
    const see = (channel: number) => page.waitForFunction(n => document.querySelector('canvas')?.getContext('2d')?.getImageData(100, 100, 1, 1).data[n] === 255, channel)
    await see(0)
    await page.getByRole('button', { name: 'b', exact: true }).click()
    await see(2)
  }
  finally {
    await browser.close()
  }
  const files = await render(plan, { jobs: '2' })
  assert.deepEqual(await render(single, { jobs: '1', shot: 'a' }), files.slice(0, 1))
  const movie = assemble(plan, files, path('previews/local'))
  const sheet = await sharp(movie.replace(/\.mp4$/, '-review.jpg')).metadata()
  assert.equal(sheet.width, 920)
})
