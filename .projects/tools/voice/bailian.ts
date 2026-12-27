import { Buffer } from 'node:buffer'
import { createInterface } from 'node:readline'
import { Readable } from 'node:stream'
import { setTimeout as delay } from 'node:timers/promises'

export const models = ['qwen-audio-3.1-tts-plus', 'cosyvoice-v3.5-plus', 'cosyvoice-v3.5-flash'] as const
export type Model = typeof models[number]

interface Result {
  code?: string
  request_id?: string
  output?: {
    voice_id?: string
    status?: string
    audio?: { data?: string }
    sentence?: unknown
    type?: string
    finish_reason?: string
  }
  usage?: { characters?: number }
}

function check(result: Result) {
  if (result.code || !result.output)
    throw new Error(`百炼请求失败 ${result.code ?? '无输出'} · 请求编号 ${result.request_id ?? '未知'}`)
  return result.output
}

export class Bailian {
  constructor(private key: string, private send = fetch) {}

  private async request(path: string, model: string, input: object, stream = false) {
    const response = await this.send(`https://dashscope.aliyuncs.com/api/v1/services/audio/tts/${path}`, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(180000),
      headers: {
        'Authorization': `Bearer ${this.key}`,
        'Content-Type': 'application/json',
        ...(stream
          ? { 'X-DashScope-SSE': 'enable' }
          : {}),
      },
      body: JSON.stringify({ model, input }),
    })
    if (!response.ok || !response.body)
      throw new Error(`百炼 ${path} HTTP ${response.status}，请检查北京地域、密钥与模型权限`)
    return response
  }

  private async enroll(input: object) {
    const response = await this.request('customization', 'voice-enrollment', input)
    return check(await response.json() as Result)
  }

  async create(model: Model, sample: Buffer) {
    const result = await this.enroll({
      action: 'create_voice',
      target_model: model,
      prefix: 'listen',
      audio: `data:audio/wav;base64,${sample.toString('base64')}`,
      language_hints: ['zh'],
    })
    if (!result.voice_id)
      throw new Error('未收到音色 ID，重试前先检查百炼音色列表')
    return result.voice_id
  }

  async waitForVoice(id: string) {
    for (let i = 0; i < 40; i++) {
      const { status } = await this.enroll({ action: 'query_voice', voice_id: id })
      if (status === 'OK')
        return
      if (status !== 'DEPLOYING')
        throw new Error(`音色状态异常 ${status}`)
      await delay(3000)
    }
    throw new Error('音色仍在审核，稍后重试将复用该音色')
  }

  async synthesize(model: Model, voice: string, text: string, rate: number) {
    const response = await this.request('SpeechSynthesizer', model, {
      text,
      voice,
      rate,
      format: 'pcm',
      sample_rate: 24000,
      word_timestamp_enabled: true,
    }, true)
    const lines = createInterface({
      input: Readable.from(response.body!),
      crlfDelay: Infinity,
    })
    const audio: Buffer[] = []
    const sentences: unknown[] = []
    let completed = false
    let characters: number | undefined
    for await (const line of lines) {
      if (!line.startsWith('data:'))
        continue
      const data = line.slice(5).trim()
      if (!data || data === '[DONE]')
        continue
      const event = JSON.parse(data) as Result
      const output = check(event)
      if (output.audio?.data)
        audio.push(Buffer.from(output.audio.data, 'base64'))
      if (output.type === 'sentence-end')
        sentences.push(output.sentence)
      if (output.finish_reason === 'stop') {
        completed = true
        characters = event.usage?.characters
      }
    }
    const pcm = Buffer.concat(audio)
    if (!completed || !pcm.length || pcm.length % 2)
      throw new Error('百炼音频流不完整，未写入缓存')
    return { pcm, sentences, characters }
  }
}
