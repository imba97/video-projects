import type { Segment } from './timeline.ts'
import { loadImages, paint } from './frame.ts'
import { profiles } from './profiles.ts'

declare global {
  interface Window {
    exportFrames: (shot: Segment, profile: keyof typeof profiles) => Promise<void>
  }
}

// 画面与交互预览共享相同的时钟和绘制函数。逐帧等待写入，避免无限缓存。
window.exportFrames = async (shot, profile) => {
  const { width, height } = profiles[profile]
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const images = await loadImages(shot)
  const format = profile === 'final'
    ? 'image/png'
    : 'image/jpeg'
  for (let frame = 0; frame < shot.frames; frame++) {
    paint(canvas, shot, frame, images)
    const body = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(data => data
        ? resolve(data)
        : reject(new Error('缺少帧数据')), format, 0.94)
    })
    // 传递原始字节，确保拦截器拿到完整帧，不依赖浏览器的 Blob 引用。
    const response = await fetch(`/frame/${frame}`, { method: 'POST', body: await body.arrayBuffer() })
    if (!response.ok)
      throw new Error(`编码器拒绝画面 ${shot.id} / ${frame}`)
  }
}
