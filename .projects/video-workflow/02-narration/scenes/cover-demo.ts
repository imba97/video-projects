import type { Draw } from '../../01-intro/scenes/kit.ts'
import { bg, go, mix, pop, wrap } from '../../01-intro/scenes/kit.ts'

const draw: Draw = (c, { time: t, actions, images }) => {
  const pair = actions.pair ?? 2.9
  const split = go(t, pair, 0.86)
  const enter = go(t, pair + 0.14, 0.78)
  bg(c, t, true)
  c.imageSmoothingQuality = 'high'
  const scale = mix(1408, 1120, split) / 1920 * (0.93 + 0.07 * pop(t, 0, 0.7))
  wrap(c, () => {
    c.drawImage(images.wide, -960, -540, 1920, 1080)
  }, mix(960, 655, split), 486, scale)
  wrap(c, () => {
    c.drawImage(images.tall, -540, -720, 1080, 1440)
  }, mix(2090, 1550, enter), 486, 0.52, enter)
}
export default draw
