import type { Scene2D } from '@motion-canvas/2d'
import type { DescriptionOf } from '@motion-canvas/core'
import {
  Logger,
  PlaybackManager,
  PlaybackState,
  PlaybackStatus,
  SharedWebGLContext,
  Stage,
  Vector2,
} from '@motion-canvas/core'
import { ReadOnlyTimeEvents } from '@motion-canvas/core/lib/scenes/timeEvents/index.js'

declare global {
  interface Window {
    encodeFrame: (data: string) => Promise<void>
    renderScene: (index: number, fps: number) => Promise<number>
  }
}

export function registerScenes(scenes: DescriptionOf<Scene2D>[]) {
  window.renderScene = async (index, fps) => {
    const definition = scenes[index]
    const playback = new PlaybackManager()
    const logger = new Logger()
    logger.onLogged.subscribe((event) => {
      if (event.level === 'error')
        throw new Error(event.message)
    })
    const size = new Vector2(1920, 1080)
    // 与编辑器的 Renderer 一样，由场景构造函数初始化变量。离线渲染不需要热替换事件。
    const config = {
      ...definition,
      meta: definition.meta.clone(),
      name: `shot-${index}`,
      size,
      resolutionScale: 1,
      logger,
      playback: new PlaybackStatus(playback),
      timeEventsClass: ReadOnlyTimeEvents,
      sharedWebGLContext: new SharedWebGLContext(logger),
    }
    const Scene = definition.klass
    const scene = new Scene(config as unknown as ConstructorParameters<typeof Scene2D>[0])
    playback.setup([scene])
    playback.fps = fps
    playback.state = PlaybackState.Rendering
    await playback.recalculate()
    await playback.reset()
    const stage = new Stage()
    stage.configure({
      size,
      resolutionScale: 1,
      colorSpace: 'srgb',
      background: '#ffffff',
    })
    for (let frame = 0; frame < playback.duration; frame++) {
      await stage.render(scene, null)
      await window.encodeFrame(stage.finalBuffer.toDataURL('image/jpeg', 0.97))
      await playback.progress()
    }
    return playback.duration
  }
}
