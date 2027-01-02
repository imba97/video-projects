// The same page runs twice. Only the narrow-screen stylesheet changes on reload.
export function dinner(stacked: boolean) {
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>今晚吃什么</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#30241f;font-family:"Noto Sans CJK SC",sans-serif;text-align:center;background:#fff8e9}
main{height:100vh;padding:17px 0;background:radial-gradient(ellipse at 50% 48%,#fffdf5 0,#fffaf1 37%,transparent 72%),radial-gradient(#edcf9a8c .9px,transparent 1px) 0 0/15px 15px;display:flex;flex-direction:column;align-items:center;justify-content:center}
h1{font-size:36px;line-height:1.3;letter-spacing:-1.7px;margin:0;font-weight:900}
h1 span{background:linear-gradient(transparent 71%,#ffb354 71%)}
svg{width:270px;height:181px;overflow:visible}
h2{font-size:26px;margin:0 0 19px;line-height:1.4}
.buttons{display:flex;gap:18px;justify-content:center;width:100%}
button{font:800 20px "Noto Sans CJK SC";border:2px solid #392a25;border-radius:13px;background:#fffdf7;color:#30241f;padding:0;width:174px;height:53px;box-shadow:0 4px 0 #392a25;cursor:pointer}
button+button{background:#ff6c2f;color:#23180e}button:active{transform:translateY(3px);box-shadow:none}
#other,[data-alt] #noodles{display:none}[data-alt] #other{display:block}
@media(max-width:500px){h1{font-size:32px}svg{width:242px;height:175px}.buttons{gap:3px}button{width:46%}h2{margin-bottom:24px}
${stacked ? '.buttons{flex-direction:column;align-items:center;gap:14px}button{width:84%}' : ''}}
</style>
<main><h1>今晚<span>吃什么</span></h1>
<svg viewBox="0 0 270 181" fill="none" stroke="#35251e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
<ellipse cx="135" cy="161" rx="90" ry="7" fill="#e9d3ae" stroke="none"/>
<g fill="#ffb52a" stroke-width="2.7"><path d="M36 46q2 15 12 16-10 1-12 16Q33 63 23 62q10-2 13-16Z"/><path d="M235 85q2 15 12 16-10 1-12 16-2-15-13-16 11-3 13-16Z"/></g>
<path d="M61 100q10 42 54 50v8q19 5 40 0v-8q46-8 55-50Z" fill="#e34522"/>
<ellipse cx="135" cy="96" rx="79" ry="24" fill="#ffefbb"/>
<g id="noodles">
<path d="m115 94 96-75m-77 77 94-60" stroke-width="6"/>
<rect x="70" y="43" width="36" height="50" rx="4" fill="#326646" transform="rotate(-17 88 68)"/>
<path d="M76 88q3-24 26-17 10-22 34-9 24-9 35 13 23-5 25 22H76Z" fill="#ffc040"/>
<path d="M87 91q19-30 38-2m-22-9q17-27 40 5m-36 12q17-26 35 1m-13-28q14 2 17 13" stroke="#cc691b" stroke-width="4"/>
<ellipse cx="168" cy="75" rx="27" ry="23" transform="rotate(-35 168 75)" fill="#fff"/>
<circle cx="168" cy="75" r="12" fill="#ffa824" stroke="none"/>
<path d="M67 92q25-16 36 3m35 4q13-14 26 1" stroke="#348a43" stroke-width="8"/>
<path d="M105 49c13-13-14-12 0-28m24 21c13-13-14-14 0-29m23 28c12-13-12-12 0-25" stroke="#f69c56"/>
</g>
<g id="other" fill="#fff9da">
<path d="M74 82q1-38 47-44l19-14 2 16q35 5 43 44Z"/>
<path d="M65 94q11-33 38-33l9-14 3 15q33 9 37 33Z"/>
<path d="M132 97q9-27 32-32l17-17-1 19q18 4 23 30Z"/>
<path d="M98 84q2-12 10-18m48 20 14-18m-51 16-7-16m72 19-8-18" stroke="#edba73"/>
</g>
<path d="M54 91q79 19 162 0l-4 13q-72 22-154 0Z" fill="#ff6b31"/>
<path d="M107 124v3m56-3v3" stroke-width="7"/><path d="M127 129q8 10 16 0"/>
<path d="M94 131h7m68 0h7" stroke="#ffb08e" stroke-width="6"/>
</svg>
<h2>豚骨拉面</h2><div class="buttons"><button>换一家</button><button>就这家</button></div></main>
<script>
const [next,choose]=document.querySelectorAll('button');
next.onclick=()=>{const alt=document.body.toggleAttribute('data-alt');document.querySelector('h2').textContent=alt?'鲜肉小笼包':'豚骨拉面';choose.textContent='就这家'}
choose.onclick=()=>{choose.textContent='选好了 ✓'}
</script></html>`
}
