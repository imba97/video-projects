import type { Film, Scene } from '../../../tools/render/studio/timeline.ts'
import type { Words } from './kit.ts'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

interface Clock { id: string, at: number, anchors: Record<string, number>, content: Words[] }
const clock: Clock[] = JSON.parse(readFileSync(join(import.meta.dirname, '../previews/voice/timeline.json'), 'utf8'))
const assets: Record<number, string[]> = {
  1: ['code'],
  2: ['code', 'sign'],
  3: ['flash', 'hobo'],
  4: ['log', 'app'],
  7: ['bug', 'A', 'B', 'C', 'D'],
  8: ['log'],
  9: [
    'log',
    'json',
    'error',
    ...Array.from({ length: 23 }, (_, i) => `web${i}`),
    ...Array.from({ length: 19 }, (_, i) => `search${i}`),
    ...Array.from({ length: 7 }, (_, i) => `resp${10 + i}`),
  ],
  10: ['json', 'code'],
  11: ['grid', 'trace', 'nil', 'after'],
  12: ['code'],
  13: ['code'],
  14: ['git', 'hobo'],
  16: ['sign', 'git'],
  17: ['code', 'sign'],
  19: [
    'jump',
    'playing',
    'paused',
    'step1',
    'step2',
  ],
  20: ['s17', 's18', 's22', 'board'],
  23: ['player22'],
  24: ['player22'],
  25: ['s05'],
  26: ['flash', 'hobo', 's22'],
}
const modules = [
  'open',
  'open',
  'open',
  'open',
  'making',
  'making',
  'footage',
  'footage',
  'footage',
  'footage',
  'making',
  'notes',
  'notes',
  'hobo',
  'hobo',
  'hobo',
  'reuse',
  'resize',
  'player',
  'player',
  'audio',
  'type',
  'zoom',
  'zoom',
  'finish',
  'finish',
]
function sampleVoice() {
  const shot = clock[21]
  const wave = readFileSync(join(import.meta.dirname, '../previews/voice/workflow.wav'))
  const start = wave.indexOf('data') + 8 + Math.round(shot.at * 48000) * 2
  const samples = Array.from({ length: 155 }, (_, i) => {
    let m = 0
    for (let j = 0; j < 600; j++)m = Math.max(m, Math.abs(wave.readInt16LE(start + 2 * (600 * i + j))))
    return Math.sqrt(m / 32768)
  })
  return { samples, times: shot.content[0].chars }
}
const film: Film = {
  voice: 'workflow.wav',
  review: {
    '02': ['p5'],
    '06': ['p14'],
    '15': ['p34'],
    '18': ['p42'],
    '22': ['p51'],
  },
  subtitles: 'screen.srt',
  scenes: clock.map(({ id, at, anchors, content }, i) => {
    const props: NonNullable<Scene['props']> = {
      id,
      content: content.map(w => ({ ...w })),
    }
    if (id === '21')
      Object.assign(props, sampleVoice())
    if (id === '18')
      props.size = Number(process.env.PRE_KEY || 1.35)
    return {
      id,
      entry: `${modules[i]}.ts`,
      start: at,
      actions: anchors,
      props,
      assets: Object.fromEntries((assets[i + 1] ?? []).map(name => [name, `镜头/${name}.jpg`])),
    }
  }),
}
export default film
