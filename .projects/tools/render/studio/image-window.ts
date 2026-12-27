import type { Segment } from './timeline.ts'

async function decode(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

// 只持有当前镜和下一镜的解码对象。快速跳转时由调用方丢弃过期帧。
export function imageWindow(scenes: Pick<Segment, 'assets'>[], sources: Record<string, string>, load = decode) {
  const cache = new Map<string, Promise<HTMLImageElement>>()
  let index = -1
  let active: Promise<Record<string, HTMLImageElement>>
  function fetchImage(id: string) {
    const known = cache.get(id)
    if (known)
      return known
    const pending = load(sources[id])
    cache.set(id, pending)
    return pending
  }
  return (i: number) => {
    if (index === i)
      return active
    index = i
    const assets = scenes[i].assets
    const next = Object.values(scenes[i + 1]?.assets ?? {})
    const keep = new Set([
      ...Object.values(assets),
      ...next,
    ])
    for (const key of cache.keys()) {
      if (!keep.has(key))
        cache.delete(key)
    }
    active = Promise.all(Object.entries(assets).map(async ([key, id]) => [key, await fetchImage(id)] as const)).then(entries => Object.fromEntries(entries))
    for (const id of next) {
      const pending = fetchImage(id)
      pending.catch(() => {
        if (cache.get(id) === pending)
          cache.delete(id)
      })
    }
    return active
  }
}
