import assert from 'node:assert/strict'
import { it } from 'node:test'
import { checkCinetic } from '../cinetic.ts'
import { formatSrt, parseSrt, timestamp } from '../render/captions.ts'
import { reviewFrames } from '../render/review.ts'
import { fixture } from './fixture.ts'

it('共享字幕格式化保留多行、毫秒和超过一天的时间戳', () => {
  const text = formatSrt([
    { start: 12.012, end: 13.125, text: '第一行\n第二行' },
  ], 12)
  assert.equal(text, '1\n00:00:00,012 --> 00:00:01,125\n第一行\n第二行')
  assert.equal(parseSrt(text)[0].text, '第一行\n第二行')
  assert.equal(timestamp(90000), '25:00:00.000')
})
it('总览逐镜取中间帧，指定动作时按时间排序并去重，拒绝拼错的动作或镜号', () => {
  const a = {
    id: 'a',
    first: 0,
    frames: 30,
    fps: 30,
    actions: { first: 0.15, second: 0.45 },
  }
  const shots = [
    a,
    {
      ...a,
      id: 'b',
      first: 30,
      frames: 1,
      actions: {},
    },
  ]
  assert.deepEqual(reviewFrames(shots), [15, 30])
  assert.deepEqual(reviewFrames(shots, {
    a: ['second', 'first', 'first'],
  }), [5, 14, 30])
  assert.throws(() => reviewFrames(shots, {
    a: ['missing'],
  }), /动作/)
  assert.throws(() => reviewFrames(shots, { c: [] }), /镜号/)
})
it('工具检查在 Cinetic 未安装时指向恢复技能', (t) => {
  const { root } = fixture(t)
  assert.throws(() => checkCinetic(root), /tool-setup/)
})
