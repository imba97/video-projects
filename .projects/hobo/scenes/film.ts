import { registerScenes } from '../../tools/render/playback.ts'
import { deploy } from './deploy.ts'
import { intro } from './intro.ts'
import { sign } from './sign.ts'

registerScenes([intro, deploy, sign])
