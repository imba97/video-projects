import assert from 'node:assert/strict'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { parseEnv } from 'node:util'
import { voiceConfig } from '../voice/config.ts'
import { pullVoiceEnv } from '../voice/pull.ts'
import { fixture } from './fixture.ts'

const model = 'speech-2.8-hd'
const wanted = { MINIMAX_VOICE_API_KEY: 'test-key', MINIMAX_VOICE_ID: 'sample-voice' }
function load(name: string) {
  return name === 'ai'
    ? { ...wanted, MINIMAX_VOICE_ID: 'ignore', OTHER_KEY: 'ignore' }
    : { ...wanted, MINIMAX_VOICE_API_KEY: 'ignore' }
}

it('新设备仅恢复两个指定变量，重复拉取不改动文件', (t) => {
  const { root } = fixture(t)
  const path = join(root, '.env')
  assert.deepEqual(pullVoiceEnv(root, load), Object.keys(wanted))
  const ai = join(root, '.env.ai')
  const keys = readFileSync(ai, 'utf8')
  const first = readFileSync(path, 'utf8')
  assert.deepEqual(Object.keys(parseEnv(first)), ['MINIMAX_VOICE_ID'])
  assert.deepEqual(Object.keys(parseEnv(keys)), ['MINIMAX_VOICE_API_KEY'])
  assert.equal(voiceConfig(root, {}).minimaxKey, wanted.MINIMAX_VOICE_API_KEY)
  assert.equal(voiceConfig(root, {}).minimaxVoiceId, wanted.MINIMAX_VOICE_ID)
  assert.equal(voiceConfig(root, {}).rate, 1.2)
  assert.deepEqual(pullVoiceEnv(root, load), [])
  assert.equal(readFileSync(path, 'utf8'), first)
  assert.equal(readFileSync(ai, 'utf8'), keys)
})

it('补齐音色时保留已有注释、换行和无关变量', (t) => {
  const { root } = fixture(t)
  const path = join(root, '.env')
  const before = '# local\r\nOTHER=keep\r\nMINIMAX_VOICE_API_KEY=test-key'
  writeFileSync(path, before)
  assert.equal(voiceConfig(root, {}).minimaxKey, 'test-key')
  assert.deepEqual(pullVoiceEnv(root, load), Object.keys(wanted))
  assert.equal(readFileSync(path, 'utf8'), `${before}\r\nMINIMAX_VOICE_ID=${wanted.MINIMAX_VOICE_ID}\r\n`)
})

it('远端缺项、模型不符或本机冲突时不写入，不泄露变量值', (t) => {
  const { root } = fixture(t)
  const path = join(root, '.env')
  for (const value of ['', `${model}-private\nBAD=1`]) {
    assert.throws(() => pullVoiceEnv(root, () => ({ ...wanted, MINIMAX_VOICE_ID: value })), (e: Error) => !e.message.includes('private'))
    assert(!existsSync(path))
  }
  for (const invalid of [
    { MINIMAX_VOICE_API_KEY: '' },
    { AI_VOICE_MODEL: 'private' },
    { AI_VOICE_PROVIDER: 'private' },
    { AI_VOICE_SPEED: '9' },
  ]) {
    assert.throws(() => pullVoiceEnv(root, () => ({
      ...wanted,
      ...invalid,
    })), (e: Error) => !e.message.includes('private'))
    assert(!existsSync(path))
  }
  const before = 'MINIMAX_VOICE_ID=local-private'
  writeFileSync(path, before)
  assert.throws(() => pullVoiceEnv(root, load), /已保留原文件/)
  assert.equal(readFileSync(path, 'utf8'), before)
  assert(!existsSync(join(root, '.env.ai')))
})

it('分开读取密钥和音色，远端有值时补齐占位行，保留本地已有配置', (t) => {
  const { root } = fixture(t)
  const ai = join(root, '.env.ai')
  const project = join(root, '.env')
  writeFileSync(ai, 'OTHER=keep\r\nMINIMAX_VOICE_API_KEY=\r\n')
  writeFileSync(project, 'MINIMAX_VOICE_ID=\nAI_VOICE_SPEED=1.1\n')
  const remote = (name: string) => name === 'ai'
    ? {
        ...load(name),
        MINIMAX_VOICE_API_KEY: 'test-token',
        MINIMAX_VOICE_ID: 'ignored',
      }
    : {
        ...load(name),
        MINIMAX_VOICE_API_KEY: 'ignored',
        MINIMAX_VOICE_ID: 'speaker',
      }
  pullVoiceEnv(root, remote)
  assert.equal(readFileSync(ai, 'utf8'), 'OTHER=keep\r\nMINIMAX_VOICE_API_KEY=test-token\r\n')
  const config = voiceConfig(root, {})
  assert.equal(config.minimaxKey, 'test-token')
  assert.equal(config.minimaxVoiceId, 'speaker')
  assert.equal(config.rate, 1.1)
  assert.equal(config.provider, 'minimax')
  assert.equal(config.model, model)
  assert(!readFileSync(project, 'utf8').includes('API_KEY'))
  assert.deepEqual(pullVoiceEnv(root, remote), [])
  assert.equal(voiceConfig(root, {}).minimaxKey, 'test-token')
})

it('本地填写的 MiniMax 密钥与远端冲突时两个文件都不变', (t) => {
  const { root } = fixture(t)
  const ai = join(root, '.env.ai')
  const before = 'MINIMAX_VOICE_API_KEY=local-value\n'
  writeFileSync(ai, before)
  assert.throws(() => pullVoiceEnv(root, name => ({
    ...load(name),
    MINIMAX_VOICE_API_KEY: 'remote-value',
  })), /已保留原文件/)
  assert.equal(readFileSync(ai, 'utf8'), before)
  assert(!existsSync(join(root, '.env')))
})
