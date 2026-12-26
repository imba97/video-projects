import type { PlayerRef } from '@remotion/player'
import type { Segment } from './timeline.ts'
import { Player } from '@remotion/player'
import { createElement as h, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Html5Audio, useCurrentFrame } from 'remotion'
import { loadImages, paint } from './frame.ts'

declare global {
  interface Window {
    filmPreview: { scenes: Segment[], src: string, width: number, height: number }
  }
}

async function mount() {
  const { scenes, src, width, height } = window.filmPreview
  const last = scenes.at(-1)!
  const durationInFrames = last.first + last.frames
  const images = await Promise.all(scenes.map(loadImages))

  function Movie() {
    const canvas = useRef<HTMLCanvasElement>(null)
    const frame = useCurrentFrame()
    useLayoutEffect(() => {
      const i = scenes.findLastIndex(shot => frame >= shot.first)
      const shot = scenes[i]
      paint(canvas.current!, shot, frame - shot.first, images[i])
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
