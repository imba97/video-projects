import type { Account, Manifest } from '../../types.ts'
import type { form } from './form.ts'
import { statSync } from 'node:fs'
import { relative, sep } from 'node:path'
import { safePath, writeText } from '../../../files.ts'

function escape(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function preview(dir: string, data: Manifest, user: Account, fields: ReturnType<typeof form>, meta: {
  duration: number
  width: number
  height: number
}) {
  const local = (file: string) => relative(dir, file).split(sep).map(encodeURIComponent).join('/')
  const file = safePath(dir, 'preview.html')
  const time = `${Math.floor(meta.duration / 60)}:${String(Math.floor(meta.duration % 60)).padStart(2, '0')}`
  const content = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src file:; media-src file:; style-src 'unsafe-inline'">
<title>抖音投稿预览 · ${escape(data.title)}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f5f7fa;color:#192031;font:16px/1.7 system-ui,"Microsoft YaHei",sans-serif}
main{max-width:1200px;margin:auto;padding:4vw}header{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 24px}
header strong{font-size:20px}small,dt,footer{color:#5c687e;font-size:14px}
article{display:grid;grid-template-columns:1.12fr 1fr;gap:32px;background:white;padding:32px;border-radius:20px;box-shadow:0 6px 24px #1a264609}
video{width:100%;aspect-ratio:16/9;border-radius:10px;background:#141723;display:block;margin-bottom:12px}
h1{font-size:25px;line-height:1.4;margin:6px 0 22px}p{white-space:pre-wrap;overflow-wrap:anywhere;margin:6px 0 12px}
.topics{color:#125cba;word-spacing:5px}dl{display:grid;grid-template-columns:85px 1fr;gap:10px;margin:24px 0 0;padding-top:18px;border-top:1px solid #e5e9f1}
dd{margin:0}b{color:#126650;background:#e1f6ef;border-radius:9px;padding:5px 11px;font-size:14px}
footer{margin-top:20px}@media(max-width:800px){article{grid-template-columns:1fr;padding:18px;gap:18px}header{flex-wrap:wrap}}
</style></head>
<body><main><header><strong>抖音 · 投稿预览</strong><b>素材已上传 · 未发布</b></header>
<article><section>
<video controls preload="none" poster="${local(data.cover)}" src="${local(data.video)}"></video>
<small>${time}&ensp; ${meta.width} × ${meta.height}&ensp; ${(statSync(data.video).size / 1e6).toFixed(1)} MB</small>
</section><section><small>作品标题</small><h1>${escape(data.title)}</h1>
<small>作品简介</small><p>${escape(data.description)}</p>
<p class="topics">${data.tags.map(t => `#${escape(t)}`).join(' ')}</p>
<dl><dt>投稿账号</dt><dd>${escape(user.name)}</dd>
<dt>发布设置</dt><dd>公开 · 确认投稿后立即提交</dd>
<dt>作者声明</dt><dd>${fields.declare ? '内容由AI生成' : '未选择'}</dd>
<dt>合集</dt><dd>${escape(String(fields.mix?.mix_id ?? '未选择'))}</dd>
<dt>封面</dt><dd>自定义横封面 · ${data.width} × ${data.height}</dd></dl>
</section></article>
<footer>本地预览使用上传时的源文件。未在抖音创建草稿、设置定时或提交审核。</footer>
</main></body></html>`
  writeText(file, content)
  return file
}
