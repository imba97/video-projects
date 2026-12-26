import type { Browser } from 'playwright-core'
import type { Profile, Segment } from './timeline.ts'
import { strict as assert } from 'node:assert'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { profiles } from './timeline.ts'

// Playwright 截获浏览器发出的二进制帧，本地直接写入 FFmpeg，不启动网络服务。
export async function encode(browser: Browser, shot: Segment, profile: Profile, script: string, codec: string[], output: string) {
  const page = await browser.newPage()
  try {
    const origin = 'http://localhost'
    await page.route('**/*', route => route.request().url() === `${origin}/`
      ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body></body></html>' })
      : route.abort())
    await page.goto(`${origin}/`)
    await page.addScriptTag({ content: script })
    const pipe = spawn('ffmpeg', [
      '-v',
      'error',
      '-xerror',
      '-framerate',
      String(profiles[profile].fps),
      '-f',
      'image2pipe',
      '-vcodec',
      profile === 'final'
        ? 'png'
        : 'mjpeg',
      '-i',
      'pipe:0',
      '-an',
      ...codec,
      '-pix_fmt',
      'yuv420p',
      '-video_track_timescale',
      '90000',
      output,
    ], {
      stdio: ['pipe', 'ignore', 'inherit'],
      windowsHide: true,
    })
    let failure: unknown
    let count = 0
    const closed = once(pipe, 'close').catch((error) => {
      failure = error
      return [-1]
    })
    pipe.stdin.on('error', (error) => {
      failure = error
    })
    try {
      await page.route(`${origin}/frame/*`, async (route) => {
        try {
          const req = route.request()
          const bytes = req.postDataBuffer()
          assert(!failure && bytes && req.method() === 'POST' && req.url() === `${origin}/frame/${count}`, '编码帧无效')
          await new Promise<void>((resolve, reject) => {
            pipe.stdin.write(bytes, error => error
              ? reject(error)
              : resolve())
          })
          count++
          await route.fulfill({ status: 204 })
        }
        catch (error) {
          failure = error
          await route.abort().catch(() => {})
        }
      })
      await page.evaluate(async ({ shot, profile }) => window.exportFrames(shot, profile), { shot, profile })
    }
    catch (error) {
      failure ??= error
    }
    pipe.stdin.end()
    const [status] = await closed
    if (failure)
      throw failure
    assert(status === 0 && count === shot.frames, `编码未完成 ${shot.id}`)
  }
  finally {
    await page.close()
  }
}
