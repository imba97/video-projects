import { strict as assert } from 'node:assert'
import { mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { chromium } from 'playwright-core'
import { dinner } from './dinner.ts'

async function main() {
  const folder = new URL('../.cache/production/', import.meta.url).pathname
  mkdirSync(folder, { recursive: true })
  let stacked = false
  const server = createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(dinner(stacked))
  })
  await new Promise<void>(resolve => server.listen(5173, '127.0.0.1', resolve))
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const open = async (width: number, height: number) => {
      const page = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor: 2,
      })
      await page.goto('http://127.0.0.1:5173/')
      await page.evaluate(() => document.fonts.ready)
      return page
    }
    const pc = await open(760, 402)
    const phone = await open(340, 486)
    async function save(p: typeof pc, name: string) {
      const controls = await p.locator('button').evaluateAll(items => items.map((b) => {
        const { x, y, width, height } = b.getBoundingClientRect()
        return [x, y, width, height]
      }))
      console.log(name, controls)
      await p.screenshot({ path: `${folder + name}.png` })
      return controls
    }
    const original = await save(pc, 'wide')
    await pc.getByText('换一家').click()
    await save(pc, 'dumplings')
    await pc.getByText('换一家').click()
    assert.equal(await pc.locator('h2').textContent(), '豚骨拉面')
    const first = await save(phone, 'narrow')
    assert.equal(first[0][1], first[1][1])
    await phone.getByText('换一家').click()
    assert.equal(await phone.locator('h2').textContent(), '鲜肉小笼包')
    await save(phone, 'smallDumplings')
    stacked = true
    await pc.reload()
    await phone.reload()
    assert.deepEqual(await save(pc, 'wideAfter'), original)
    const second = await save(phone, 'fixed')
    assert(second[0][1] + second[0][3] < second[1][1])
    assert.equal(phone.url(), pc.url())
    await phone.getByText('就这家').click()
    await save(phone, 'chosen')
  }
  finally {
    await browser.close()
    server.close()
  }
}

void main()
