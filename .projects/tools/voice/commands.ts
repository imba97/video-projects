import type { Command } from 'commander'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { readText, safePath } from '../files.ts'
import { voiceSeconds } from '../render/media.ts'
import { checkReference, convert, measure } from './audio.ts'
import { narration, speaker, voiceConfig } from './config.ts'
import { interpreter, localVoice } from './local.ts'
import { cached, generateSpeech, planSpeech } from './minimax.ts'
import { pullVoiceEnv } from './pull.ts'
import { joinSegments, planSegments } from './segments.ts'
import { session } from './session.ts'

const root = resolve(import.meta.dirname, '../../..')
const base = join(root, '.projects/library/tmp/voice-blind-test')
const runtime = join(base, 'runtime')
const file = (name: string) => join(base, 'private', name)
const sample = file('reference.wav')
const human = file('human.wav')
const local = 'Qwen3-TTS-12Hz-0.6B-Base'

function fingerprint(data: string | Uint8Array) {
  return createHash('sha256').update(data).digest('hex').slice(0, 24)
}

async function speak(input: string, options: { rate?: string, confirm?: boolean, split?: boolean, gap?: string }) {
  const config = voiceConfig(root)
  const voice = speaker(config)
  const rate = Number(options.rate ?? config.rate)
  if (!input.endsWith('.txt'))
    throw new Error('请选择只含待朗读文字的 .txt 文件')
  const source = safePath(join(root, '.projects'), input.replaceAll('\\', '/').replace(/^\.projects\//, ''))
  const draft = readText(source)
  if (options.split || options.gap !== undefined) {
    const job = planSegments(dirname(source), voice, draft, rate, Number(options.gap ?? 0.28))
    const pending = [
      ...new Map(job.parts.map(p => [p.path, p])).values(),
    ].filter(p => !cached(p.path))
    console.log(narration.model, `${rate} 倍，${job.parts.length} 段，段间 ${job.gap} 秒，待合成 ${pending.length} 段`, job.path)
    for (const [i, part] of job.parts.entries())
      console.log(i + 1, part.request.text.length, '字符', part.request.text.slice(0, 14), '…', part.request.text.slice(-12))
    if (existsSync(job.path) && existsSync(`${job.path}.json`)) {
      console.log('复用已有拼接', measure(job.path))
      return
    }
    if (!options.confirm) {
      console.log('未联网，使用 --confirm 生成缺少的段落并拼接')
      return
    }
    for (const part of pending) {
      if (!config.minimaxKey)
        throw new Error('请填写根目录 .env.ai 的 MINIMAX_VOICE_API_KEY')
      await generateSpeech(part, config.minimaxKey)
    }
    joinSegments(job)
    console.log('拼接完成', measure(job.path))
    return
  }
  const text = draft.trim().replaceAll('\n', '')
  const plan = planSpeech(dirname(source), voice, text, rate)
  console.log(narration.model, `${rate} 倍`, '自动情绪', `${text.length} 字符`, plan.path)
  if (cached(plan.path)) {
    console.log('复用已有配音', measure(plan.path))
    return
  }
  if (!options.confirm) {
    console.log('未联网，使用 --confirm 提交口播文字并按量计费')
    return
  }
  if (!config.minimaxKey)
    throw new Error('请填写根目录 .env.ai 的 MINIMAX_VOICE_API_KEY')
  await generateSpeech(plan, config.minimaxKey)
  console.log('合成完成', measure(plan.path))
}

function inputs() {
  checkReference(sample)
  const transcript = readText(file('reference.txt')).trim()
  const paragraphs = readText(file('target.txt')).trim().split(/\n+/).map(s => s.trim()).filter(Boolean)
  if (!transcript || !paragraphs.length || paragraphs.join('').length > 1200)
    throw new Error('请提供参考录音逐字稿和不超过 1200 字的测试文稿')
  const sampleId = fingerprint(readFileSync(sample))
  return {
    transcript,
    paragraphs,
    sampleId,
  }
}

function localTake(job: ReturnType<typeof inputs>) {
  const id = fingerprint(JSON.stringify({
    local,
    speaker: job.sampleId,
    transcript: job.transcript,
    paragraphs: job.paragraphs,
  }))
  return {
    name: local,
    path: file(`cache/${id}.wav`),
  }
}

const target = 'library/tmp/voice-blind-test/private/target.txt'

export function registerVoice(cli: Command) {
  const voice = cli.command('voice').description('个人视频配音与本地声音盲测')
  voice.command('pull')
    .description('从 ix env 的 ai 和 video-projects 分组补齐本机配音配置')
    .action(() => {
      const added = pullVoiceEnv(root)
      console.log(added.length
        ? `已补齐 ${added.join('、')}`
        : 'ix env 没有需要补齐的配音配置')
    })
  voice.command('speak <file>')
    .description('用本人 MiniMax Speech 2.8 HD 音色朗读 .projects 下的纯文本，默认仅检查')
    .option('--rate <number>', '本次语速倍率')
    .option('--split', '按空行分批朗读并合并音频和词级时间戳')
    .option('--gap <seconds>', '按空行分批并设置段间目标停顿，默认 0.28 秒')
    .option('--confirm', '发送文字并生成配音与词级时间戳')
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
    const config = voiceConfig(root)
    console.log('个人视频默认配音', narration.provider, narration.model, config.rate, '自动情绪')
    console.log('MiniMax', config.minimaxKey ? '密钥已填写' : '密钥待填写', config.minimaxVoiceId ? '已配置音色' : '待配置音色')
    speaker(config)
    if (!config.minimaxKey)
      throw new Error('请配置 MINIMAX_VOICE_API_KEY，使用开放平台钱包 Key')
    if (!Number.isFinite(config.rate) || config.rate < 0.5 || config.rate > 2)
      throw new Error('请检查 AI_VOICE_SPEED，应为 0.5～2 倍')
    console.log('仅检查本机配置，未联网验证。以下为可选盲测素材。')
    for (const path of [
      interpreter(runtime),
      join(runtime, 'model/model.safetensors'),
      join(runtime, 'model/speech_tokenizer/model.safetensors'),
      file('target.txt'),
      file('reference.txt'),
      sample,
      human,
    ]) {
      console.log(existsSync(path)
        ? '✓'
        : '待准备', path)
    }
    if (existsSync(sample))
      console.log('克隆样本', checkReference(sample))
  })
  voice.command('local').description('只使用本机的 Qwen3-TTS').action(() => {
    const job = inputs()
    const offline = localTake(job)
    if (!existsSync(offline.path)) {
      mkdirSync(file('cache'), { recursive: true })
      localVoice(runtime, sample, job.transcript, job.paragraphs, `${offline.path}.part`)
      measure(`${offline.path}.part`)
      renameSync(`${offline.path}.part`, offline.path)
    }
    console.log(local, measure(offline.path))
  })
  voice.command('cloud')
    .description('使用已激活的 MiniMax 音色朗读 target.txt，不上传录音')
    .option('--rate <number>', '本次语速倍率')
    .option('--confirm', '确认提交试听文字并按量计费')
    .action(opts => speak(target, opts))
  voice.command('build [samples...]')
    .description('随机排列 private 下的 WAV，未指定文件时对比本机模型与默认配音')
    .action((samples: string[]) => {
      const recordings = samples.map((name) => {
        if (!name.endsWith('.wav'))
          throw new Error('请选择 WAV 试听样本')
        return {
          name,
          path: safePath(file(''), name),
        }
      })
      if (!recordings.length) {
        const config = voiceConfig(root)
        const job = inputs()
        const plan = planSpeech(file(''), speaker(config), readText(file('target.txt')).trim().replaceAll('\n', ''), config.rate)
        recordings.push(localTake(job), { name: narration.model, path: plan.path })
      }
      if (new Set(recordings.map(t => t.path)).size < 2)
        throw new Error('请提供至少两份不同的试听样本')
      for (const t of recordings)
        voiceSeconds(t.path)
      console.log(session(base, human, recordings))
    })
}
