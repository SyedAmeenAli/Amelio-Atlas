import '../shelf.css';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {settled} from '../lib/autosave';
import {toast} from '../lib/feedback';
import {Work,addShelf} from '../lib/shelf';
import type {HItem,Studio} from '../lib/projectsHub';
import type {Target} from '../lib/sendWork';
import Icon from './Icons';
// "Send to": the same menu in every studio. It takes a finished copy of what you are working on and places it somewhere else.
// You stay where you are; a message with an Open link says where it went. The original is never changed.
type Go='shelf'|'client'|Target;
const ROWS:{g:Go;label:string;note:string;fresh:string;icon:string}[]=[
 {g:'shelf',label:'Save to shelf',note:'Keep it ready for every studio',fresh:'',icon:'bookmark'},{g:'Poster',label:'Poster',note:'A picture you can move and resize',fresh:'New poster',icon:'poster'},
 {g:'UI / UX',label:'UI / UX screen',note:'An image block on a screen',fresh:'New UI / UX project',icon:'ui'},{g:'Image',label:'Image',note:'A layer you can edit',fresh:'New image',icon:'image'},
 {g:'Moodboard',label:'Moodboard',note:'Next to what is already there',fresh:'New moodboard',icon:'moodboard'},{g:'Trace',label:'Trace',note:'A faded reference to draw over',fresh:'New trace',icon:'edit'},
 {g:'client',label:'Client Mode',note:'A slide in a presentation',fresh:'New deck',icon:'present'}];
type Row={id:string;title:string;sub:string};
export type SendToProps={studio:Studio;id?:string;/** a poster page or a UI / UX screen */page?:number;/** makes the picture; by default the saved project is drawn */get?:()=>Promise<Work>;/** what is being sent, when it is only a part, for example "Page 2" */part?:string;cls?:string;label?:string;disabled?:boolean};
export default function SendTo({studio,id,page,get,part,cls='tv-b',label='Send to',disabled}:SendToProps){
 const[open,setOpen]=useState(false);const[at,setAt]=useState<Go|null>(null);const[rows,setRows]=useState<Row[]|null>(null);const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const[pos,setPos]=useState<React.CSSProperties>({});
 const btn=useRef<HTMLButtonElement>(null),box=useRef<HTMLDivElement>(null);const live=useRef(true);useEffect(()=>{live.current=true;return()=>{live.current=false}},[]);
 const close=(focus=true)=>{setOpen(false);setAt(null);setErr('');if(focus)btn.current?.focus()};
 useLayoutEffect(()=>{if(!open)return;const f=()=>{const r=btn.current?.getBoundingClientRect();if(!r||innerWidth<=600){setPos({});return}const h=box.current?.offsetHeight||380,w=304;setPos({left:Math.max(8,Math.min(innerWidth-w-8,r.right-w)),top:r.bottom+6+h>innerHeight?Math.max(8,innerHeight-h-8):r.bottom+6})};f();window.addEventListener('resize',f);return()=>window.removeEventListener('resize',f)},[open,at,rows,err]);
 const loaded=rows!==null;useEffect(()=>{if(open&&!busy)box.current?.querySelector<HTMLElement>('[role=menuitem]:not([disabled])')?.focus()},[open,at,loaded,busy]);
 useEffect(()=>{if(!open)return;const k=(e:KeyboardEvent)=>{const L=[...(box.current?.querySelectorAll<HTMLElement>('[role=menuitem]:not([disabled])')||[])];const i=L.indexOf(document.activeElement as HTMLElement);const go=(n:number)=>L[(n+L.length)%L.length]?.focus();
   if(e.key==='Escape')close();else if(e.key==='ArrowDown')go(i+1);else if(e.key==='ArrowUp')go(i<0?-1:i-1);else if(e.key==='Home')go(0);else if(e.key==='End')go(-1);else if(e.key==='ArrowLeft'&&at){setAt(null);setErr('')}else if(e.key==='Tab'){close();return}else if(e.key==='Enter'||e.key===' '){e.stopPropagation();return}else return;e.preventDefault();e.stopPropagation()};
  const out=(e:PointerEvent)=>{const t=e.target as Node;if(!box.current?.contains(t)&&!btn.current?.contains(t))close(false)};window.addEventListener('keydown',k,true);window.addEventListener('pointerdown',out,true);return()=>{window.removeEventListener('keydown',k,true);window.removeEventListener('pointerdown',out,true)}},[open,at]);
 const work=async()=>{if(get)return get();if(!id)throw new Error('Save this first, then send it.');await settled();const{renderWork}=await import('../lib/sendWork');return renderWork(studio,id,page)};
 const run=async(f:(w:Work)=>Promise<{msg:string;open:string}>)=>{if(busy)return;setBusy(true);setErr('');try{const r=await f(await work());toast({msg:r.msg,ms:9000,action:{label:'Open',run:()=>{location.hash=r.open}}});if(live.current)close()}catch(e){const m=(e as Error)?.message||'It could not be sent. Nothing was changed.';if(live.current)setErr(m);else toast({msg:m,kind:'error'})}finally{if(live.current)setBusy(false)}};
 const pick=async(g:Go)=>{if(g==='shelf')return run(async w=>{const r=await addShelf(w);return{msg:r.isNew?`“${r.item.name}” is on your shelf`:`“${r.item.name}” was already on your shelf`,open:'#/projects/shelf'}});
  setAt(g);setRows(null);setErr('');try{if(g==='client'){const C=await import('../lib/clientDecks');const l=await C.loadDecks();setRows([...l].sort((a,b)=>b.updated-a.updated).slice(0,5).map(d=>({id:d.id,title:d.name,sub:d.deck.entries.length+(d.deck.entries.length===1?' slide':' slides')})))}
   else{const{recents}=await import('../lib/sendWork');setRows((await recents(g,{studio,id})).map((i:HItem)=>({id:i.id,title:i.title,sub:i.sub||i.studio})))}}catch{setRows([])}};
 const send=(g:Go,to:Row|null)=>run(async w=>{if(g==='client'){const{addToDeck}=await import('../lib/deckArt');const r=await addToDeck(w,to?.id||null);try{localStorage.setItem('atlas.client.cur',r.id)}catch{/* Client Mode then opens the last deck */}return{msg:r.isNew?`New deck made with “${w.name}”`:`Added as a slide in “${r.name}”`,open:'#/client'}}
  const{placeWork}=await import('../lib/sendWork');const r=await placeWork(g as Target,w,to?.id||null);const t=ROWS.find(x=>x.g===g)!.label;return{msg:r.isNew?`${t}: new project made with “${w.name}”`:`Added to “${r.title}”`,open:r.open}});
 const R=at&&ROWS.find(r=>r.g===at);
 return <><button ref={btn} type="button" className={cls} disabled={disabled} aria-label={label} aria-haspopup="menu" aria-expanded={open} title="Use this in another studio, without exporting" onClick={()=>open?close():setOpen(true)}><Icon n="arrow" s={14}/> {label==='Send to'?<span>Send<span className="sh-to"> to</span></span>:label}</button>
  {open&&createPortal(<div onPointerDown={quiet} onMouseDown={quiet} onClick={quiet}><div className="sh-dim" aria-hidden="true"/><div ref={box} className="sh-menu" style={pos} role="menu" aria-label={R?'Send to '+R.label:'Send to'} aria-busy={busy}>
   {R?<><div className="sh-mh"><button type="button" className="n9-icon" aria-label="Back" disabled={busy} onClick={()=>{setAt(null);setErr('')}}><Icon n="chev" s={16}/></button><b>{R.label}</b></div>
     <button type="button" role="menuitem" className="sh-mi new" disabled={busy} onClick={()=>void send(R.g,null)}><Icon n="plus" s={16}/><span><b>{R.fresh}</b></span></button>
     {rows===null?<div className="sh-ld"><i className="n9-skel"/><i className="n9-skel"/></div>:rows.length>0&&<p className="sh-lb">Or add to</p>}
     {rows?.map(r=><button type="button" key={r.id} role="menuitem" className="sh-mi" disabled={busy} onClick={()=>void send(R.g,r)}><span><b>{r.title}</b><small>{r.sub}</small></span></button>)}</>
    :<><p className="sh-lb">{part?`Sends a copy of ${part}`:'Sends a copy. Your work stays as it is.'}</p>{ROWS.map(r=><button type="button" key={r.g} role="menuitem" className="sh-mi" disabled={busy} aria-haspopup={r.g==='shelf'?undefined:'menu'} onClick={()=>void pick(r.g)}><Icon n={r.icon} s={18}/><span><b>{r.label}</b><small>{r.note}</small></span>{r.g!=='shelf'&&<Icon n="chev" s={14}/>}</button>)}</>}
   {busy&&<p className="sh-st" role="status">Preparing your copy…</p>}{err&&<p className="sh-er" role="alert">{err}</p>}</div></div>,document.body)}</>}
const quiet=(e:React.SyntheticEvent)=>e.stopPropagation();
