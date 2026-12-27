import { randomInt, randomUUID } from 'node:crypto'
import { mkdirSync, mkdtempSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { writeJson } from '../files.ts'
import { convert, measure } from './audio.ts'
import { writePage } from './page.ts'

export interface Take {
  name: string
  path: string
  characters?: number
}

export function session(base: string, human: string, samples: Take[], demo = false) {
  const id = randomUUID().slice(0, 8)
  const output = join(base, demo ? 'demo' : 'rounds')
  mkdirSync(output, { recursive: true })
  const temp = mkdtempSync(join(output, '.building-'))
  const takes = [...samples]
  for (let i = takes.length - 1; i > 0; i--) {
    const other = randomInt(i + 1)
    ;[takes[i], takes[other]] = [takes[other]!, takes[i]!]
  }
  const all = [
    { name: '本人', path: human },
    ...takes,
  ].map(t => ({
    ...t,
    ...measure(t.path),
  }))
  // 使用同一响度目标，按最响的真峰值保留余量，不改变动态范围或音高。
  const target = Math.min(-20, ...all.map(t => t.lufs - t.peak - 2))
  const answers = all.map(({ name, path, characters, seconds, lufs, peak }, index) => {
    const label = index
      ? String.fromCharCode(64 + index)
      : 'reference'
    const file = join(temp, `${label}.wav`)
    convert(path, file, ['-af', `volume=${target - lufs}dB`])
    const after = measure(file)
    if (Math.abs(after.lufs - target) > 0.6 || after.peak > -1)
      throw new Error(`响度检查失败 ${name}`)
    return {
      label,
      name,
      characters,
      seconds,
      lufs,
      peak,
      after,
    }
  })
  writeJson(join(base, 'private', 'answers', `${id}.json`), { id, demo, answers })
  writePage(temp, id, answers.slice(1).map(a => a.label), demo)
  const round = join(output, id)
  renameSync(temp, round)
  return join(round, '盲测.html')
}
