// One effect = one small piece of plain HTML, CSS and JavaScript.
// The Effects Lab preview RUNS this text, and "Copy code" / "Download" GIVES this same text, so what you see is what you paste.
// Inside a snippet:  root = its own element, P = {dur,ease,k,rm}, R = the helpers below. CSS can use --d (duration), --e (easing), --k (0 to 1).
export type Snip={html:string;css:string;js?:string;/** drives itself from page scroll when exported, from a slider in the lab */scroll?:boolean};
export type Params={dur:number;ease:string;k:number;rm:boolean};

export const BASE=`*{box-sizing:border-box;margin:0}.s{position:relative;width:100%;height:240px;overflow:hidden;display:grid;place-items:center;font-family:Archivo,"Helvetica Neue",Arial,sans-serif;font-size:14px;line-height:1.35;color:#171513;background:#F8F0E7}
button,input{font:inherit;color:inherit}button{cursor:pointer}button:focus-visible,a:focus-visible,[tabindex]:focus-visible,input:focus-visible{outline:2px solid #2448C8;outline-offset:3px}:focus:not(:focus-visible){outline:none}
.scrub{position:absolute;left:12px;right:12px;bottom:8px;display:flex;gap:8px;align-items:center;font-size:12px;z-index:9;padding:2px 10px;border-radius:99px;background:#FBF7F0;color:#171513;border:1px solid #BFB6AA}.scrub input{flex:1;min-width:0;accent-color:#F04E18}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}canvas{display:block}`;

// Kept as text because it is written into every exported file too. Plain JavaScript only.
export const KIT=String.raw`function kit(root,P,page){
 var off=[],alive=true;
 var R={
  q:function(s){return root.querySelector(s)},qa:function(s){return Array.from(root.querySelectorAll(s))},
  on:function(el,ev,fn,o){ev.split(' ').forEach(function(e){el.addEventListener(e,fn,o);off.push(function(){el.removeEventListener(e,fn,o)})})},
  after:function(ms,fn){var t=setTimeout(function(){if(alive)fn()},P.rm?0:ms);off.push(function(){clearTimeout(t)});return t},
  every:function(ms,fn){if(P.rm)return 0;var t=setInterval(fn,ms);off.push(function(){clearInterval(t)});return t},
  loop:function(fn){var id=0,t0=0,last=0;if(P.rm){fn(2,0);return}function f(t){if(!alive)return;t0=t0||t;fn((t-t0)/1000,Math.min(.05,(t-(last||t))/1000));last=t;id=requestAnimationFrame(f)}id=requestAnimationFrame(f);off.push(function(){cancelAnimationFrame(id)})},
  tween:function(ms,fn,done){var id=0,t0=0;if(P.rm||ms<2){fn(1);if(done)done();return function(){}}function f(t){if(!alive)return;t0=t0||t;var u=Math.min(1,(t-t0)/ms);fn(u);if(u<1)id=requestAnimationFrame(f);else if(done)done()}id=requestAnimationFrame(f);var c=function(){cancelAnimationFrame(id)};off.push(c);return c},
  clamp:function(x,a,b){return Math.max(a===undefined?0:a,Math.min(b===undefined?1:b,x))},
  out:function(u){return 1-Math.pow(1-u,3)},io:function(u){return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2},
  rnd:function(seed){var s=seed||1;return function(){s=(s*16807)%2147483647;return(s-1)/2147483646}},
  noise:function(x,y){function h(a,b){var n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}y=y||0;var i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v},
  /* wraps every letter (or word) in a span with --i, and keeps the sentence readable for screen readers */
  split:function(el,words){var t=el.textContent;el.textContent='';var v=document.createElement('span');v.className='vh';v.textContent=t;el.appendChild(v);var o=[],i=0;t.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){el.appendChild(document.createTextNode(' '));return}var b=document.createElement('span');b.setAttribute('aria-hidden','true');b.style.display='inline-block';b.style.whiteSpace='nowrap';el.appendChild(b);if(words){b.textContent=w;b.style.setProperty('--i',i++);o.push(b)}else w.split('').forEach(function(c){var s=document.createElement('span');s.style.display='inline-block';s.textContent=c;s.style.setProperty('--i',i++);b.appendChild(s);o.push(s)})});return o},
  /* a sharp canvas that redraws itself when its size changes */
  canvas:function(el,draw){var g=el.getContext('2d'),o={g:g,w:0,h:0};function fit(){var r=Math.min(2,window.devicePixelRatio||1);o.w=el.clientWidth;o.h=el.clientHeight;if(!o.w)return;el.width=o.w*r;el.height=o.h*r;g.setTransform(r,0,0,r,0,0);if(draw)draw(g,o.w,o.h)}fit();if(window.ResizeObserver){var ro=new ResizeObserver(fit);ro.observe(el);off.push(function(){ro.disconnect()})}return o},
  /* progress 0 to 1: page scroll in an exported file, a slider here */
  scroll:function(fn){if(page){var w=root.parentNode;var f=function(){var b=w.getBoundingClientRect();fn(R.clamp(-b.top/(b.height-innerHeight)))};R.on(window,'scroll resize',f,{passive:true});f();return}
   var l=document.createElement('label'),i=document.createElement('input'),held=false;l.className='scrub';l.textContent='Scroll';i.type='range';i.min=0;i.max=1000;i.value=0;i.setAttribute('aria-label','Scroll position');l.appendChild(i);root.appendChild(l);R.on(i,'input',function(){held=true;fn(i.value/1000)});fn(0);R.tween(P.dur*9,function(u){if(held)return;i.value=u*1000;fn(u)})},
  stop:function(){alive=false;off.forEach(function(f){f()})}};
 return R}`;

const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]!));
export const vars=(p:Params)=>({'--d':(p.rm?1:p.dur)+'ms','--e':p.ease,'--k':String(p.k/100)});
const params=(p:Params)=>`{dur:${p.dur},ease:${JSON.stringify(p.ease)},k:${p.k},rm:matchMedia('(prefers-reduced-motion: reduce)').matches}`;

/** Which of the shared settings the snippet really uses. */
export const uses=(s:Snip)=>{const t=s.css+(s.js||'');return{dur:/--d\b|P\.dur/.test(t)||!!s.scroll,ease:/--e\b|P\.ease/.test(t),k:/--k\b|P\.k\b/.test(t),rm:true}};

/** The preview document. It runs in a frame with sandbox="allow-scripts" only, so an effect can never reach the app, its storage or the network page around it. */
export function toFrame(name:string,s:Snip,p:Params,fontCss=''):string{
 const v=Object.entries(vars(p)).map(([k,x])=>k+':'+x).join(';');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(name)}</title><style>${fontCss}:root{${v}}html,body{margin:0;height:100%;overflow:hidden}${BASE}.s{height:100vh}
${s.css}</style></head><body><div class="s">${s.html}</div><script>
${KIT}
(function(){
 var root=document.querySelector('.s'),P={dur:${p.dur},ease:${JSON.stringify(p.ease)},k:${p.k},rm:${p.rm}},R=kit(root,P,false),D=document.documentElement;
 addEventListener('message',function(e){if(e.source!==parent||!e.data||!e.data.fx)return;var n=e.data.fx;P.dur=n.dur;P.ease=n.ease;P.k=n.k;D.style.setProperty('--d',(P.rm?1:n.dur)+'ms');D.style.setProperty('--e',n.ease);D.style.setProperty('--k',n.k/100)});
// its own function, so an effect may use any variable name without cutting off the sliders
(function(root,P,R){
${s.js||''}
})(root,P,R)})();
</script></body></html>`}

/** A complete page: open it in a browser, or paste its parts into a project. */
export function toHtml(name:string,s:Snip,p:Params,credit=''):string{
 const v=Object.entries(vars({...p,rm:false})).map(([k,x])=>k+':'+x).join(';');
 return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)}</title>
<!-- ${esc(name)}. Exported from AMELIO Atlas.${credit?' '+esc(credit).replace(/--/g,'- -'):''} -->
<style>
/* Change the feel here: --d duration, --e easing, --k strength (0 to 1) */
:root{${v}}
@media(prefers-reduced-motion:reduce){:root{--d:1ms}}
body{margin:0;${s.scroll?'':'min-height:100vh;display:grid;place-items:center;'}background:#F8F0E7}
${BASE}
${s.scroll?'.track{height:400vh}.track .s{position:sticky;top:0;height:100vh}':'.wrap{width:min(100%,720px)}'}
${s.css}
</style>
</head>
<body>
<div class="${s.scroll?'track':'wrap'}"><div class="s">
${s.html}
</div></div>
<script>
${KIT}
(function(){
 var root=document.querySelector('.s'),P=${params(p)},R=kit(root,P,true);
${s.js||''}
})();
</script>
</body>
</html>
`}

/** The same effect as one React component with no dependencies. */
export function toReact(name:string,s:Snip,p:Params):string{
 const id=name.replace(/[^a-zA-Z0-9]+(.)?/g,(_,c)=>(c||'').toUpperCase()).replace(/^[^a-zA-Z]+/,'').replace(/^./,c=>c.toUpperCase())||'Effect';
 return `// ${name}. Exported from AMELIO Atlas. No dependencies beyond React.
import {useEffect,useRef} from 'react';

const CSS=${JSON.stringify(BASE+'\n'+s.css)};
const HTML=${JSON.stringify(s.html)};
${KIT}
function run(root,R,P){
${s.js||''}
}

export default function ${id}({dur=${p.dur},ease=${JSON.stringify(p.ease)},k=${p.k}}){
 const host=useRef(null);
 useEffect(()=>{
  const el=host.current;const shadow=el.shadowRoot||el.attachShadow({mode:'open'});
  const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;const P={dur,ease,k,rm};
  const style=document.createElement('style');style.textContent=CSS;const root=document.createElement('div');root.className='s';
  root.append(...new DOMParser().parseFromString(HTML,'text/html').body.childNodes);shadow.replaceChildren(style,root);
  const R=kit(root,P,false);run(root,R,P);
  return()=>R.stop();
 },[dur,ease,k]);
 return <div ref={host} style={{width:'100%','--d':dur+'ms','--e':ease,'--k':k/100}}/>;
}
`}

/** A ready-written request for Claude, Codex, Cursor and so on. */
export function toPrompt(d:{name:string;desc:string;group:string;code:string},p:Params,opt:{easeName:string;snip?:Snip;look:string;where:string}):string{
 return `Add this interface effect to my project.

Effect: ${d.name} (${d.group})
What happens: ${d.desc}
Use it on: ${opt.where}
Look: ${opt.look}
Feel: ${p.dur} ms, easing ${p.ease} (${opt.easeName}), strength ${p.k} out of 100.

Rules:
- Match the colours, fonts, spacing and components my project already has. Do not bring in a new visual style.
- Animate transform and opacity where possible. Do not add a library unless I already use one.
- It must work with a keyboard and on touch, with a visible focus state.
- When the visitor asks for reduced motion, show the end result without the movement.
- Show me where you added it and how to change the speed and strength.

Working reference (plain code, adapt it rather than pasting it as it is):
${opt.snip?`\`\`\`html\n<style>\n${opt.snip.css.trim()}\n</style>\n${opt.snip.html.trim()}\n${opt.snip.js?`<script>\n/* root = the element, P = {dur,ease,k,rm}, R = small helpers: on(el,events,fn), after(ms,fn), loop(fn(seconds)), tween(ms,fn(0..1)), scroll(fn(0..1)), split(el) */\n${opt.snip.js.trim()}\n</script>\n`:''}\`\`\``:`\`\`\`\n${d.code}\n\`\`\``}
`}
