import '../shelf.css';
import {useEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {settled} from '../lib/autosave';
import {toast} from '../lib/feedback';
import {ShelfItem,Work,addShelf,getShelf,removeWithUndo,renameShelf,useShelf} from '../lib/shelf';
import {HItem,Studio,listAll} from '../lib/projectsHub';
import {Part,partsOf,renderWork,workFromFile} from '../lib/sendWork';
import {download} from '../lib/io';
import {Lazy} from './Previews';
import Thumb from './ProjectThumb';
import Icon from './Icons';
import {SrcLink} from './FromWork';
const kb=(n:number)=>n<1048576?Math.max(1,Math.round(n/1024))+' KB':(n/1048576).toFixed(1)+' MB';
const facts=(i:ShelfItem)=>`${i.kind.toUpperCase()} · ${i.w} × ${i.h}`;
const ACCEPT='image/svg+xml,image/png,image/jpeg,image/webp,image/gif';
/** "From my work": pick a finished piece from the shelf, a project from any studio, or a file. Nothing in the original is changed. */
export default function ShelfPicker({onPick,onClose,title='From my work',not,only}:{onPick:(w:Work)=>void|Promise<void>;onClose:()=>void;title?:string;/** the project you are in, so it is not offered to itself */not?:{studio:Studio;id?:string};only?:string}){
 const shelf=useShelf();const[proj,setProj]=useState<HItem[]|null>(null);const[q,setQ]=useState('');const[st,setSt]=useState('All');const[busy,setBusy]=useState('');const[err,setErr]=useState('');const[parts,setParts]=useState<{it:HItem;list:Part[]}|null>(null);
 const file=useRef<HTMLInputElement>(null),grid=useRef<HTMLDivElement>(null);const live=useRef(true);const done=useRef(onClose);done.current=onClose;
 useEffect(()=>{live.current=true;void settled().then(listAll).then(r=>live.current&&setProj(r.items.filter(i=>!i.legacy&&i.studio!=='Plan'&&!(not&&i.studio===not.studio&&i.id===not.id)).sort((a,b)=>b.updated-a.updated)),()=>live.current&&setProj([]));
  const prev=document.activeElement as HTMLElement|null;const k=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!document.querySelector('.fb-dlg')){e.stopPropagation();e.preventDefault();done.current()}};window.addEventListener('keydown',k,true);return()=>{live.current=false;window.removeEventListener('keydown',k,true);prev?.focus?.()}},[]);// eslint-disable-line
 const hit=(s:string)=>s.toLowerCase().includes(q.trim().toLowerCase());const sh=useMemo(()=>(shelf.list||[]).filter(i=>hit(i.name+' '+(i.source?.studio||'')+' '+i.kind)),[shelf.list,q]);// eslint-disable-line
 const have=useMemo(()=>[...new Set((proj||[]).map(i=>i.studio))],[proj]);const pr=(proj||[]).filter(i=>(st==='All'||i.studio===st)&&hit(i.title+' '+i.studio));
 const run=async(key:string,f:()=>Promise<Work|null>)=>{if(busy)return;setBusy(key);setErr('');try{const w=await f();if(!w)throw new Error('That piece could not be read. It may have been removed in another tab.');await onPick(w);done.current()}catch(e){if(live.current)setErr((e as Error)?.message||'That did not work. Nothing was changed.')}finally{if(live.current)setBusy('')}};
 const open=async(it:HItem)=>{if(busy)return;if(it.studio==='Poster'||it.studio==='UI / UX'){setErr('');const list=await partsOf(it.studio,it.id).catch(()=>[]);if(list.length>1){setParts({it,list});return}}void run(it.uid,()=>renderWork(it.studio,it.id))};
 const keys=(e:React.KeyboardEvent)=>{const c=[...(grid.current?.querySelectorAll<HTMLElement>('.sh-card')||[])];const i=c.indexOf(document.activeElement as HTMLElement);if(i<0)return;const per=Math.max(1,c.filter(x=>x.offsetTop===c[i].offsetTop&&x.parentElement===c[i].parentElement).length);const d={ArrowRight:1,ArrowLeft:-1,ArrowDown:per,ArrowUp:-per}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();c[Math.max(0,Math.min(c.length-1,i+d))].focus()};
 const none=shelf.list&&proj&&!shelf.list.length&&!proj.length;
 // drawn at the top of the page, and nothing that happens in it reaches the canvas behind it
 const quiet=(e:React.SyntheticEvent)=>e.stopPropagation();
 return createPortal(<div onPointerDown={quiet} onMouseDown={quiet} onClick={quiet} onDoubleClick={quiet} onWheel={quiet} onPaste={quiet}><div className="n9-scrim sh-scrim" onClick={onClose}/><aside className="n9-drawer wide sh-dr" role="dialog" aria-modal="true" aria-label={title} onKeyDown={e=>{if(e.key!=='Tab')e.stopPropagation()}}>
  <div className="n9-dhead"><div><p className="n9-eye">Your work, ready to use</p><h2>{title}</h2></div><button className="n9-icon" aria-label="Close" onClick={onClose}><Icon n="close" s={18}/></button></div>
  <div className="sh-bar"><div className="n9-search"><Icon n="search" s={16}/><input className="n9-in" autoFocus type="search" aria-label="Search your work" placeholder="Search your work" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();grid.current?.querySelector<HTMLElement>('.sh-card')?.focus()}}}/></div>
   <button className="n9-btn" disabled={!!busy} onClick={()=>file.current?.click()}><Icon n="upload" s={14}/> Upload a file</button><input ref={file} type="file" hidden accept={ACCEPT} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void run('file',()=>workFromFile(f))}}/></div>
  {only&&<p className="n9-note">{only}</p>}{err&&<p className="n9-err" role="alert">{err}</p>}{busy&&<p className="n9-note" role="status">Preparing the picture…</p>}
  {parts?<section className="n9-sec"><div className="sh-ph"><button className="n9-btn n9-sm" onClick={()=>setParts(null)}>Back</button><h3>{parts.it.title}</h3></div><p className="n9-note">{parts.it.studio==='Poster'?'Which page?':'Which screen?'}</p>
    <ul className="sh-parts">{parts.list.map((p,i)=><li key={p.page}><button className="n9-btn" autoFocus={!i} disabled={!!busy} onClick={()=>void run('part'+p.page,()=>renderWork(parts.it.studio,parts.it.id,p.page))}>{p.name}</button></li>)}</ul></section>
  :none?<div className="n9-empty"><h3>Nothing here yet</h3><p>Make something in any studio, then press “Send to” and “Save to shelf”. You can also upload a file now.</p><button className="n9-btn n9-pri" onClick={()=>file.current?.click()}>Upload a file</button></div>
  :<div ref={grid} onKeyDown={keys}>
   <section className="n9-sec"><h3 className="n9-mono">On your shelf{shelf.list?` (${sh.length})`:''}</h3>{shelf.err?<p className="n9-err" role="alert">The shelf could not be read. Reload the page to try again.</p>:shelf.list===null?<div className="sh-grid">{[0,1,2].map(i=><i key={i} className="n9-skel sh-sk"/>)}</div>:!shelf.list.length?<p className="n9-note">Empty for now. In any studio, press “Send to” and “Save to shelf”.</p>:!sh.length?<p className="n9-note">No match on the shelf.</p>
     :<div className="sh-grid">{sh.map(i=><button key={i.id} className="sh-card" disabled={!!busy} onClick={()=>void run(i.id,()=>getShelf(i.id))}><span className="sh-th">{i.thumb?<img src={i.thumb} alt="" loading="lazy"/>:<Icon n="gallery" s={24}/>}</span><b>{i.name}</b><small>{facts(i)}</small></button>)}</div>}</section>
   <section className="n9-sec"><h3 className="n9-mono">Your projects{proj?` (${pr.length})`:''}</h3>{have.length>1&&<div className="n9-chips" role="group" aria-label="Studio">{['All',...have].map(s=><button key={s} className="n9-chip" aria-pressed={st===s} onClick={()=>setSt(s)}>{s}</button>)}</div>}
    {proj===null?<div className="sh-grid">{[0,1,2].map(i=><i key={i} className="n9-skel sh-sk"/>)}</div>:!proj.length?<p className="n9-note">No other projects yet.</p>:!pr.length?<p className="n9-note">No project matches.</p>
     :<div className="sh-grid">{pr.map(i=><button key={i.uid} className="sh-card" disabled={!!busy} aria-busy={busy===i.uid} onClick={()=>void open(i)}><span className="sh-th" aria-hidden="true"><Lazy h={96}>{()=><Thumb it={i}/>}</Lazy></span><b>{i.title}</b><small>{i.studio}</small></button>)}</div>}</section></div>}
 </aside></div>,document.body)}
/** The shelf as a page: rename, download, remove (with Undo), add files. Lives in My Projects. */
export function ShelfGrid(){const{list,err}=useShelf();const[ren,setRen]=useState('');const[v,setV]=useState('');const[busy,setBusy]=useState(false);const file=useRef<HTMLInputElement>(null);
 const save=async(i:ShelfItem)=>{setRen('');if(v.trim()&&v.trim()!==i.name)try{await renameShelf(i.id,v)}catch{toast({msg:'The name could not be saved. The old one is kept.',kind:'error'})}};
 const up=async(fs:File[])=>{setBusy(true);for(const f of fs)try{const r=await addShelf(await workFromFile(f));toast({msg:r.isNew?`“${r.item.name}” is on your shelf`:`“${r.item.name}” was already on your shelf`})}catch(e){toast({msg:(e as Error).message,kind:'error',ms:9000})}setBusy(false)};
 return <section aria-label="Shelf"><div className="sh-top"><p className="n9-note">Finished pieces, ready to place in any studio. Work that already uses one keeps its own copy.</p><button className="n9-btn n9-sm" disabled={busy} onClick={()=>file.current?.click()}><Icon n="upload" s={13}/> {busy?'Adding…':'Add files'}</button><input ref={file} type="file" hidden multiple accept={ACCEPT} onChange={e=>{const f=[...(e.target.files||[])];e.target.value='';if(f.length)void up(f)}}/></div>
  {err?<p className="n9-err" role="alert">The shelf could not be read. Reload the page to try again.</p>:list===null?<div className="sh-grid big">{[0,1,2,3].map(i=><i key={i} className="n9-skel sh-sk"/>)}</div>:!list.length?<div className="n9-empty"><h3>Your shelf is empty</h3><p>In any studio, press “Send to” and “Save to shelf”. Make a logo once, then use it on a poster, a screen and a moodboard.</p></div>
  :<div className="sh-grid big">{list.map(i=><article key={i.id} className="sh-item"><span className="sh-th">{i.thumb?<img src={i.thumb} alt={i.name} loading="lazy"/>:<Icon n="gallery" s={24}/>}</span>
    {ren===i.id?<form onSubmit={e=>{e.preventDefault();void save(i)}}><input className="n9-in" autoFocus aria-label="Name" maxLength={80} value={v} onChange={e=>setV(e.target.value)} onBlur={()=>void save(i)} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setV(i.name);setRen('')}}}/></form>:<b>{i.name}</b>}
    <small>{facts(i)} · {kb(i.size)}{i.source&&<> · from <SrcLink s={i.source}/></>}</small>
    <div className="sh-act"><button className="n9-btn n9-sm" onClick={()=>{setV(i.name);setRen(i.id)}}>Rename</button><button className="n9-btn n9-sm" onClick={()=>void getShelf(i.id).then(r=>r?download(i.name+'.'+i.kind,r.blob,r.blob.type):toast({msg:'This file is missing.',kind:'error'}))}>Download</button><button className="n9-btn n9-sm n9-danger" aria-label={`Remove ${i.name} from the shelf`} onClick={()=>void removeWithUndo(i)}>Remove</button></div></article>)}</div>}</section>}
