import type { Frame } from '../../01-intro/scenes/kit.ts'
import type { timeline } from './voice-clock.ts'
import { bg } from '../../01-intro/scenes/kit.ts'
import { subtitle } from '../../../tools/render/components/graphics.ts'
import { blind } from './blind.ts'
import cover from './cover-demo.ts'
import { edit } from './edit.ts'
import { finish } from './finish.ts'
import { setLevels } from './graphics.ts'
import opening from './opening.ts'
import { speech } from './speech.ts'

const canvas = document.createElement('canvas')
canvas.width = 1920
canvas.height = 1080
const c = canvas.getContext('2d', { alpha: false })!
const images: Record<string, HTMLImageElement> = {}
interface Input { clipStarts: number[], imgs: Record<string, string>, actions: Record<string, number>, levels: number[], peaks: number[], timeline: typeof timeline }
let data: Input
export async function init(s: Input) {
  data = s
  setLevels(s.levels, s.timeline.shots.map(x => x.startMs).concat(s.clipStarts))
  for (const [key, src] of Object.entries(s.imgs)) {
    const image = new Image()
    image.src = src
    await image.decode()
    images[key] = image
  }
}
export function frame(id: number, index: number, proof: boolean) {
  c.reset()
  c.imageSmoothingQuality = 'high'
  const ms = (index + 0.5) * 1000 / 30
  const shot = data.timeline.shots[id - 1]
  const caption = data.timeline.cues.find(x => ms >= x.startMs && ms < x.endMs)?.text ?? ''
  const t = (ms - shot.startMs) / 1000
  const duration = (shot.endMs - shot.startMs) / 1000
  const s: Frame = {
    frame: index,
    fps: 30,
    time: t,
    progress: t / duration,
    duration,
    actions: data.actions,
    images,
    caption,
    lines: [],
    props: { peaks: data.peaks },
  }
  bg(c, ms / 1000)
  if (id <= 4) {
    opening(c, { ...s, time: ms / 1000 })
  }
  else if (id <= 12) {
    blind(c, id, t, images)
  }
  else if (id <= 24) {
    speech(c, id, t)
  }
  else if (id <= 31) {
    edit(c, id, t)
  }
  else if (id === 37) {
    cover(c, {
      ...s,
      actions: { pair: 2.452 },
    })
  }
  else {
    finish(c, id, t, images)
  }
  subtitle(c, caption)
  if (proof) {
    const small = document.createElement('canvas')
    small.width = 448
    small.height = 252
    small.getContext('2d')!.drawImage(canvas, 0, 0, 448, 252)
    return small.toDataURL('image/jpeg', 0.92).split(',')[1]
  }
  return canvas.toDataURL('image/jpeg', 0.96).split(',')[1]
}
