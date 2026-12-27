import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

function player() {
  const root = document.querySelector('main')!
  const form = document.querySelector('form')!
  const audio = document.querySelector('audio')!
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-track]')
  const notice = document.querySelector('output')!
  const key = `listening-${root.dataset.session}`
  const ratings: Record<string, string> = {}
  try {
    Object.assign(ratings, JSON.parse(localStorage.getItem(key) || '{}'))
  }
  catch { notice.textContent = '浏览器未启用本地保存，请在关闭前导出。' }

  const listened = new Set<string>()
  let current = ''
  audio.onplaying = () => {
    listened.add(current)
    notice.textContent = ''
  }
  for (const button of buttons) {
    const track = button.dataset.track!
    button.onclick = async () => {
      if (current !== track) {
        for (const other of buttons)
          other.setAttribute('aria-pressed', String(other === button))
        current = track
        audio.src = `${track}.wav`
        document.querySelector('#current')!.textContent = button.textContent
      }
      try {
        if (audio.paused)
          await audio.play()
        else
          audio.pause()
      }
      catch { notice.textContent = '未能播放，请保留同目录的 WAV 文件。' }
    }
  }
  for (const field of form.querySelectorAll<HTMLInputElement>('input')) {
    if (field.type === 'radio')
      field.checked = ratings[field.name] === field.value
    else
      field.value = ratings[field.name] || ''
    field.oninput = () => {
      ratings[field.name] = field.value
      try {
        localStorage.setItem(key, JSON.stringify(ratings))
      }
      catch { notice.textContent = '请记得导出评分。' }
    }
  }
  form.onsubmit = (event) => {
    event.preventDefault()
    const missing = Array.from(buttons).filter(b => !listened.has(b.dataset.track!))
    if (missing.length)
      notice.textContent = `本次还没听过 ${missing.map(b => b.textContent).join('、')}，可听完再更新评分。`
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([
      JSON.stringify({ session: root.dataset.session, ratings }, null, 2),
    ], { type: 'application/json' }))
    link.download = `盲测评分-${root.dataset.session}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 2000)
  }
}

function card(label: string) {
  const rows = ['像我本人', '语气自然', '停顿重音', '英文发音'].map(name => `
    <fieldset><legend>${name}</legend>
    ${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="${label}-${name}" required value="${n}"><span>${n}</span></label>`).join('')}
    </fieldset>`).join('')
  return `<article><button type="button" data-track="${label}" aria-pressed="false">试听 ${label}</button>
    ${rows}<input name="${label}-备注" placeholder="备注，可选" aria-label="${label} 备注"></article>`
}

export function writePage(folder: string, session: string, labels: string[], demo: boolean) {
  writeFileSync(join(folder, '盲测.html'), `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file:">
<title>声音盲测</title>
<style>
*{box-sizing:border-box} body{margin:0;background:#f4f5ef;color:#183431;font:16px/1.6 system-ui,sans-serif}
main{width:min(100% - 32px,880px);margin:3rem auto}h1{margin:0;font-size:32px}
small{letter-spacing:2px;color:#477366}p{margin:6px 0 24px}header,article{border-radius:18px;padding:16px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
header{background:#163632;color:white;position:sticky;top:6px;z-index:1;box-shadow:0 5px 15px #18343120}
audio{flex:1;min-width:240px;height:40px}article{background:white;margin:14px 0}
button,input,span{font:inherit;border-radius:9px;border:0}button{padding:10px 16px;background:#e6eee9;color:#183431;cursor:pointer;font-weight:650}
button:hover{filter:brightness(.95)}button[aria-pressed=true]{background:#ffc871;color:#17352f}
fieldset{border:0;margin:0;padding:0;display:flex;gap:3px}legend{font-size:13px;margin-bottom:4px}
label{position:relative}label input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}
span{display:block;min-width:28px;text-align:center;background:#f2f4f2;padding:4px}
input:checked+span,button[type=submit]{background:#126651;color:white}input:focus-visible+span{outline:2px solid orange}
article>input{flex:1;min-width:140px;border:1px solid #dae3df;padding:8px}
output{display:block;margin:10px 0;color:#8c4b13}
@media(max-width:800px){article{display:grid;grid-template-columns:1fr 1fr;gap:12px 6px}article>button,article>input{grid-column:1/-1}span{min-width:0}label{flex:1}fieldset{min-width:0}header{gap:6px}audio{width:100%}}
</style>
<main data-session="${session}">
<small>IMBA97  /  ${demo ? '界面演示 · 测试信号，非真人录音' : '匿名试听'}</small>
<h1>哪段最像我？</h1>
<p>先听真人，再切换样本。重复点同一段可暂停。每项 1 到 5 分，5 分最好。</p>
<header><button type="button" data-track="reference">真人对照</button><b id="current">未播放</b><audio controls preload="none"></audio></header>
<form>${labels.map(card).join('')}
<button type="submit">导出评分</button> 评分仅保存在本机
<output aria-live="polite"></output></form>
</main><script>(${player.toString()})();</script></html>`)
}
