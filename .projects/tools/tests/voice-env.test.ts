import assert from 'node:assert/strict'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { parseEnv } from 'node:util'
import { pullVoiceEnv } from '../voice/pull.ts'
import { fixture } from './fixture.ts'

const model = 'cosyvoice-v3.5-flash'
const wanted = { DASHSCOPE_API_KEY: 'test-key', COSYVOICE_VOICE_ID: `${model}-test` }
function load(name: string) {
  return name === 'ai'
    ? { ...wanted, COSYVOICE_VOICE_ID: 'ignore', OTHER_KEY: 'ignore' }
    : { ...wanted, DASHSCOPE_API_KEY: 'ignore' }
}

it('新设备仅恢复两个指定变量，重复拉取不改动文件', (t) => {
  const { root } = fixture(t)
  const path = join(root, '.env')
  assert.deepEqual(pullVoiceEnv(root, model, load), Object.keys(wanted))
  const first = readFileSync(path, 'utf8')
  assert.deepEqual({
    ...parseEnv(first),
  }, wanted)
  assert.deepEqual(pullVoiceEnv(root, model, load), [])
  assert.equal(readFileSync(path, 'utf8'), first)
})

it('补齐音色时保留已有注释、换行和无关变量', (t) => {
  const { root } = fixture(t)
  const path = join(root, '.env')
  const before = '# local\r\nOTHER=keep\r\nDASHSCOPE_API_KEY=test-key'
  writeFileSync(path, before)
  assert.deepEqual(pullVoiceEnv(root, model, load), ['COSYVOICE_VOICE_ID'])
  assert.equal(readFileSync(path, 'utf8'), `${before}\r\nCOSYVOICE_VOICE_ID=${wanted.COSYVOICE_VOICE_ID}\r\n`)
})

it('远端缺项、模型不符或本机冲突时不写入，不泄露变量值', (t) => {
  const { root } = fixture(t)
  const path = join(root, '.env')
  for (const value of ['', 'other-private', `${model}-private\nBAD=1`]) {
    assert.throws(() => pullVoiceEnv(root, model, () => ({ ...wanted, COSYVOICE_VOICE_ID: value })), (e: Error) => !e.message.includes('private'))
    assert(!existsSync(path))
  }
  const before = 'COSYVOICE_VOICE_ID=local-private'
  writeFileSync(path, before)
  assert.throws(() => pullVoiceEnv(root, model, load), /已保留原文件/)
  assert.equal(readFileSync(path, 'utf8'), before)
})
