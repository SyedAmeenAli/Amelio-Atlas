import {keep} from '../lib/ls';
import {useEffect,useMemo,useRef,useState} from 'react';import {search,Hit} from '../lib/search';import {openCapture} from './planner/CaptureHost';
type H=Hit&{snippet:string};
const RK='atlas.recentq';
const POP=['glass','hero section','poster','serif','button hover','dashboard','grid','halftone','logo','palette'];
const loadR=():string[]=>{try{return JSON.parse(localStorage.getItem(RK)||'[]')}catch{return[]}};
export default function Palette({onClose}:{onClose:()=>void}){
 const[q,setQ]=useState('');const[hits,setHits]=useState<H[]>([]);const[sel,setSel]=useState(0);const[kind,setKind]=useState('');const[err,setErr]=useState(false);const[busy,setBusy]=useState(false);const[recent,setRecent]=useState(loadR);const ref=useRef<HTMLInputElement>(null);
 useEffect(()=>{ref.current?.focus()},[]);
 const run=()=>{setErr(false);setBusy(true);return search(q,60).then(h=>{setHits(h);setSel(0);setBusy(false)}).catch(()=>{setErr(true);setBusy(false)})};
 useEffect(()=>{if(!q.trim()){setHits([]);setErr(false);return}const t=setTimeout(run,120);return()=>clearTimeout(t)},[q]);
 const kinds=useMemo(()=>{const c=new Map<string,number>();hits.forEach(h=>c.set(h.kind,(c.get(h.kind)||0)+1));return[...c.entries()]},[hits]);
 // grouped: best-ranked kind first, at most 4 per kind unless one kind is chosen
 const flat=useMemo(()=>{const pool=kind?hits.filter(h=>h.kind===kind):hits;const order:string[]=[];pool.forEach(h=>{if(!order.includes(h.kind))order.push(h.kind)});const cap=kind?30:4;return order.flatMap(k=>pool.filter(h=>h.kind===k).slice(0,cap))},[hits,kind]);
 const groups=useMemo(()=>{const g:{k:string;items:{h:H;i:number}[]}[]=[];flat.forEach((h,i)=>{let x=g.find(y=>y.k===h.kind);if(!x){x={k:h.kind,items:[]};g.push(x)}x.items.push({h,i})});return g},[flat]);
 const remember=()=>{const t=q.trim();if(!t)return;const n=[t,...recent.filter(x=>x!==t)].slice(0,6);setRecent(n);keep(RK,n)};
 const open=(h:Hit)=>{remember();location.hash=h.href;onClose()};
 const key=(e:React.KeyboardEvent)=>{
  if(e.key==='ArrowDown'){e.preventDefault();setSel(s=>Math.min(s+1,flat.length-1))}
  else if(e.key==='ArrowUp'){e.preventDefault();setSel(s=>Math.max(s-1,0))}
  else if(e.key==='Enter'){e.preventDefault();if((e.shiftKey||!flat[sel])&&q.trim()){remember();location.hash='/search?q='+encodeURIComponent(q.trim());onClose()}else if(flat[sel])open(flat[sel])}};
 useEffect(()=>{document.getElementById('hit-'+sel)?.scrollIntoView({block:'nearest'})},[sel]);
 return <div className="cmd" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}} role="dialog" aria-modal="true" aria-label="Search">
  <div><div style={{display:'flex',alignItems:'center'}}><input ref={ref} value={q} onChange={e=>setQ(e.target.value)} onKeyDown={key} placeholder="Type to search: book, effects, fonts, tools, references…" aria-label="Search query" role="combobox" aria-expanded={true} aria-controls="hits" aria-activedescendant={flat[sel]?'hit-'+sel:undefined}/>{q&&<button className="chip" style={{margin:'0 10px'}} onClick={()=>{setQ('');ref.current?.focus()}} aria-label="Clear search">Clear</button>}</div>
   {kinds.length>1&&<div className="row" style={{padding:'8px 14px 0',gap:6}} role="group" aria-label="Filter by type"><button className="chip" aria-pressed={!kind} onClick={()=>{setKind('');setSel(0)}}>All {hits.length}</button>{kinds.map(([k,n])=><button key={k} className="chip" aria-pressed={kind===k} onClick={()=>{setKind(kind===k?'':k);setSel(0)}}>{k} {n}</button>)}</div>}
   <div className="hits" id="hits" role="listbox" aria-busy={busy}>
    {!q&&<div style={{padding:'12px 16px',display:'grid',gap:12}}>
     {recent.length>0&&<div><div className="note" style={{display:'flex',justifyContent:'space-between'}}><b>Recent</b><button className="chip" onClick={()=>{setRecent([]);localStorage.removeItem(RK)}}>Clear history</button></div><div className="row" style={{marginTop:6}}>{recent.map(r=><button key={r} className="chip" onClick={()=>setQ(r)}>{r}</button>)}</div></div>}
     <div><div className="note"><b>Popular</b></div><div className="row" style={{marginTop:6}}>{POP.map(r=><button key={r} className="chip" onClick={()=>setQ(r)}>{r}</button>)}</div></div>
     <div className="note">Enter opens the selected result · Shift+Enter shows all results · Esc closes</div></div>}
    {q&&err&&<div style={{padding:16}} role="alert"><div className="note">Search could not load its index.</div><button className="chip" onClick={run}>Retry</button></div>}
    {q&&!err&&!busy&&!flat.length&&<div style={{padding:16}} className="note"><b>No results for “{q}”.</b> Try a shorter word, or one of: {POP.slice(0,5).map(p=><button key={p} className="chip" style={{margin:'4px 4px 0 0'}} onClick={()=>setQ(p)}>{p}</button>)}</div>}
    {groups.map(g=><div key={g.k}><div className="hgrp">{g.k}</div>{g.items.map(({h,i})=><a key={h.id} id={'hit-'+i} href={'#'+h.href} className={'hit'+(i===sel?' sel':'')} onClick={()=>{remember();onClose()}} onMouseMove={()=>setSel(i)} role="option" aria-selected={i===sel}>
      {h.thumb?<img src={h.thumb} alt="" loading="lazy"/>:<span style={{width:36}}/>}
      <span style={{minWidth:0}}><span className="t">{h.title}</span> <span className="tag o">{h.kind}</span>{h.pdf&&<span className="note"> · PDF p.{h.pdf}{h.folio&&h.folio!=='unlabelled'?` · folio ${h.folio}`:''}</span>}<span className="s">{h.sub}{h.snippet?` — ${h.snippet}`:''}</span></span></a>)}</div>)}
    {q.trim()&&<a className="hit" href={'#/find?q='+encodeURIComponent(q.trim())} onClick={()=>{remember();onClose()}}><span style={{width:36}}/><span><span className="t">Find “{q.trim()}” in free pictures, icons, fonts and code</span></span></a>}
    {q&&flat.length>0&&<a className="hit" href={'#/search?q='+encodeURIComponent(q)} onClick={()=>{remember();onClose()}}><span style={{width:36}}/><span><span className="t">See all {hits.length} results for “{q}”</span></span></a>}
   </div><button className="hit" style={{width:'100%',border:0,background:'transparent',color:'inherit',font:'inherit',textAlign:'left',cursor:'pointer'}} onClick={()=>{onClose();setTimeout(()=>openCapture(q.trim()),0)}}><span style={{width:36}}/><span><span className="t">{q.trim()?`Save “${q.trim().slice(0,60)}” to your Planner Inbox`:'Save a quick thought'}</span><span className="s">Alt + N on any page</span></span></button></div></div>}
