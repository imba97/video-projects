import { subtitle } from '../../../tools/render/components/graphics.ts'
import draw from './cover-demo.ts'
import opening from './opening.ts'

const canvas = document.createElement('canvas')
canvas.width = 1920
canvas.height = 1080
const ctx = canvas.getContext('2d', { alpha: false })!
const images: Record<string, HTMLImageElement> = {}
export async function load(sources: Record<string, string>) {
  for (const [key, src] of Object.entries(sources)) {
    const image = new Image()
    image.src = src
    await image.decode()
    images[key] = image
  }
}

export function sample(frame: number, caption: string, duration: number, audio?: { actions: Record<string, number>, peaks: number[] }) {
  ctx.reset()
  const paint = audio ? opening : draw
  paint(ctx, {
    frame,
    time: (frame + (audio ? 0.5 : 0)) / 30,
    fps: 30,
    duration,
    progress: frame / (duration * 30),
    actions: audio?.actions ?? {},
    props: { peaks: audio?.peaks },
    images,
    caption,
    lines: [],
  })
  subtitle(ctx, caption)
  return canvas.toDataURL('image/jpeg', 0.96).split(',')[1]
}
