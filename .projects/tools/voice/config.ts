import { existsSync } from 'node:fs'
import process from 'node:process'
import { parseEnv } from 'node:util'
import { readText, safePath } from '../files.ts'

export const narration = { provider: 'minimax', model: 'speech-2.8-hd', rate: 1.2 } as const

export function voiceConfig(root: string, env = process.env) {
  function read(file: string) {
    const path = safePath(root, file)
    return existsSync(path)
      ? parseEnv(readText(path))
      : {}
  }
  const ai = read('.env.ai')
  const project = read('.env')
  const setting = (name: string) => project[name]?.trim() || env[name]?.trim()
  const key = (name: string) => ai[name]?.trim() || setting(name)
  return {
    provider: setting('AI_VOICE_PROVIDER') || narration.provider,
    model: setting('AI_VOICE_MODEL') || narration.model,
    rate: Number(setting('AI_VOICE_SPEED') || narration.rate),
    minimaxKey: key('MINIMAX_VOICE_API_KEY'),
    minimaxVoiceId: setting('MINIMAX_VOICE_ID'),
  }
}

export function speaker(config: ReturnType<typeof voiceConfig>) {
  if (config.provider !== narration.provider || config.model !== narration.model)
    throw new Error('请确认 AI_VOICE_PROVIDER=minimax 和 AI_VOICE_MODEL=speech-2.8-hd')
  if (!config.minimaxVoiceId)
    throw new Error('请在 .env 配置已激活的 MINIMAX_VOICE_ID')
  return config.minimaxVoiceId
}
