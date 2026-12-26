import type { Segment } from '../render/studio/timeline.ts'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { it } from 'node:test'
import { writeText } from '../files.ts'
import { fileHash } from '../materials.ts'
import { highlight } from '../render/components/windows.ts'
import { stateAt } from '../render/studio/frame.ts'
import { bundle, checkedFile, rendererFile, sceneKey } from '../render/studio/plan.ts'
import { playerDocument } from '../render/studio/preview.ts'
import { reusable, selectScenes } from '../render/studio/render.ts'
import { compileTimeline, parseSrt } from '../render/studio/timeline.ts'
import { fixture } from './fixture.ts'

const base: Segment = {
  id: 'first',
  entry: 'first.ts',
  first: 0,
  frames: 30,
  fps: 30,
  props: {},
  actions: { show: 0.33 },
  assets: {},
  cues: [
    {
      start: 0,
      end: 1,
      number: 1,
      text: '第一行',
    },
  ],
  screens: [
    {
      at: 0.5,
      lines: ['ok'],
    },
  ],
}

it('预览和导出入口都能构建成浏览器脚本，不执行脚本或生成画面', async () => {
  for (const entry of ['player', 'exporter']) {
    const source = await bundle(rendererFile(entry))
    assert.ok(source.includes('window.'))
  }
})

it('构建时验证单镜默认导出和浏览器组件依赖', async (t) => {
  const { root } = fixture(t)
  const module = join(root, 'scene.ts')
  const components = join(import.meta.dirname, '../render/components/index.ts')
  writeText(module, `import { terminal } from ${JSON.stringify(components)}\nexport default terminal`)
  const source = await bundle(module, true)
  assert.ok(source.includes('VideoModule'))
})

it('镜头内的画面由帧号决定，前后跳转不会继承终端状态', () => {
  assert.deepEqual(stateAt(base, 15, {}).lines, ['ok'])
  assert.deepEqual(stateAt(base, 14, {}).lines, [])
  assert.equal(stateAt(base, 29, {}).progress, 1)
  assert.throws(() => stateAt(base, 30, {}))
})

it('字幕跨越切点时连续显示，在下一条开始时切换', () => {
  const srt = '1\n00:00:00,000 --> 00:00:01,500\n前\n\n2\n00:00:01,500 --> 00:00:02,000\n后'
  const [a, b] = compileTimeline({
    voice: '',
    subtitles: '',
    scenes: [
      { id: 'a', entry: 'a.ts', start: 0 },
      { id: 'b', entry: 'b.ts', start: 1 },
    ],
  }, parseSrt(srt), 2, 'final')
  assert.equal(stateAt(a, 29, {}).caption, '前')
  assert.equal(stateAt(b, 0, {}).caption, '前')
  assert.equal(stateAt(b, 15, {}).caption, '后')
})

it('缓存覆盖镜内内容、素材、源码、绘制引擎、输出档位和环境版本', () => {
  function key(change: Partial<Segment> = {}) {
    return sceneKey({
      ...base,
      ...change,
    }, 'code', 'engine', 'final', 'v1')
  }
  assert.equal(key({ first: 150 }), key())
  const changes: Partial<Segment>[] = [
    { frames: 31 },
    {
      assets: { icon: 'new' },
    },
    {
      props: { accent: 'red' },
    },
    { cues: [] },
    {
      actions: { show: 0.2 },
    },
    { screens: [] },
  ]
  for (const change of changes)assert.notEqual(key(change), key())
  assert.notEqual(sceneKey(base, 'new', 'engine', 'final', 'v1'), key())
  assert.notEqual(sceneKey(base, 'code', 'new', 'final', 'v1'), key())
  assert.notEqual(sceneKey(base, 'code', 'engine', 'draft', 'v1'), key())
  assert.notEqual(sceneKey(base, 'code', 'engine', 'final', 'v2'), key())
})

it('缺失或破损缓存不能复用，选镜保留原有顺序', (t) => {
  const { root } = fixture(t)
  const file = join(root, 'cache.mp4')
  assert.equal(reusable(file), false)
  writeText(file, 'original')
  assert.equal(reusable(file), false)
  writeText(`${file}.sha256`, fileHash(file))
  assert.equal(reusable(file), true)
  writeText(file, 'damaged')
  assert.equal(reusable(file), false)
  const shots = [
    base,
    { ...base, id: 'second' },
  ]
  assert.deepEqual(selectScenes(shots, 'second,first'), shots)
  assert.deepEqual(selectScenes(shots, 'second'), shots.slice(1))
  assert.throws(() => selectScenes(shots, 'third'))
})

it('素材只能从给定目录读取，预览文本无法提前结束脚本', (t) => {
  const { root } = fixture(t)
  for (const path of [
    '../outside',
    'folder/../a',
    '.cache/file',
    '/absolute',
    'C:\\tmp\\x',
  ])
    assert.throws(() => checkedFile(root, path))
  assert.equal(checkedFile(root, '图/1.png'), join(root, '图/1.png'))
  const html = playerDocument('const example="</ScRiPt><p>example</p>"')
  assert.equal(html.match(/<\/script/gi)?.length, 1)
  assert.ok(html.includes('default-src \'none\''))
})

it('语法高亮保留缩进、中文、尖括号和空行', () => {
  const source = 'const title = "<中文>"\n\n  return title'
  const rows = highlight(source)
  assert.equal(rows.map(row => row.map(run => run.text).join('')).join('\n'), source)
  assert.ok(rows.flat().some(run => run.color))
})
