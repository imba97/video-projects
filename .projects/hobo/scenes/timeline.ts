import { strict as assert } from 'node:assert'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { formatSrt, parseSrt, timestamp as stamp } from '../../tools/render/captions.ts'

interface Clip {
  idx: number
  clip_id: number
  duration_s: number
  content: string
}

const root = resolve(import.meta.dirname, '..')
const out = resolve(root, 'previews/voice')
const read = (name: string) => readFileSync(resolve(root, name), 'utf8').replaceAll('\r', '').trim()
const snapshot: { pid: string, clips: Clip[] } = JSON.parse(read('clips.json'))
assert.equal(String(snapshot.pid), '307282864922640')
const { clips } = snapshot
const paragraphs = read('文稿.md').split('\n').filter(s => s && !s.startsWith('#'))
const rows = read('分镜.md').split('\n').filter(s => /^\| \d\d \|/.test(s))
const compact = (s: string) => s.replace(/\s+/g, '')
const spoken = (s: string) => s.replace(/[\s\p{P}]/gu, '')

const cues = parseSrt(read('previews/voice/hobo.srt')).map(({ number, start, end, text }) => ({
  no: number,
  start,
  end,
  text: text.replaceAll('\n', ''),
}))

// 所有累加保留花生调速后的原始精度。分镜边界包含停顿，只有显示时才取整。
let cursor = 0
const used = new Set<number>()
const timed = clips.map((clip, i) => {
  assert.equal(clip.idx, i + 1)
  assert(clip.clip_id && !used.has(clip.clip_id))
  used.add(clip.clip_id)
  assert(Number.isFinite(clip.duration_s) && clip.duration_s > 0)
  const start = cursor
  cursor += clip.duration_s
  const captions = cues.filter(cue => cue.start >= start - 0.002 && cue.start < cursor - 0.002)
  assert(captions.length && captions.at(-1)!.end <= cursor + 0.002, `花生第 ${clip.idx} 段字幕越界`)
  assert.equal(spoken(captions.map(c => c.text).join('')), spoken(clip.content), `花生第 ${clip.idx} 段字幕与文稿有差异`)
  return {
    ...clip,
    start,
    end: cursor,
    captions,
  }
})
assert.equal(timed.flatMap(c => c.captions).length, cues.length)

function range(cell: string): [number, number] {
  const [first, last = first] = cell.split('–').map(Number)
  assert(first > 0 && last >= first)
  return [first, last]
}

let nextClip = 1
let nextParagraph = 1
const shots = rows.map((row, i) => {
  const [, no, source, cloud, title] = row.split('|').map(s => s.trim())
  assert.equal(Number(no), i + 1)
  const [p1, p2] = range(source)
  const [a, b] = range(cloud)
  assert.equal(a, nextClip)
  assert.equal(p1, nextParagraph)
  nextClip = b + 1
  nextParagraph = p2 + 1
  const section = timed.slice(a - 1, b)
  assert.equal(compact(section.map(c => c.content).join('')), compact(paragraphs.slice(p1 - 1, p2).join('')), `第 ${no} 镜文字变化`)
  const start = section[0].start
  const end = section.at(-1)!.end
  const captions = section.flatMap(c => c.captions)
  return {
    no,
    title,
    source,
    cloud,
    start,
    end,
    duration: end - start,
    cueRange: `${captions[0].no}–${captions.at(-1)!.no}`,
    ids: section.map(c => c.clip_id),
    captions: captions.map(c => ({ ...c, localStart: c.start - start, localEnd: c.end - start })),
  }
})
assert.equal(nextClip, clips.length + 1)
assert.equal(nextParagraph, paragraphs.length + 1)
const table = [
  [
    '镜号',
    '口播提示',
    '开始',
    '结束',
    '时长（秒）',
    '文稿段号',
    '花生句序',
    '字幕序号',
    '花生片段 ID',
  ],
  ...shots.map(s => [
    s.no,
    s.title,
    stamp(s.start),
    stamp(s.end),
    s.duration.toFixed(3),
    s.source,
    s.cloud,
    s.cueRange,
    s.ids.join(' / '),
  ]),
]
mkdirSync(out, { recursive: true })
const network = shots.slice(21, 24)
const offset = network[0].start
const subtitles = formatSrt(network.flatMap(s => s.captions), offset)
writeFileSync(resolve(out, '22-24.srt'), subtitles)
writeFileSync(resolve(out, 'timeline.csv'), `\uFEFF${table.map(row => row.map(cell => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\r\n')}`)
writeFileSync(resolve(out, 'timeline.json'), JSON.stringify({ pid: snapshot.pid, duration: cursor, shots }, null, 2))
console.log(`${shots.length} 镜 · ${clips.length} 段 · ${cues.length} 条字幕 · ${stamp(cursor)}`)
