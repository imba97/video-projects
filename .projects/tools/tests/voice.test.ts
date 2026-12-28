import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { it } from 'node:test'
import { voiceSeconds } from '../render/media.ts'
import { speaker, voiceConfig } from '../voice/config.ts'
import { cached, generateSpeech, parseSubtitles, planSpeech } from '../voice/minimax.ts'
import { joinSegments, planSegments } from '../voice/segments.ts'
import { fixture } from './fixture.ts'

function audio() {
  const wav = execFileSync('ffmpeg', [
    '-v',
    'error',
    '-f',
    'lavfi',
    '-i',
    'sine=duration=1:sample_rate=32000',
    '-f',
    'wav',
    '-',
  ])
  wav.writeUInt32LE(wav.length - 8, 4)
  return wav.toString('hex')
}

const segment = {
  text: '你好',
  time_begin: 0,
  time_end: 1000,
  timestamped_words: [
    { word: '你', time_begin: 20.5, time_end: 400 },
    { word: '好', time_begin: 400, time_end: 960 },
  ],
}

it('只使用 MiniMax 钱包密钥和已配置音色，缓存按语速、文稿、音色区分', (t) => {
  const { root } = fixture(t)
  const config = voiceConfig(root, { AI_API_KEY: 'unrelated' })
  assert.equal(config.minimaxKey, undefined)
  assert.throws(() => speaker(config), /MINIMAX_VOICE_ID/)
  assert.throws(() => speaker({ ...config, provider: 'other' }), /AI_VOICE_PROVIDER/)
  const path = planSpeech(root, 'a', '稿', 1.2).path
  assert.notEqual(path, planSpeech(root, 'b', '稿', 1.2).path)
  assert.notEqual(path, planSpeech(root, 'a', '稿', 1.1).path)
  assert.notEqual(path, planSpeech(root, 'a', '文', 1.2).path)
  assert.throws(() => planSpeech(root, 'a', ' ', 1))
  assert.throws(() => planSpeech(root, 'a', '稿', Number.NaN))
})

it('HD 原生 1.2 倍自动情绪，字幕下载不带授权，缓存沿用本地时间轴格式', async (t) => {
  const { root } = fixture(t)
  const plan = planSpeech(root, 'test-voice', '你好', 1.2)
  const url = 'https://cdn.example.com/subtitle?private'
  let calls = 0
  const send: typeof fetch = async (input, init) => {
    calls++
    if (calls === 2) {
      assert.equal(String(input), url)
      assert(!new Headers(init?.headers).has('Authorization'))
      return Response.json([segment])
    }
    assert.equal(String(input), 'https://api.minimax.cn/v1/t2a_v2')
    assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer test-key')
    const body = JSON.parse(String(init?.body))
    assert.equal(body.model, 'speech-2.8-hd')
    assert.equal(body.text, '你好')
    assert.deepEqual(body.voice_setting, {
      voice_id: 'test-voice',
      speed: 1.2,
      vol: 1,
      pitch: 0,
    })
    assert.equal(body.subtitle_enable, true)
    assert.equal(body.subtitle_type, 'word')
    assert.equal(body.stream, false)
    return Response.json({
      base_resp: { status_code: 0 },
      extra_info: { usage_characters: 4 },
      data: {
        audio: audio(),
        status: 2,
        subtitle_file: url,
      },
    })
  }
  await generateSpeech(plan, 'test-key', send)
  await generateSpeech(plan, 'test-key', send)
  assert.equal(calls, 2)
  assert(cached(plan.path))
  const json = readFileSync(`${plan.path}.json`, 'utf8')
  assert.doesNotMatch(json, /test-key|test-voice|private/)
  assert.deepEqual(JSON.parse(json).sentences[0].words, [
    { text: '你', begin_time: 20.5, end_time: 400 },
    { text: '好', begin_time: 400, end_time: 960 },
  ])
})

it('拒绝错误响应、截断音频和无效字幕，不在错误中泄漏敏感值', async (t) => {
  const { root } = fixture(t)
  const plan = planSpeech(root, 'demo', '测试', 1)
  for (const response of [
    new Response('private', { status: 403 }),
    new Response('private'),
    Response.json({
      base_resp: { status_code: 2061, status_msg: 'private' },
    }),
    Response.json({
      base_resp: { status_code: 0 },
      data: { status: 2, audio: '00' },
    }),
  ]) {
    await assert.rejects(generateSpeech(plan, 'private', async () => response), (e: Error) => !e.message.includes('private'))
    assert(!existsSync(plan.path))
  }
  assert.throws(() => parseSubtitles([]))
  assert.throws(() => parseSubtitles([
    { ...segment, timestamped_words: null },
  ]))
  assert.throws(() => parseSubtitles([
    { ...segment, time_end: -1 },
  ]))
  await assert.rejects(generateSpeech(plan, 'private', async () => Response.json({
    base_resp: { status_code: 0 },
    data: {
      status: 2,
      audio: audio(),
      subtitle_file: 'http://example.invalid/private',
    },
  })), /已保留配音/)
  assert(existsSync(plan.path))
  await assert.rejects(generateSpeech(plan, 'private', async () => assert.fail()), /缓存不完整/)
})

it('按空行分批，普通换行合并，改变间隔只影响拼接版', (t) => {
  const { root } = fixture(t)
  const text = '虽然\r\n我改了一个字，\r\n  \r\n但是还是一样。'
  const a = planSegments(root, 'demo', text, 1.2)
  const b = planSegments(root, 'demo', text, 1.2, 0.45)
  const c = planSegments(root, 'demo', text.replace('一样', '没变'), 1.2)
  assert.deepEqual(a.parts.map(p => p.request.text), ['虽然我改了一个字，', '但是还是一样。'])
  assert.deepEqual(a.parts, b.parts)
  assert.equal(a.parts[0].path, c.parts[0].path)
  assert.notEqual(a.parts[1].path, c.parts[1].path)
  assert.notEqual(a.path, b.path)
  assert.throws(() => planSegments(root, 'demo', text, 1.2, -1))
  assert.throws(() => planSegments(root, 'demo', '一段\n话', 1.2), /空行/)
})

it('按实际发声位置修剪接缝，同步偏移句和词的时间戳', (t) => {
  const { root } = fixture(t)
  const plan = planSegments(root, 'demo', '你好\n\n你好', 1.2)
  const path = plan.parts[0].path
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-f',
    'lavfi',
    '-i',
    'sine=duration=0.4:sample_rate=32000',
    '-af',
    'adelay=300:all=1,apad=pad_dur=0.2',
    '-f',
    'wav',
    path,
  ])
  const sentences = parseSubtitles([
    {
      ...segment,
      time_end: 900,
      timestamped_words: [
        { word: '你', time_begin: 0, time_end: 100 },
        { word: '好', time_begin: 100, time_end: 900 },
      ],
    },
  ])
  writeFileSync(`${path}.json`, JSON.stringify({ sentences, characters: 4 }))
  joinSegments(plan)
  const merged = JSON.parse(readFileSync(`${plan.path}.json`, 'utf8'))
  assert.equal(merged.gap, 0.28)
  assert.equal(merged.sentences.length, 2)
  assert.equal(merged.sentences[0].end_time, 760)
  assert.equal(merged.sentences[1].begin_time, 920)
  assert.equal(merged.sentences[1].end_time, 1580)
  assert(merged.sentences[1].words[0].end_time > merged.sentences[1].words[0].begin_time)
  assert(Math.abs(voiceSeconds(plan.path) - 1.58) < 0.001)
})
