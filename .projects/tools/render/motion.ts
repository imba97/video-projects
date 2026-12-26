import { Buffer } from 'node:buffer'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import process from 'node:process'
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import { encoding } from './video.ts'

/** 用独立浏览器渲染本地 Motion Canvas 场景。每帧写入编码器后再推进时间。 */
export async function renderMotion(entry: string, directory: string, names: string[], fps = 30) {
  const { outputFiles } = await build({
    entryPoints: [entry],
    platform: 'browser',
    loader: { '.png': 'dataurl' },
    bundle: true,
    write: false,
    format: 'iife',
    define: { 'import.meta.env': '{}' },
  })
  await mkdir(directory, { recursive: true })
  const chrome = await chromium.launch({
    channel: process.env.CHROME_PATH ? undefined : 'chrome',
    executablePath: process.env.CHROME_PATH,
    headless: true,
  })
  try {
    for (const [index, name] of names.entries()) {
      const page = await chrome.newPage()
      page.on('pageerror', error => console.error(error))
      page.on('console', event => console.log(event.text()))
      await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }))
      await page.goto('http://localhost/')
      await page.addScriptTag({ content: outputFiles[0].text })
      const output = join(directory, `${name}.mp4`)
      const pipe = spawn('ffmpeg', [
        '-y',
        '-loglevel',
        'error',
        '-framerate',
        String(fps),
        '-f',
        'image2pipe',
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        ...encoding(15),
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        output,
      ], {
        windowsHide: true,
        stdio: ['pipe', 'ignore', 'inherit'],
      })
      const closed = once(pipe, 'close')
      pipe.stdin.on('error', error => console.error(error))
      try {
        await page.exposeFunction('encodeFrame', async (jpeg: string) => {
          const bytes = Buffer.from(jpeg.slice(jpeg.indexOf(',') + 1), 'base64')
          if (pipe.stdin.destroyed)
            throw new Error('编码器提前退出')
          if (!pipe.stdin.write(bytes))
            await once(pipe.stdin, 'drain')
        })
        const frames = await page.evaluate(
          ([i, rate]) => window.renderScene(i, rate),
          [index, fps],
        )
        console.log(`${name} · ${frames} frames`)
      }
      finally {
        pipe.stdin.end()
        await page.close()
      }
      if ((await closed)[0] !== 0)
        throw new Error(`编码失败 ${name}`)
    }
  }
  finally {
    await chrome.close()
  }
  await writeFile(join(directory, 'playlist.txt'), names.map(name => `file '${name}.mp4'`).join('\n'))
  execFileSync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'concat',
    '-i',
    'playlist.txt',
    '-c',
    'copy',
    '-movflags',
    '+faststart',
    'preview.mp4',
  ], { cwd: directory, windowsHide: true })
}
