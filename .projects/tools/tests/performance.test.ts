import assert from 'node:assert/strict'
import { join } from 'node:path'
import { it } from 'node:test'
import { writeText } from '../files.ts'
import { catalog } from '../huasheng.ts'
import { imageWindow } from '../render/studio/image-window.ts'
import { jobCount, runJobs } from '../render/studio/jobs.ts'
import { ImagePool } from '../render/studio/plan.ts'
import { fixture } from './fixture.ts'

it('按来源查素材，命中后不再读取剩余目录', () => {
  const calls: string[][] = []
  const run = (...args: string[]) => {
    calls.push(args)
    return args.includes('--uploads') || args.includes('--folder')
      ? {
          materials: [
            { name: 'test', id: 10 },
          ],
          total: 1,
        }
      : {
          materials: [],
          folders: [
            { id: 1, name: 'a' },
            { id: 2, name: 'b' },
          ],
          total: 2,
        }
  }
  assert.equal(catalog(run, { origin: 'library', id: '10' }).items.get('library:10')?.folder, '1')
  assert.equal(calls.length, 2)
  assert(catalog(run, { origin: 'upload', id: '10' }).items.has('upload:10'))
  assert.equal(calls.length, 3)
  assert(calls[2].includes('--uploads'))
})
it('相同内容的两份素材在预览数据中只出现一次', (t) => {
  const { root } = fixture(t)
  const pool = new ImagePool()
  const ids = ['1.png', '2.png', '3.png'].map((name, i) => {
    const path = join(root, name)
    writeText(path, i < 2
      ? 'same'
      : 'different')
    return pool.add(path)
  })
  assert.equal(ids[0], ids[1])
  assert.notEqual(ids[1], ids[2])
  assert.equal(Object.keys(pool.images).length, 2)
})
it('预览仅预取相邻镜，复用公共图片，跳回时重新解码已释放的图片', async () => {
  const calls: string[] = []
  const scenes = ['a', 'b', 'c', 'd'].map(id => ({
    assets: { logo: 'x', pic: id },
  }))
  const get = imageWindow(scenes, {
    a: 'a',
    b: 'b',
    c: 'c',
    d: 'd',
    x: 'x',
  }, async (src) => {
    calls.push(src)
    return { src } as HTMLImageElement
  })
  const first = await get(0)
  assert.deepEqual(calls, ['x', 'a', 'b'])
  assert.equal((await get(1)).logo, first.logo)
  assert.deepEqual(calls, ['x', 'a', 'b', 'c'])
  assert.equal((await get(3)).pic.src, 'd')
  assert.notEqual((await get(0)).pic, first.pic)
})
it('并发按资源设限，工作结束顺序不影响合成顺序', async () => {
  assert.equal(jobCount('auto', 16, 12 * 1024 ** 3), 2)
  assert.equal(jobCount('4', 12, 1e9), 1)
  assert.equal(jobCount('1', 12, 16e9), 1)
  assert.throws(() => jobCount('5'))
  let peak = 0
  let active = 0
  const result = await runJobs([3, 1, 2], 2, async (n) => {
    peak = Math.max(peak, ++active)
    await new Promise(resolve => setTimeout(resolve, n * 4))
    active--
    return n * 2
  })
  assert.deepEqual(result, [6, 2, 4])
  assert.equal(peak, 2)
})
it('失败时停止调度并等待在途任务退出', async () => {
  const finished: number[] = []
  await assert.rejects(runJobs([1, 2, 3, 4], 2, async (n) => {
    if (n === 1)
      throw new Error('failed')
    await new Promise(resolve => setTimeout(resolve, 3))
    finished.push(n)
  }), /failed/)
  assert.deepEqual(finished, [2])
})
