import screenshot from '../../../projects/hobo/图片/01-Codex-SSH.png'
import { registerScenes } from '../../tools/render/playback.ts'
import { codexShot } from './codex.ts'
import { keyShot } from './keys.ts'

const screen = new Image()
screen.src = screenshot
registerScenes([
  codexShot(screen),
  keyShot,
])
const play = window.renderScene
window.renderScene = async (index, fps) => {
  await screen.decode()
  return play(index, fps)
}
