import type { Film } from '../../tools/render/studio/timeline.ts'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

interface Shot { shot: string, startMs: number, firstCue: number, lastCue: number }
const clock: { shots: Shot[] } = JSON.parse(readFileSync(resolve(import.meta.dirname, '../previews/voice/timeline.json'), 'utf8'))
const names = readdirSync(resolve(import.meta.dirname, '../../../projects/flash-share/图片'))
const pictures: Record<number, number[]> = {
  1: [14],
  4: [15, 26],
  8: [14],
  9: [14],
  10: [15, 16, 17, 19],
  11: [18],
  12: [19],
  14: [20, 21],
  15: [22],
  19: [21, 23],
  20: [23, 26],
  22: [14, 28],
}
const film: Film = {
  voice: 'Flash-Share.wav',
  review: Object.fromEntries([
    '07',
    '16',
    '18',
    '20',
    '21',
    '24',
    '26',
    '30',
  ].map(id => [
    id,
    ['settled'],
  ])),
  subtitles: 'Flash-Share.srt',
  scenes: clock.shots.map(({ shot: id, startMs, firstCue, lastCue }) => {
    const n = Number(id)
    const assets: Record<string, string> = {}
    for (const k of [
      0,
      ...(pictures[n] ?? []),
    ]) {
      const file = names.find(f => f.startsWith(`${String(k).padStart(2, '0')}-`))
      if (!file)
        throw new Error(`缺图 ${k}`)
      assets[k] = `图片/${file}`
    }
    if (n === 20)
      assets.upload = '镜头/upload.png'
    if (n === 11)
      assets.search = '镜头/search.png'
    const actions: Record<string, { cue: number }> = {}
    for (let k = firstCue; k <= lastCue; k++)actions[`p${k - firstCue}`] = { cue: k }
    return {
      id,
      entry: (n <= 2 || n === 32)
        ? 'opening.ts'
        : n >= 17 && n <= 21
          ? 'return.ts'
          : n < 17
            ? 'lan.ts'
            : 'public.ts',
      start: startMs / 1000,
      props: { n },
      assets,
      actions: {
        ...actions,
        settled: ({
          7: 1.8,
          16: 7.4,
          18: 4,
          20: 4.9,
          21: 8.6,
          24: 5,
          26: 4.7,
          30: 11,
        } as Record<number, number>)[n] ?? 0,
      },
    }
  }),
}
export default film
