import { strict as assert } from 'node:assert'
import { availableParallelism, freemem } from 'node:os'

export function jobCount(value = 'auto', cores = availableParallelism(), free = freemem()) {
  assert(/^(?:auto|[1-4])$/.test(value), '--jobs 仅支持 auto 或 1 到 4 的整数')
  const limit = value === 'auto'
    ? 2
    : Number(value)
  return Math.max(1, Math.min(limit, Math.floor(cores / 3), Math.floor(free / (2 * 1024 ** 3))))
}

// 一个镜头失败后停止领取新任务，已启动的编码全部结束后再关闭浏览器。
export async function runJobs<T, R>(items: T[], jobs: number, work: (item: T, index: number) => Promise<R>) {
  assert(Number.isInteger(jobs) && jobs > 0, '并发数无效')
  let next = 0
  const errors: unknown[] = []
  const results: R[] = []
  async function worker() {
    while (!errors.length && next < items.length) {
      const i = next++
      try {
        results[i] = await work(items[i], i)
      }
      catch (error) {
        errors.push(error)
      }
    }
  }
  await Promise.all(Array.from({
    length: Math.min(jobs, items.length),
  }, worker))
  if (errors.length)
    throw errors[0]
  return results
}
