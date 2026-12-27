import type { Command } from 'commander'
import type { Model } from './bailian.ts'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { parseEnv } from 'node:util'
import { readJson, readText, safePath, writeJson } from '../files.ts'
import { voiceSeconds } from '../render/media.ts'
import { checkReference, convert, measure } from './audio.ts'
import { Bailian, models } from './bailian.ts'
import { interpreter, localVoice } from './local.ts'
import { pullVoiceEnv } from './pull.ts'
import { session } from './session.ts'

const root = resolve(import.meta.dirname, '../../..')
const base = join(root, '.projects/library/tmp/voice-blind-test')
const runtime = join(base, 'runtime')
const file = (name: string) => join(base, 'private', name)
const sample = file('reference.wav')
const human = file('human.wav')
const baseline = file('baseline.wav')
const local = 'Qwen3-TTS-12Hz-0.6B-Base'

export const narration = { model: 'cosyvoice-v3.5-flash', rate: 1.2 } as const

function setting(name: string) {
  const env = join(root, '.env')
  return (existsSync(env) && parseEnv(readText(env))[name]?.trim()) || process.env[name]?.trim()
}

function key() {
  return setting('DASHSCOPE_API_KEY')
}

function fingerprint(data: string | Uint8Array) {
  return createHash('sha256').update(data).digest('hex').slice(0, 24)
}

async function speak(input: string, options: { rate?: string, confirm?: boolean }) {
  const { model } = narration
  const rate = Number(options.rate ?? narration.rate)
  if (!Number.isFinite(rate) || rate < 0.5 || rate > 2)
    throw new Error('语速应为 0.5～2 倍')
  if (!input.endsWith('.txt'))
    throw new Error('请选择只含待朗读文字的 .txt 文件')
  const source = safePath(join(root, '.projects'), input.replaceAll('\\', '/').replace(/^\.projects\//, ''))
  const text = readText(source).trim().replaceAll('\n', '')
  if (!text)
    throw new Error('口播稿为空')
  const voice = setting('COSYVOICE_VOICE_ID')
  if (!voice?.startsWith(`${model}-`))
    throw new Error('请在 .env 配置本人的 CosyVoice 3.5 Flash 音色 COSYVOICE_VOICE_ID')
  const id = fingerprint(JSON.stringify({ model, voice, rate, text }))
  const path = join(dirname(source), `flash-${rate}-${id}.wav`)
  console.log(model, `${rate} 倍`, `${text.length} 字符`, path)
  if (existsSync(path) && existsSync(`${path}.json`)) {
    console.log('复用已有配音', measure(path))
    return
  }
  if (!options.confirm) {
    console.log('未联网，使用 --confirm 提交口播文字并按量计费')
    return
  }
  const token = key()
  if (!token)
    throw new Error('请填写根目录 .env 的 DASHSCOPE_API_KEY')
  const service = new Bailian(token)
  await service.waitForVoice(voice)
  const { pcm, characters, sentences } = await service.synthesize(model, voice, text, rate)
  writeJson(`${path}.json`, { model, rate, characters, sentences })
  convert(pcm, path)
  console.log('合成完成', {
    characters,
    ...measure(path),
  })
}

function inputs() {
  checkReference(sample)
  const transcript = readText(file('reference.txt')).trim()
  const paragraphs = readText(file('target.txt')).trim().split(/\n+/).map(s => s.trim()).filter(Boolean)
  if (!transcript || !paragraphs.length || paragraphs.join('').length > 1200)
    throw new Error('请提供参考录音逐字稿和不超过 1200 字的测试文稿')
  const audio = readFileSync(sample)
  const speaker = fingerprint(audio)
  return {
    transcript,
    paragraphs,
    audio,
    speaker,
  }
}

function rateFor(model: Model) {
  const rate = readJson<Partial<Record<Model, number>>>(file('rate.json'), {})[model] ?? 1.4
  if (!Number.isFinite(rate) || rate < 0.5 || rate > 2)
    throw new Error(`${model} 语速超出范围`)
  return rate
}

function takes(job: ReturnType<typeof inputs>) {
  const { speaker, transcript, paragraphs } = job
  const localId = fingerprint(JSON.stringify({
    local,
    speaker,
    transcript,
    paragraphs,
  }))
  const cloud = models.map((name) => {
    const rate = rateFor(name)
    const id = fingerprint(JSON.stringify({ speaker, name, paragraphs, rate }))
    return {
      name,
      rate,
      path: file(`cache/${id}.wav`),
    }
  })
  return {
    offline: {
      name: local,
      path: file(`cache/${localId}.wav`),
    },
    cloud,
  }
}

async function generateCloud(selected: string[], consent: boolean) {
  if (!consent || selected.some(name => !models.includes(name as Model)))
    throw new Error('核对上传样本与报价后使用 --confirm，模型名需在清单内')
  const token = key()
  if (!token)
    throw new Error('请填写根目录 .env 的 DASHSCOPE_API_KEY')
  const job = inputs()
  const service = new Bailian(token)
  for (const { name, rate, path } of takes(job).cloud) {
    if (selected.length && !selected.includes(name))
      continue
    if (existsSync(path)) {
      console.log(`${name} 复用已有音频`)
      continue
    }
    const record = file(`voices/${job.speaker}-${name}.json`)
    let { voice } = readJson<{ voice?: string }>(record, {})
    if (!voice) {
      voice = await service.create(name, job.audio)
      writeJson(record, { voice })
    }
    await service.waitForVoice(voice)
    const result = await service.synthesize(name, voice, job.paragraphs.join(''), rate)
    writeJson(`${path}.json`, { characters: result.characters, sentences: result.sentences, rate })
    convert(result.pcm, path)
    console.log(name, measure(path))
  }
}

export function registerVoice(cli: Command) {
  const voice = cli.command('voice').description('个人视频配音与本地声音盲测')
  voice.command('pull')
    .description('从 ix env 的 ai 和 video-projects 分组补齐本机配音配置')
    .action(() => {
      const added = pullVoiceEnv(root, narration.model)
      console.log(added.length
        ? `已补齐 ${added.join('、')}`
        : '配音配置与 ix env 一致')
    })
  voice.command('speak <file>')
    .description('用本人 CosyVoice 3.5 Flash 音色朗读 .projects 下的纯文本，默认仅检查')
    .option('--rate <number>', '本次语速倍率')
    .option('--confirm', '发送文字并生成配音与字级时间戳')
    .action(speak)
  voice.command('cut <role> <filename> <start> <end>')
    .description('按起止秒数从 inbox 提取 reference 克隆样本或 human 真人对照')
    .action((role, filename, start, end) => {
      if (!['reference', 'human'].includes(role))
        throw new Error('用途仅支持 reference 或 human')
      const source = safePath(join(base, 'inbox'), filename)
      const destination = role === 'reference'
        ? sample
        : human
      const from = Number(start)
      const to = Number(end)
      const duration = to - from
      if (!Number.isFinite(duration) || from < 0 || duration <= 0 || to > voiceSeconds(source))
        throw new Error('请检查起止秒数')
      if (role === 'reference' && (duration < 10 || duration > 20))
        throw new Error('克隆样本请选取 10～20 秒')
      if (existsSync(destination))
        throw new Error(`请先确认并另存已有录音 ${destination}`)
      convert(source, destination, [
        '-ss',
        String(from),
        '-t',
        String(duration),
      ])
      console.log(destination, measure(destination))
    })
  voice.command('check').action(() => {
    console.log('个人视频默认配音', narration.model, narration.rate, setting('COSYVOICE_VOICE_ID')?.startsWith(`${narration.model}-`)
      ? '已配置音色'
      : '待配置音色')
    console.log('百炼密钥', key()
      ? '已填写，未联网验证'
      : '待填写')
    for (const path of [
      interpreter(runtime),
      join(runtime, 'model/model.safetensors'),
      join(runtime, 'model/speech_tokenizer/model.safetensors'),
      file('target.txt'),
      file('reference.txt'),
      sample,
      human,
      baseline,
    ]) {
      console.log(existsSync(path)
        ? '✓'
        : '待准备', path)
    }
    if (existsSync(sample))
      console.log('克隆样本', checkReference(sample))
    if (existsSync(sample) && existsSync(file('reference.txt'))) {
      const { offline, cloud } = takes(inputs())
      for (const t of [offline, ...cloud]) {
        if (existsSync(t.path))
          console.log(t.name, measure(t.path))
      }
    }
  })
  voice.command('local').description('只使用本机的 Qwen3-TTS').action(() => {
    const job = inputs()
    const { offline } = takes(job)
    if (!existsSync(offline.path)) {
      mkdirSync(file('cache'), { recursive: true })
      localVoice(runtime, sample, job.transcript, job.paragraphs, `${offline.path}.part`)
      measure(`${offline.path}.part`)
      renameSync(`${offline.path}.part`, offline.path)
    }
    console.log(local, measure(offline.path))
  })
  voice.command('cloud [models...]').description('向百炼发送 reference.wav 与 target.txt，可能扣费').option('--confirm', '确认上传并生成').action((names, opts) => generateCloud(names, opts.confirm))
  voice.command('build').description('随机排列五个样本，生成离线评分页').action(() => {
    const { offline, cloud } = takes(inputs())
    const recordings = [
      { name: '花生精准自然版', path: baseline },
      offline,
      ...cloud.map(t => ({
        ...t,
        characters: readJson<{ characters?: number }>(`${t.path}.json`, {}).characters,
      })),
    ]
    for (const t of recordings)
      console.log(t.name, voiceSeconds(t.path).toFixed(1), '秒')
    console.log(session(base, human, recordings))
  })
}
