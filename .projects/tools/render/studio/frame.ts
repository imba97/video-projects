import type { Segment } from './timeline.ts'
import { group, panel, subtitle, theme } from '../components/graphics.ts'

export interface Frame {
  frame: number
  fps: number
  time: number
  duration: number
  progress: number
  actions: Record<string, number>
  props: Record<string, unknown>
  images: Record<string, HTMLImageElement>
  caption: string
  lines: string[]
}

export type Draw = (context: CanvasRenderingContext2D, state: Frame) => void

declare global {
  interface Window {
    painters: Record<string, Draw>
  }
}

export function stateAt(shot: Segment, frame: number, images: Frame['images']): Frame {
  if (!Number.isInteger(frame) || frame < 0 || frame >= shot.frames)
    throw new Error(`帧号超出镜头 ${shot.id}`)
  const time = frame / shot.fps
  return {
    time,
    frame,
    images,
    fps: shot.fps,
    duration: shot.frames / shot.fps,
    progress: frame / Math.max(1, shot.frames - 1),
    actions: shot.actions,
    props: shot.props,
    caption: shot.cues.find(line => line.start <= time + 1e-8 && line.end > time + 1e-8)?.text ?? '',
    lines: shot.screens.findLast(screen => screen.at <= time + 1e-8)?.lines ?? [],
  }
}

export async function loadImages(shot: Segment) {
  const images: Frame['images'] = {}
  await Promise.all(Object.entries(shot.assets).map(async ([key, src]) => {
    const image = new Image()
    image.src = src
    await image.decode()
    images[key] = image
  }))
  await document.fonts.ready
  return images
}

export function paint(canvas: HTMLCanvasElement, shot: Segment, frame: number, images: Frame['images']) {
  const c = canvas.getContext('2d', { alpha: false })!
  const state = stateAt(shot, frame, images)
  c.reset()
  c.scale(canvas.width / 1920, canvas.height / 1080)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  panel(c, { x: 0, y: 0, w: 1920, h: 1080 }, theme.cream, '', 0)
  group(c, () => {
    const result: unknown = window.painters[shot.entry](c, state)
    if (result instanceof Promise)
      throw new TypeError('请在绘制前加载素材，画面函数需同步完成')
  })
  subtitle(c, state.caption)
}
