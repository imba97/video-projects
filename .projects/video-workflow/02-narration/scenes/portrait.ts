import { blue, box, dot, ink, label, paper, wrap } from '../../01-intro/scenes/kit.ts'
import { lead, microphone, subject } from './symbol.ts'
import './jacket.ts'

export function portrait() {
  const [back, front] = document.querySelectorAll('canvas')
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1440
  const c = canvas.getContext('2d')!
  box(c, 0, 0, 1080, 1440, paper)
  for (let y = 0; y < 1215; y += 44) {
    for (let x = 12; x < 1080; x += 44)
      dot(c, x, y, 2.8, '#c4d5f2')
  }
  // 仅复用系列时间线与期号，标题和图形按竖图尺寸重排。
  c.drawImage(back, 420, 814, 1080, 266, 0, 1174, 1080, 266)
  c.drawImage(front, 333, 90, 730, 117, 175, 61, 730, 117)
  wrap(c, () => microphone(c), 540, 468, 0.84)
  label(c, lead, 540, 853, 166, ink, 'center', 894, 'Noto Sans CJK SC', 800)
  label(c, subject, 540, 1055, 208, blue, 'center', 894, 'Noto Sans CJK SC', 800)
  return canvas.toDataURL()
}
