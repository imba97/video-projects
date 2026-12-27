import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import process from 'node:process'

export function fingerprint(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex')
}
function active(pid: number) {
  try {
    process.kill(pid, 0)
    return true
  }
  catch (e) {
    return (e as NodeJS.ErrnoException).code !== 'ESRCH'
  }
}

export async function exclusive<T>(file: string, operation: () => Promise<T>) {
  mkdirSync(dirname(file), { recursive: true })
  try {
    writeFileSync(file, String(process.pid), { flag: 'wx' })
  }
  catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'EEXIST')
      throw e
    const pid = Number(readFileSync(file, 'utf8'))
    assert(Number.isSafeInteger(pid) && pid > 0 && !active(pid), '已有分发任务在运行，请勿重复执行')
    rmSync(file)
    writeFileSync(file, String(process.pid), { flag: 'wx' })
  }
  try {
    return await operation()
  }
  finally {
    rmSync(file, { force: true })
  }
}
