import { wrap } from '../../01-intro/scenes/kit.ts'
import { jacket } from '../../01-intro/scenes/series-cover.ts'
import { episode, lead, microphone, subject } from './symbol.ts'

jacket({
  episode,
  lead,
  subject,
  symbol: c => wrap(c, () => microphone(c), 24, 95, 1.04),
})
