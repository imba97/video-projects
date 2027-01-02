import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'
import process from 'node:process'
import { build } from 'esbuild'
import { chromium } from 'playwright-core'

async function main() {
  const root = join(import.meta.dirname, '..')
  const dir = join(root, '.cache/production')
  const dest = join(dir, 'frames')
  mkdirSync(dest, { recursive: true })
  const data = JSON.parse(readFileSync(join(root, 'previews/voice/时间轴.json'), 'utf8'))
  const images = Object.fromEntries([
    'wide',
    'narrow',
    'fixed',
    'chosen',
    'dumplings',
    'smallDumplings',
  ].map(key => [
    key,
    readFileSync(join(dir, `${key}.png`), 'base64'),
  ]))
  const entry = await build({
    entryPoints: [
      join(import.meta.dirname, 'cut.ts'),
    ],
    bundle: true,
    platform: 'browser',
    target: 'chrome120',
    format: 'iife',
    globalName: 'film',
    write: false,
  })
  const proof = process.argv.includes('--proof')
  const still = process.argv.includes('--stills')
  const force = process.argv.includes('--force')
  const start = Number(process.env.FIRST || 1)
  const stop = Number(process.env.LAST || 43)
  const pool = Number(process.env.WORKERS || 3)
  const queue: number[] = []
  for (let n = start; n <= stop; n++) {
    if (process.env.SHOTS && !process.env.SHOTS.split(',').map(Number).includes(n))
      continue
    if (force || still || proof || !existsSync(join(dest, `${n}.mjpg`)))
      queue.push(n)
  }
  const server = createServer((req, res) => {
    if (req.method === 'GET') {
      res.writeHead(200, { 'content-type': 'text/html' })
      res.end('<!doctype html><body style="margin:0"><canvas id="screen"></canvas></body>')
      return
    }
    const match = req.url?.match(/^\/(\d+)\/(\d+)$/)
    if (!match || req.method !== 'POST' || req.headers['sec-fetch-site'] !== 'same-origin') {
      res.writeHead(403)
      res.end()
      return
    }
    const [,id, index] = match
    const buffers: Buffer[] = []
    req.on('data', buf => buffers.push(buf))
    req.on('end', () => {
      const path = still
        ? join(dir, `s${id}-${index}.jpg`)
        : join(dest, `${id}.tmp`)
      writeFileSync(path, Buffer.concat(buffers), {
        flag: still || index === '0'
          ? 'w'
          : 'a',
      })
      res.end('ok')
    })
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const addr = server.address()
  if (!addr || typeof addr === 'string')
    throw new Error('preview server')
  const browser = await chromium.launch({
    channel: 'chrome',
    args: [
      '--disable-dev-shm-usage',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
    ],
  })
  const dims = proof
    ? [1280, 720]
    : [1920, 1080]
  const clock = (ms: number) => Math.round(ms * 0.03)
  const started = Date.now()
  try {
    await Promise.all(Array.from({
      length: Math.min(queue.length, pool),
    }, async () => {
      const page = await browser.newPage()
      page.on('pageerror', e => console.error(e.message))
      await page.goto(`http://127.0.0.1:${addr.port}`)
      await page.addScriptTag({ content: `window.__name=(fn)=>fn;${entry.outputFiles[0].text}` })
      await page.evaluate(async ({ images, data, dims }) => {
        const api = (window as unknown as { film: typeof import('./cut.ts') }).film
        await api.init(images, data, dims)
      }, { images, data, dims })
      while (queue.length) {
        const id = queue.shift()!
        const s = data.shots[id - 1]
        const frames = clock(s.end) - clock(s.start)
        await page.evaluate(async ({ id, frames, still }) => {
          const api = (window as unknown as { film: typeof import('./cut.ts') }).film
          const canvas = document.querySelector('canvas')!
          const send = async (blobs: Blob[], first: number) => {
            const result = await fetch(`/${id}/${first}`, {
              method: 'POST',
              body: new Blob(blobs),
            })
            if (!result.ok)
              throw new Error('render upload failed')
          }
          let batch: Blob[] = []
          let first = 0
          const picks = still
            ? [0.17, 0.49, 0.84].map(p => Math.floor(p * frames))
            : Array.from({ length: frames }, (_, i) => i)
          for (const [i, f] of picks.entries()) {
            api.paint(id, f, frames)
            batch.push(await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob
              ? resolve(blob)
              : reject(new Error('encode')), 'image/jpeg', 0.952)))
            if (still || batch.length === 16 || i === picks.length - 1) {
              await send(batch, first)
              first = i + 1
              batch = []
            }
          }
        }, { id, frames, still })
        if (!still)
          renameSync(join(dest, `${id}.tmp`), join(dest, id + (proof ? '.proof' : '.mjpg')))
        console.log(id, frames, Math.round((Date.now() - started) / 1000))
      }
    }))
  }
  finally {
    await browser.close()
    server.close()
  }
  if (proof) {
    const source = Array.from({ length: stop - start + 1 }, (_, i) => join(dest, `${i + start}.proof`)).join('|')
    const t0 = clock(data.shots[start - 1].start) / 30
    const span = (clock(data.shots[stop - 1].end) / 30) - t0
    const audio = execFileSync('find', [
      join(root, 'previews/voice'),
      '-name',
      'hd-joined-*.wav',
    ]).toString().trim()
    execFileSync('ffmpeg', [
      '-y',
      '-v',
      'error',
      '-f',
      'mjpeg',
      '-framerate',
      '30',
      '-i',
      `concat:${source}`,
      '-ss',
      String(t0),
      '-t',
      String(span),
      '-i',
      audio,
      '-c:v',
      'libopenh264',
      '-b:v',
      '6M',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-shortest',
      join(dir, 'proof.mp4'),
    ])
  }
}

void main()
