import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import process from 'node:process'
import { writeJson } from '../../../tools/files.ts'
import { speaker, voiceConfig } from '../../../tools/voice/config.ts'
import { cached, generateSpeech, planSpeech } from '../../../tools/voice/minimax.ts'

const root = join(import.meta.dirname, '..')
const folder = join(root, 'previews/voice')
const config = voiceConfig(join(root, '../../..'))
const voice = speaker(config)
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
  const plan = planSpeech(folder, voice, spoken.join(''), config.rate)
  return {
    start,
    end,
    lines,
    spoken,
    path: basename(plan.path),
    plan,
  }
})

async function main() {
  const queue = groups.filter(g => !cached(g.plan.path))
  console.log('待生成', queue.length, '组', queue.reduce((n, g) => n + g.plan.request.text.length, 0), '字符')
  if (!process.argv.includes('--confirm'))
    return
  if (queue.length && !config.minimaxKey)
    throw new Error('请填写 MINIMAX_VOICE_API_KEY')
  mkdirSync(folder, { recursive: true })
  for (const group of queue)
    await generateSpeech(group.plan, config.minimaxKey!)
  // 已审版本的时间轴依赖原分组，重新配音另存清单。
  const manifest = existsSync(join(folder, 'groups.json'))
    ? 'groups-hd.json'
    : 'groups.json'
  writeJson(join(folder, manifest), groups.map(({ start, end, lines, spoken, path }) => ({ start, end, lines, spoken, path })))
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
