import type { Film } from '../render/studio/timeline.ts'
import assert from 'node:assert/strict'
import { it } from 'node:test'
import { compileTimeline, parseSrt } from '../render/studio/timeline.ts'
import { frameCount } from '../render/video.ts'

it('短镜头按实际时长取整到帧', () => {
  assert.equal(frameCount(1.01), 31)
  assert.equal(frameCount(2), 60)
})

const cues = parseSrt('\uFEFF1\r\n00:00:00,000 --> 00:00:01,010\r\n准备\r\n\r\n2\r\n00:00:01,030 --> 00:00:02,600\r\n提交\n结果')
const film: Film = {
  voice: 'voice.m4a',
  subtitles: 'voice.srt',
  scenes: [
    { id: 'a', entry: 'a.ts', start: 0 },
    {
      id: 'b',
      entry: 'b.ts',
      start: { cue: 2 },
      actions: {
        read: { cue: '结果', edge: 'end', offset: -0.1 },
        manual: 0.2,
      },
    },
  ],
}

it('不同帧率按累计边界对齐，镜内秒数和字幕偏移分别换算', () => {
  for (const profile of ['draft', 'final'] as const) {
    const [a, b] = compileTimeline(film, cues, 3.15, profile)
    assert.equal(a.frames, b.first)
    assert.equal(b.first + b.frames, Math.round(3.15 * b.fps))
    assert.equal(b.cues.at(-1)?.text, '提交\n结果')
    assert.ok(Math.abs(b.actions.manual - 0.2) < 1e-6)
    assert.ok(Math.abs(b.first / b.fps + b.actions.read - 2.5) < 1e-6)
  }
})

it('重复关键词需指定出现次数，字幕改动会更新动作时间', () => {
  const scene = {
    ...film.scenes[0],
    actions: {
      a: { cue: '提交', occurrence: 2 },
    },
  }
  const repeated = [
    { ...cues[0], text: '提交' },
    cues[1],
  ]
  const plan = {
    ...film,
    scenes: [scene],
  }
  assert.equal(compileTimeline(plan, repeated, 3, 'final')[0].actions.a, 1.03)
  assert.equal(compileTimeline(plan, [
    repeated[0],
    { ...repeated[1], start: 1.5 },
  ], 3, 'final')[0].actions.a, 1.5)
  assert.throws(() => compileTimeline({
    ...film,
    scenes: [
      {
        ...scene,
        actions: {
          a: { cue: '提交' },
        },
      },
    ],
  }, repeated, 3, 'final'), /重复/)
})

it('拦截越界动作、错误字幕、重复镜号及未播完整的回放', () => {
  assert.throws(() => parseSrt('1\n00:00:02,000 --> 00:00:01,000\n倒序'))
  assert.throws(() => compileTimeline(film, cues, 2, 'draft'))
  assert.throws(() => compileTimeline({
    ...film,
    scenes: [film.scenes[0], film.scenes[0]],
  }, cues, 3, 'final'))
  const first = {
    ...film.scenes[0],
    terminal: { name: 'demo', speed: 2, at: 1 },
  }
  const recordings = {
    demo: [
      {
        at: 4,
        lines: ['done'],
      },
    ],
  }
  assert.throws(() => compileTimeline({
    ...film,
    scenes: [first],
  }, cues, 3, 'final', recordings))
  const shot = compileTimeline({
    ...film,
    scenes: [first],
  }, cues, 4, 'final', recordings)[0]
  assert.equal(shot.screens[0].at, 3)
  assert.throws(() => compileTimeline({
    ...film,
    scenes: [
      {
        ...first,
        actions: { late: 5 },
      },
    ],
  }, cues, 4, 'final', recordings))
})
