import type { Plan } from './plan.ts'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { writeText } from '../../files.ts'
import { bundle, rendererFile } from './plan.ts'
import { profiles } from './timeline.ts'

const audioFormats: Record<string, string> = {
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.flac': 'audio/flac',
  '.ogg': 'audio/ogg',
}

export function playerDocument(script: string) {
  // 防止字幕、终端输出或源码中的 HTML 片段提前闭合脚本。
  const code = script.replace(/<\/script/gi, match => `<\\/${match.slice(2)}`).replaceAll('<!--', '\\x3c!--')
  return `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:">
<title>本地分镜预览</title>
<style>
body{margin:0;background:#101523;color:#d5dbe9;font:16px system-ui,sans-serif}
main{width:min(96vw,143vh,1440px);margin:auto}
header,nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:16px 0}
header{justify-content:space-between;color:#acbbcf}
strong{font-size:20px;color:white}
nav button{color:#e6efff;font:inherit;cursor:pointer;background:#202c40;border:1px solid #384960;border-radius:8px;padding:8px 14px}
nav button:hover,nav button:focus-visible{color:#101523;background:#bafa90}
</style>
<div id="preview">正在准备本地画面…</div>
<script>${code}</script></html>`
}

export async function preview(plan: Plan) {
  const type = audioFormats[extname(plan.voice).toLowerCase()]
  assert(type, '浏览器预览需要 M4A、MP3、WAV、FLAC 或 OGG')
  const src = `data:${type};base64,${readFileSync(plan.voice).toString('base64')}`
  const data = JSON.stringify({
    src,
    ...profiles[plan.profile],
    scenes: plan.scenes,
    images: plan.images,
  })
  const script = [
    'window.painters={};',
    ...plan.scripts.values(),
    `window.filmPreview=${data};`,
    await bundle(rendererFile('player')),
  ].join('\n')
  const file = join(plan.directory, 'preview.html')
  writeText(file, playerDocument(script))
  console.log('本机交互预览（内含未发布素材，请勿外发）', file)
}
