import type { Layer } from '../../tools/render/video.ts'
import { mkdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { renderLandscape } from '../../tools/render/video.ts'
import { timing } from './timing.ts'

export type { Layer }
export const root = join(import.meta.dirname, '../../../projects/flash-debug')
export const num = (i: number) => String(i).padStart(2, '0')
export function work(i: number) {
  const dir = join(import.meta.dirname, '../.cache/render', num(i))
  mkdirSync(dir, { recursive: true })
  return dir
}
export function output(i: number) {
  return join(work(i), `FD-140-${num(i)}.mp4`)
}

export const violet = '#b6a0ff'
export const mint = '#64efbf'
export const white = '#f5f4fc'
export const gray = '#acb1c9'
export const peach = '#ff997b'
export const mono = 'Consolas'
export const face = 'Microsoft YaHei'
export const stroke = '#36354b'
export const dark = '#101019'
export const panel = '#1b1b2a'

const images = {
  avatar: process.env.IMBA97_AVATAR || join(homedir(), 'OneDrive/图片/头像/2.png'),
  logo: join(root, '图片/04-Inspector图标.png'),
  logs: join(root, '图片/05-实测-商品列表日志.png'),
}
function picData(name: keyof typeof images) {
  return `data:image/png;base64,${readFileSync(images[name]).toString('base64')}`
}
export function pic(name: keyof typeof images, x: number, y: number, w: number, h = w) {
  return `<image x="${x}" y="${y}" width="${w}" height="${h}" xlink:href="${picData(name)}"/>`
}
export function box(x: number, y: number, w: number, h: number, fill = panel, r = 22, line = 'none', sw = 2) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" stroke="${line}" stroke-width="${sw}"/>`
}
export function dot(x: number, y: number, r: number, c: string) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
}
export function path(d: string, c = violet, sw = 5, fill = 'none') {
  return `<path d="${d}" stroke-linecap="round" stroke-linejoin="round" stroke="${c}" stroke-width="${sw}" fill="${fill}"/>`
}
export function label(x: number, y: number, s: string, size = 48, c = white, anchor = 'start', font = face, bold = true) {
  return `<text x="${x}" y="${y}" fill="${c}" font-family="${font}" font-size="${size}" text-anchor="${anchor}" font-weight="${bold ? 700 : 400}">${s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</text>`
}
export const mid = (y: number, s: string, size = 48, c = white, x = 960, font = face) => label(x, y, s, size, c, 'middle', font)
export const code = (x: number, y: number, s: string, size = 48, c = white) => label(x, y, s, size, c, 'start', mono)
export function arrow(x: number, y: number, w: number, c = mint) {
  return path(`M${x} ${y}h${w}m-18 -18l18 18 -18 18`, c, 6)
}
export function group(x: number, y: number, s: number, inside: string) {
  return `<g transform="translate(${x},${y}) scale(${s})">${inside}</g>`
}
export function bg(dotRadius = 1.6, dotColor = '#2a293a') {
  let g = ''
  for (let x = 0; x < 1920; x += 48) {
    for (let y = 0; y < 1080; y += 48)
      g += dot(x, y, dotRadius, dotColor)
  }
  return `<defs><radialGradient id="bg" cx="70%" cy="0%" r="85%"><stop stop-color="#211e38"/><stop offset="1" stop-color="#0e0e16"/></radialGradient></defs>${
    box(0, 0, 1920, 1080, 'url(#bg)', 0)}${g}`
}
export function mast(chapter: string, detail = '') {
  return pic('logo', 82, 51, 74) + label(178, 103, chapter, 38, white) + label(1820, 102, detail, 35, violet, 'end')
    + path('M100 154H1820', stroke, 2) + path('M100 154H258', violet, 5)
}

export async function render(i: number, base: string, layers: Layer[], demo = false) {
  const { seconds, speed } = timing(i)
  await renderLandscape({
    dir: work(i),
    output: output(i),
    seconds,
    background: bg() + base,
    layers: layers.map(([start, art, end]) => [
      start / speed,
      art,
      end === undefined
        ? undefined
        : end / speed,
    ]),
    riseTime: 0.32 / speed,
    footage: demo
      ? { file: 'recording.mp4', x: 96, y: 186 }
      : undefined,
  })
}
