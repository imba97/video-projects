import type { PlayerRef } from '@remotion/player'
import type { Segment } from './timeline.ts'
import { Player } from '@remotion/player'
import { createElement as h, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Html5Audio, useCurrentFrame } from 'remotion'
import { paint } from './frame.ts'
import { imageWindow } from './image-window.ts'

declare global {
  interface Window {
    filmPreview: { scenes: Segment[], images: Record<string, string>, src: string, width: number, height: number }
  }
}

async function mount() {
  const { scenes, src, width, height } = window.filmPreview
  const last = scenes.at(-1)!
  const durationInFrames = last.first + last.frames
  const images = imageWindow(scenes, window.filmPreview.images)
  await images(0)

  function Movie() {
    const canvas = useRef<HTMLCanvasElement>(null)
    const frame = useCurrentFrame()
    useLayoutEffect(() => {
      const i = scenes.findLastIndex(shot => frame >= shot.first)
      const shot = scenes[i]
      let obsolete = false
      const surface = canvas.current!
      images(i).then((ready) => {
        if (!obsolete)
          paint(surface, shot, frame - shot.first, ready)
      }).catch((error: Error) => {
        if (!obsolete) {
          const ctx = surface.getContext('2d')!
          ctx.reset()
          ctx.font = '24px sans-serif'
          ctx.fillStyle = '#e94e43'
          ctx.fillText(`${shot.id} · ${error.message}`, 24, 50)
        }
      })
      return () => {
        obsolete = true
      }
    }, [frame])
    return h('div', null, h('canvas', { width, height, ref: canvas }), h(Html5Audio, { src }))
  }

  function Review() {
    const player = useRef<PlayerRef>(null)
    const jump = (frame: number) => player.current?.seekTo(Math.max(0, Math.min(durationInFrames - 1, frame)))
    const step = (n: number) => {
      player.current?.pause()
      jump((player.current?.getCurrentFrame() ?? 0) + n)
    }
    return h('main', null, h('header', null, h('strong', null, '分镜预览'), `${width} × ${height}  ·  ${last.fps} fps  ·  ${scenes.length} 镜`), h(Player, {
      ref: player,
      component: Movie,
      compositionWidth: width,
      compositionHeight: height,
      durationInFrames,
      fps: last.fps,
      controls: true,
      clickToPlay: true,
      style: { width: '100%' },
    }), h('nav', null, h('button', {
      onClick: () => step(-1),
    }, '上一帧'), h('button', {
      onClick: () => step(1),
    }, '下一帧'), ...scenes.map(s => h('button', {
      key: s.id,
      onClick: () => jump(s.first),
      title: s.cues[0]?.text ?? s.id,
    }, s.id))))
  }
  createRoot(document.getElementById('preview')!).render(h(Review))
}
mount().catch((error: Error) => {
  document.getElementById('preview')!.textContent = error.message
})
