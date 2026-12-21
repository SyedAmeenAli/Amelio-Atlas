import {useEffect,useRef,useState} from 'react';import {HINTS,hintKey,Hint} from '../lib/hints';
// Adds a small "?" to labelled controls that have a plain-language explanation, and shows it on hover, focus or click.
const own=(l:Element)=>[...l.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent||'').join(' ').replace(/\s+/g,' ').trim();
const keyFor=(l:Element)=>{let t=own(l);if(!t){const i=l.querySelector('input,select,textarea');t=i?.getAttribute('aria-label')||''}return hintKey(t)};
export default function HintLayer(){
 const[tip,setTip]=useState<{h:Hint;x:number;y:number;pin:boolean;key:string}|null>(null);const timer=useRef<number|undefined>(undefined);const pinned=useRef(false);const card=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const scan=()=>{document.querySelectorAll('#main label:not([data-hint]):not([data-nohint])').forEach(l=>{const k=keyFor(l);if(k&&HINTS[k])l.setAttribute('data-hint',k);else if(own(l)||l.querySelector('input,select'))l.setAttribute('data-nohint','1')})};
  let raf=0;const mo=new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(scan)});mo.observe(document.body,{childList:true,subtree:true,characterData:true});scan();
  const show=(l:Element,pin:boolean)=>{const k=l.getAttribute('data-hint')!;const r=l.getBoundingClientRect();const w=300;const x=Math.max(8,Math.min(innerWidth-w-8,r.left));const below=r.bottom+8;const y=below+160>innerHeight?Math.max(8,r.top-8-150):below;
   clearTimeout(timer.current);setTip({h:HINTS[k],x,y,pin,key:k});pinned.current=pin;const inp=l.querySelector('input,select,textarea');inp?.setAttribute('aria-describedby','hint-card')};
  const hide=(force=false)=>{clearTimeout(timer.current);timer.current=window.setTimeout(()=>{if(!pinned.current||force){pinned.current=false;setTip(null)}},force?0:220)};
  const lab=(e:Event)=>(e.target as Element)?.closest?.('label[data-hint]');
  const over=(e:Event)=>{const l=lab(e);if(l&&!pinned.current)show(l,false)};
  const out=(e:Event)=>{if(lab(e)&&!pinned.current)hide()};
  const click=(e:MouseEvent)=>{const l=lab(e);if(card.current?.contains(e.target as Node))return;
   if(l){const r=l.getBoundingClientRect();if(e.clientX>r.right-26&&e.clientY<r.top+26){e.preventDefault();e.stopPropagation();pinned.current?hide(true):show(l,true);return}}
   if(pinned.current)hide(true)};
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&pinned.current)hide(true);else if(e.key==='Escape')setTip(null)};
  const scroll=()=>{if(!pinned.current)setTip(null)};
  document.addEventListener('mouseover',over);document.addEventListener('focusin',over);document.addEventListener('mouseout',out);document.addEventListener('focusout',out);document.addEventListener('click',click,true);document.addEventListener('keydown',key);window.addEventListener('scroll',scroll,true);
  return()=>{mo.disconnect();cancelAnimationFrame(raf);document.removeEventListener('mouseover',over);document.removeEventListener('focusin',over);document.removeEventListener('mouseout',out);document.removeEventListener('focusout',out);document.removeEventListener('click',click,true);document.removeEventListener('keydown',key);window.removeEventListener('scroll',scroll,true)}},[]);
 if(!tip)return null;const t=tip.h;
 return <div id="hint-card" ref={card} role="tooltip" className="hintcard" style={{left:tip.x,top:tip.y}} onMouseEnter={()=>clearTimeout(timer.current)} onMouseLeave={()=>{if(!pinned.current)setTip(null)}}>
  <b>{t.name}</b><p>{t.plain}</p>{t.range&&<p className="hr"><span>Range</span> {t.range}</p>}{t.tip&&<p className="hr"><span>Try</span> {t.tip}</p>}
  <a href={'#/glossary?q='+encodeURIComponent(t.name.replace(/\s*\(.*\)/,'').split(' ')[0])}>Look up in the glossary</a>{tip.pin&&<span className="note"> · Esc closes</span>}</div>}
