import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { trackEnd, trackStart } from './opening.ts'

interface Cue {
  text: string
  startMs: number
  endMs: number
}
export const root = resolve(import.meta.dirname, '..')
const voice = resolve(root, 'previews/voice')
export const wave = resolve(voice, '第二期.wav')
export const timeline: { switchMs: number, shots: Pick<Cue, 'startMs' | 'endMs'>[], cues: Cue[] } = JSON.parse(readFileSync(resolve(voice, 'timeline.json'), 'utf8'))
export const duration = timeline.shots[3].endMs / 1000
export const actions = {
  compare: timeline.cues[1].startMs / 1000,
  right: timeline.cues[2].startMs / 1000,
  zoom: timeline.shots[2].startMs / 1000,
  change: timeline.switchMs / 1000,
}
assert(timeline.cues.some(c => c.startMs === timeline.switchMs && c.text.startsWith('换')))

export function waveform() {
  const bytes = execFileSync('ffmpeg', [
    '-v',
    'error',
    '-ss',
    String(trackStart),
    '-t',
    String(trackEnd - trackStart),
    '-i',
    wave,
    '-ac',
    '1',
    '-f',
    'f32le',
    '-',
  ])
  const samples = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4)
  const peaks = Array.from({ length: 158 }, (_, i) => {
    const a = samples.subarray(i * samples.length / 158, (i + 1) * samples.length / 158)
    return a.reduce((max, v) => Math.max(max, Math.abs(v)), 0) ** 0.85
  })
  const max = Math.max(...peaks)
  return peaks.map(v => v / max)
}
