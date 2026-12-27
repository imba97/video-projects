import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { it } from 'node:test'
import { Bailian, models } from '../voice/bailian.ts'

it('百炼通过内联样本为每个模型创建音色，按返回的 ID 查询后解码流式 PCM', async () => {
  for (const model of models) {
    const service = new Bailian('fixture', async (url, init) => {
      const { input, model: target } = JSON.parse(String(init?.body))
      if (input.action === 'create_voice') {
        assert.equal(target, 'voice-enrollment')
        assert.equal(input.audio, 'data:audio/wav;base64,QUJD')
        assert.equal(input.target_model, model)
        return Response.json({
          output: { voice_id: 'demo' },
        })
      }
      if (input.action === 'query_voice') {
        assert.equal(input.voice_id, 'demo')
        return Response.json({
          output: { status: 'OK' },
        })
      }
      assert.match(String(url), /SpeechSynthesizer$/)
      assert.equal(target, model)
      assert.equal(input.voice, 'demo')
      assert.equal(input.word_timestamp_enabled, true)
      assert.equal(input.format, 'pcm')
      assert.equal(input.rate, 1.4)
      assert.equal(input.text, '好')
      assert(!input.audio)
      assert.equal(new Headers(init?.headers).get('X-DashScope-SSE'), 'enable')
      return new Response([
        'event:result',
        'data:{"output":{"audio":{"data":"AQI="}}}',
        '',
        'data: {"output":{"audio":{"data":"AwQ="}}}',
        'data:{"output":{"type":"sentence-end","sentence":{"index":0}}}',
        'data:{"output":{"finish_reason":"stop"},"usage":{"characters":2}}',
      ].join('\r\n'))
    })
    const id = await service.create(model, Buffer.from('ABC'))
    await service.waitForVoice(id)
    const audio = await service.synthesize(model, id, '好', 1.4)
    assert.deepEqual(audio.pcm, Buffer.from([1, 2, 3, 4]))
    assert.equal(audio.characters, 2)
    assert.deepEqual(audio.sentences, [
      { index: 0 },
    ])
  }
})

it('语音流截断或被拒绝时停止，不把响应中的敏感信息写入错误', async () => {
  for (const response of [
    new Response('data:{"output":{"audio":{"data":"AQI="}}}'),
    new Response('data:{"code":"InvalidApiKey","message":"private"}'),
    new Response('private', { status: 403 }),
  ]) {
    const service = new Bailian('private', async () => response)
    await assert.rejects(service.synthesize(models[0], 'demo', '测试', 1), (e: Error) => !e.message.includes('private'))
  }
})
