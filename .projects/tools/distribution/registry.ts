import type { PublishingAdapter } from './types.ts'
import { bilibili, douyin } from './adapters/index.ts'

export const adapters: PublishingAdapter[] = [bilibili, douyin]

export function platform(id: string) {
  const adapter = adapters.find(a => a.id === id)
  if (!adapter)
    throw new Error(`暂不支持 ${id}，可选平台 ${adapters.map(a => a.id).join(', ')}`)
  return adapter
}

export { platform as publishingPlatform }
