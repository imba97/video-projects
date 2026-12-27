import type { C } from './kit.ts'
import { blue, box, dot, fire, ink, line, white, wrap } from './kit.ts'
import { jacket } from './series-cover.ts'

function codeToVideo(c: C) {
  wrap(c, () => {
    box(c, -118, -85, 243, 185, ink, 27)
    box(c, -123, -96, 241, 181, white, 26, ink, 10)
    line(c, -119, -46, 113, -46, ink, 9)
    for (let i = 0; i < 3; i++)dot(c, -89 + i * 26, -71, 7, ink)
    c.strokeStyle = blue
    c.lineWidth = 15
    c.stroke(new Path2D('M-49 -6L-82 20L-49 46M8 -16L-15 58M44 -6L77 20L44 46'))
  }, -144, -49, 0.9, 1, -0.105)
  c.strokeStyle = ink
  c.lineWidth = 12
  c.stroke(new Path2D('M-159 72Q-142 132 -45 109M-85 85L-41 108L-69 143'))
  wrap(c, () => {
    box(c, -118, -80, 255, 190, ink, 36)
    box(c, -127, -93, 255, 190, blue, 36, ink, 10)
    c.fillStyle = white
    c.fill(new Path2D('M-32 -42Q-32 -55 -19 -48L56 -6Q68 1 56 9L-19 52Q-32 59 -32 44Z'))
  }, 135, 31, 0.98, 1, 0.1)
  line(c, 92, -117, 93, -154, fire, 14)
  line(c, 142, -109, 165, -153, fire, 14)
  line(c, 193, -97, 225, -116, fire, 14)
}
jacket({
  episode: '01',
  lead: '做一个',
  subject: '视频工作流',
  symbol: codeToVideo,
})
