import type { Page } from 'playwright-core'
import { resolve } from 'node:path'
import process from 'node:process'
import { build } from 'esbuild'
import { chromium } from 'playwright-core'

export async function paint(entry: string, action: (page: Page) => Promise<void>) {
  const { outputFiles } = await build({
    entryPoints: [
      resolve(import.meta.dirname, entry),
    ],
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'scene',
  })
  const browser = await chromium.launch({
    channel: process.env.CHROME_PATH ? undefined : 'chrome',
    executablePath: process.env.CHROME_PATH,
  })
  try {
    const page = await browser.newPage()
    await page.addScriptTag({ content: outputFiles[0].text })
    await action(page)
  }
  finally {
    await browser.close()
  }
}
