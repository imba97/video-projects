import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { parseEnv } from 'node:util'
import { convert, measure } from '../../../tools/voice/audio.ts'
import { Bailian } from '../../../tools/voice/bailian.ts'

const root = join(import.meta.dirname, '..')
const folder = join(root, 'previews/voice')
mkdirSync(folder, { recursive: true })
const { DASHSCOPE_API_KEY: key, COSYVOICE_VOICE_ID: voice } = parseEnv(readFileSync(join(root, '../../../.env'), 'utf8'))
const model = 'cosyvoice-v3.5-flash'
const rate = 1.2
assert(voice?.startsWith(`${model}-`) && key)
const paragraphs = readFileSync(join(root, '文稿.md'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'))
assert.equal(paragraphs.length, 56)
const groups = [
  5,
  9,
  14,
  18,
  21,
  25,
  28,
  34,
  39,
  45,
  48,
  51,
  54,
  56,
].map((end, i, ends) => {
  const start = ends[i - 1] ?? 0
  const lines = paragraphs.slice(start, end)
  const spoken = lines.map(t => t.replace('AGENTS.md', 'Agents 点 M D').replace('FFmpeg', 'F F mpeg'))
  const text = spoken.join('')
  const hash = createHash('sha256').update(JSON.stringify({ model, voice, rate, text })).digest('hex').slice(0, 24)
  return {
    start,
    end,
    lines,
    spoken,
    path: `flash-${rate}-${hash}.wav`,
  }
})
writeFileSync(join(folder, 'groups.json'), JSON.stringify(groups, null, 2))
const api = new Bailian(key)
const queue = groups.filter(g => !existsSync(join(folder, g.path)))
console.log('本次提交', queue.length, '组', queue.reduce((n, g) => n + g.spoken.join('').length, 0), '字符')
async function worker() {
  for (let g = queue.shift(); g; g = queue.shift()) {
    const { start, end, spoken, path } = g
    const dest = join(folder, path)
    assert(!existsSync(`${dest}.json`))
    const { pcm, characters, sentences } = await api.synthesize(model, voice!, spoken.join(''), rate)
    writeFileSync(`${dest}.json`, JSON.stringify({ model, rate, characters, sentences }))
    convert(pcm, dest)
    console.log(start + 1, end, characters, measure(dest))
  }
}
async function main() {
  if (!queue.length || !process.argv.includes('--confirm'))
    return
  await api.waitForVoice(voice!)
  const results = await Promise.allSettled([
    worker(),
    worker(),
  ])
  for (const result of results) {
    if (result.status === 'rejected')
      throw result.reason
  }
}
main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
