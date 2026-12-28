import { existsSync, readFileSync, rmSync } from 'node:fs'
import { writeText } from './files.ts'

function current(path: string) {
  return existsSync(path)
    ? readFileSync(path, 'utf8')
    : undefined
}

// 仅暂存记录，扫描缓存可再生成。先校验整批，再按逆序回滚已经替换的文件。
export class RecordBatch {
  private before = new Map<string, string | undefined>()
  private next = new Map<string, string>()

  constructor(private readonly mode?: number) {}

  watch(path: string) {
    if (!this.before.has(path))
      this.before.set(path, current(path))
  }

  set(path: string, value: string) {
    this.watch(path)
    this.next.set(path, value)
  }

  json(path: string, value: unknown) {
    this.set(path, `${JSON.stringify(value, null, 2)}\n`)
  }

  private check(path: string) {
    if (current(path) !== this.before.get(path))
      throw new Error(`写入前记录发生变化，请重新核对：${path}`)
  }

  commit() {
    for (const path of this.before.keys()) this.check(path)
    const changed: string[] = []
    try {
      for (const [path, value] of this.next) {
        this.check(path)
        if (this.before.get(path)?.replaceAll('\r\n', '\n') === value)
          continue
        writeText(path, value, this.mode)
        changed.push(path)
      }
    }
    catch (error) {
      const failures: unknown[] = []
      for (const path of changed.reverse()) {
        try {
          if (current(path) !== this.next.get(path))
            throw new Error(`记录另有改动，请人工核对：${path}`)
          const previous = this.before.get(path)
          if (previous === undefined)
            rmSync(path)
          else writeText(path, previous, this.mode)
        }
        catch (rollback) { failures.push(rollback) }
      }
      if (failures.length)
        throw new AggregateError([error, ...failures], `写入失败，部分记录须人工核对：${failures.join('，')}`)
      throw error
    }
  }
}
