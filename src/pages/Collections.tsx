import {download} from '../lib/io';
import {Cols,useCols as useStore} from '../lib/collections';
import {useMemo,useRef,useState} from 'react';import Art from '../components/Art';
import {confirmDialog} from '../lib/feedback';
import Icon from '../components/Icons';
// Collections: personal sets of references. Items are saved from the Inspiration Gallery (link + credit only, never the image file).
// Storage: the shared store in lib/collections = { [name]: item[] } (shared with the gallery), atlas.colmeta = { [name]: {desc,tags,cover} }, atlas.colorder = name[].
type Item={id:string;kind:string;title:string;creator:string;license:string;licenseUrl?:string;source:string;thumb:string;full?:string};
type Meta={desc?:string;tags?:string[];cover?:string};
const M='atlas.colmeta',O='atlas.colorder';
const rd=<T,>(k:string,d:T):T=>{try{return JSON.parse(localStorage.getItem(k)||'')??d}catch{return d}};
const wr=(k:string,v:unknown)=>localStorage.setItem(k,JSON.stringify(v));
function useCols(){
 const[v,setV]=useState(0);const bump=()=>setV(x=>x+1);
 const[boards,setBoards]=useStore() as unknown as [Record<string,Item[]>,(b:Cols)=>void];const meta:Record<string,Meta>=useMemo(()=>rd(M,{}),[v]);const ord:string[]=useMemo(()=>rd(O,[]),[v]);
 const names=[...ord.filter(n=>n in boards),...Object.keys(boards).filter(n=>!ord.includes(n))];
 const save=(b:Record<string,Item[]>,m:Record<string,Meta>,o:string[])=>{setBoards(b);wr(M,m);wr(O,o);bump()};
 return{boards,meta,names,save}}
const cover=(items:Item[],m?:Meta)=>m?.cover&&items.find(i=>i.id===m.cover)?.thumb||items[0]?.thumb;
export default function Collections({id}:{id?:string}){
 const c=useCols();const name=id?decodeURIComponent(id):'';const[tab,setTab]=useState<'sets'|'all'>('sets');
 if(name&&name in c.boards)return <Detail name={name} c={c}/>;
 return <><div className="ed" style={{paddingBottom:0}}><div role="tablist" aria-label="Collections views" className="seg" style={{marginTop:6}}>
   <button role="tab" aria-selected={tab==='sets'} onClick={()=>setTab('sets')}>Collections</button>
   <button role="tab" aria-selected={tab==='all'} onClick={()=>setTab('all')}>All saved</button></div></div>
  {tab==='sets'?<List c={c} missing={!!name}/>:<AllSaved c={c}/>}</>}
// A flat view of every saved reference, across all collections. It reads the same storage, so it is a view of Collections and not a second library.
function AllSaved({c}:{c:ReturnType<typeof useCols>}){
 const seen=new Map<string,{it:Item;in:string[]}>();for(const n of c.names)for(const it of c.boards[n]){const e=seen.get(it.id);if(e)e.in.push(n);else seen.set(it.id,{it,in:[n]})}
 const all=[...seen.values()];
 return <div className="ed"><div className="ed-top"><div><p className="ed-eye">Collections / All saved</p><h1 className="ed-h1 serif">All saved<i>.</i></h1>
  <p className="ed-lead serif">{all.length} unique reference{all.length===1?'':'s'} across {c.names.length} collection{c.names.length===1?'':'s'}. This is a view of your collections, not a separate library: removing a reference happens inside its collection.</p></div></div>
  {all.length===0?<p className="ed-lead">Nothing saved yet. Press the bookmark on any image in the <a href="#/discover">Inspiration Gallery</a>.</p>:
  <div className="ed-grid" style={{['--cols' as any]:4,marginTop:12}}>{all.map(({it,in:ins})=><article key={it.id} className="ed-card" style={{minHeight:0}}>
   <img src={it.thumb} alt={it.title} loading="lazy" style={{width:'100%',aspectRatio:'4/3',objectFit:'contain',background:'var(--surface-muted)'}}/>
   <div style={{padding:'10px 4px'}}><strong style={{display:'block',font:'700 14px var(--font-display)'}}>{it.title}</strong>
    <span className="ed-mono" style={{textTransform:'none',letterSpacing:0}}>{it.creator||'Unknown'} · {it.license}</span>
    <span className="ed-mono" style={{display:'block',marginTop:4}}>In: {ins.join(', ')}</span></div></article>)}</div>}</div>}
function List({c,missing}:{c:ReturnType<typeof useCols>;missing:boolean}){
 const[nn,setNn]=useState('');const[q,setQ]=useState('');const[sort,setSort]=useState('mine');const[ask,setAsk]=useState('');const[ren,setRen]=useState('');const[rv,setRv]=useState('');const[msg,setMsg]=useState('');const inp=useRef<HTMLInputElement>(null);
 const{boards,meta,names,save}=c;
 const create=()=>{const n=nn.trim();if(!n)return;if(n in boards){setMsg('A collection called “'+n+'” already exists.');return}save({...boards,[n]:[]},meta,[...names,n]);setNn('');setMsg('Created “'+n+'”. Add references from the Inspiration Gallery.')};
 const dup=(n:string)=>{let k=n+' copy',i=2;while(k in boards)k=n+' copy '+i++;save({...boards,[k]:[...boards[n]]},{...meta,[k]:{...meta[n]}},[...names,k]);setMsg('Duplicated as “'+k+'”.')};
 const del=(n:string)=>{const{[n]:_,...b}=boards;const{[n]:__,...m}=meta;save(b,m,names.filter(x=>x!==n));setAsk('');setMsg('Deleted “'+n+'”. The images themselves were never stored, only links.')};
 const rename=(n:string)=>{const t=rv.trim();if(!t||t===n){setRen('');return}if(t in boards){setMsg('That name is taken.');return}const b:Record<string,Item[]>={};const m:Record<string,Meta>={};for(const k of names){b[k===n?t:k]=boards[k];if(meta[k])m[k===n?t:k]=meta[k]}save(b,m,names.map(k=>k===n?t:k));setRen('');setMsg('Renamed to “'+t+'”.')};
 const move=(n:string,d:number)=>{const i=names.indexOf(n),j=i+d;if(j<0||j>=names.length)return;const o=[...names];[o[i],o[j]]=[o[j],o[i]];save(boards,meta,o)};
 const upd=(n:string)=>Math.max(0,...boards[n].map((x:any)=>x.at||0));
 const ql=q.trim().toLowerCase();let shown=names.filter(n=>!ql||(n+' '+(meta[n]?.desc||'')+' '+(meta[n]?.tags||[]).join(' ')).toLowerCase().includes(ql));
 if(sort==='az')shown=[...shown].sort((a,b)=>a.localeCompare(b));else if(sort==='size')shown=[...shown].sort((a,b)=>boards[b].length-boards[a].length);else if(sort==='recent')shown=[...shown].sort((a,b)=>upd(b)-upd(a));
 const fmt=(t:number)=>new Date(t).toLocaleDateString('en-GB',{month:'short',day:'numeric'}).toUpperCase();
 return <div className="ed">
  <div className="ed-top"><div><p className="ed-eye">Discover / Your sets</p><h1 className="ed-h1 serif">Collections<i>.</i></h1>
   <p className="ed-lead serif">Your own sets of references. Save from the Inspiration Gallery, then name, tag, reorder and tidy them here. Looking for editor-picked sets instead? See <a href="#/boards">Curated Boards</a>.</p></div>
   <aside className="ed-note" aria-label="How it works"><h2>How it works</h2><ol><li>Name a collection below.</li><li>In the gallery, press the bookmark on any image and choose it.</li><li>Open it here to add notes, tags and a cover.</li></ol></aside></div>
  {missing&&<p role="alert" style={{color:'var(--terra)'}}>That collection no longer exists.</p>}
  <form onSubmit={e=>{e.preventDefault();create()}} style={{display:'flex',gap:14,alignItems:'end',flexWrap:'wrap',margin:'6px 0 8px'}}>
   <label style={{flex:'1 1 280px',maxWidth:570}}><span className="ed-mono" style={{display:'block',marginBottom:8}}>New collection</span><input ref={inp} className="ed-sel" style={{width:'100%',height:46,fontFamily:"'IBM Plex Mono',monospace"}} value={nn} onChange={e=>setNn(e.target.value)} placeholder="e.g. Swiss posters"/></label>
   <button className="ed-btn or" type="submit" disabled={!nn.trim()} style={{height:46,borderRadius:999}}>＋ Create</button>
   {names.length>1&&<><label className="ed-search" style={{marginLeft:'auto',height:46}}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.6"/></svg><input type="search" aria-label="Filter collections" value={q} onChange={e=>setQ(e.target.value)} placeholder="Filter by name or tag"/></label>
    <select className="ed-sel" style={{height:46}} aria-label="Sort collections" value={sort} onChange={e=>setSort(e.target.value)}><option value="mine">My order</option><option value="recent">Recently saved</option><option value="az">A–Z</option><option value="size">Most items</option></select></>}</form>
  <p className="ed-mono" role="status" aria-live="polite" style={{minHeight:18,textTransform:'none',letterSpacing:0}}>{msg}</p>
  <div className="ed-grid" style={{['--cols' as any]:4,marginTop:12}}>
   <button className="ed-card" style={{minHeight:280,border:'1.5px dashed var(--bd)',background:'transparent',cursor:'pointer',alignItems:'center',justifyContent:'center'}} onClick={()=>{inp.current?.focus();window.scrollTo({top:0,behavior:'smooth'})}}><span style={{fontSize:44,lineHeight:1}}>＋</span><span style={{font:"700 22px 'Archivo',system-ui,sans-serif",marginTop:8}}>Create a collection</span></button>
   {shown.map(n=>{const it=boards[n],cv=cover(it,meta[n]),u=upd(n);return <article key={n} className="ed-card">
    <a className="cv" href={'#/collections/'+encodeURIComponent(n)} aria-label={'Open '+n} style={{aspectRatio:'4/3'}}>{cv?<img src={cv} alt="" loading="lazy"/>:<Art seed={n} label=""/>}</a>
    <div className="bd">{ren===n?<form style={{display:'flex',gap:6}} onSubmit={e=>{e.preventDefault();rename(n)}}><input className="ed-sel" autoFocus value={rv} onChange={e=>setRv(e.target.value)} aria-label="New name" style={{flex:1,minWidth:0}}/><button className="ed-chip" type="submit">Save</button><button className="ed-chip" type="button" onClick={()=>setRen('')}>Cancel</button></form>
     :<div style={{display:'flex',justifyContent:'space-between',gap:8}}><h3><a href={'#/collections/'+encodeURIComponent(n)}>{n}</a></h3>
      <details className="ed-menu"><summary aria-label={'Actions for '+n}>⋯</summary><div role="menu"><button onClick={()=>{setRen(n);setRv(n)}}>Rename</button><button onClick={()=>dup(n)}>Duplicate</button><button onClick={()=>move(n,-1)} disabled={names.indexOf(n)===0}>Move earlier</button><button onClick={()=>move(n,1)} disabled={names.indexOf(n)===names.length-1}>Move later</button><button className="dng" onClick={()=>{void confirmDialog({title:'Delete “'+n+'”?',body:'Its '+boards[n].length+' saved reference'+(boards[n].length===1?'':'s')+' are removed with it. This cannot be undone.',confirmLabel:'Delete collection',danger:true,onConfirm:()=>del(n)})}}>Delete…</button></div></details></div>}
     <span className="ed-mono" style={{color:'var(--mut)'}}>{it.length} item{it.length===1?'':'s'}{u?' · updated '+fmt(u):''}</span>
     {ren!==n&&<div style={{display:'flex',gap:6,flexWrap:'wrap'}}><button className="ed-chip" onClick={()=>{setRen(n);setRv(n)}}>Rename</button><button className="ed-chip" onClick={()=>dup(n)}>Duplicate</button><button className="ed-chip" style={{borderColor:'var(--terra)',color:'var(--terra)'}} onClick={()=>{void confirmDialog({title:'Delete “'+n+'”?',body:'Its '+boards[n].length+' saved reference'+(boards[n].length===1?'':'s')+' are removed with it. This cannot be undone.',confirmLabel:'Delete collection',danger:true,onConfirm:()=>del(n)})}}>Delete</button></div>}
     {meta[n]?.desc&&<p>{meta[n]!.desc}</p>}
     {!!meta[n]?.tags?.length&&<div style={{display:'flex',gap:4,flexWrap:'wrap'}}>{meta[n]!.tags!.map(t=><span key={t} className="ed-mono" style={{border:'1px solid var(--bd)',padding:'2px 6px',borderRadius:3}}>{t}</span>)}</div>}
     {ask===n&&<div role="alert" style={{background:'var(--ed-soft)',border:'1px solid var(--terra)',padding:10,borderRadius:6,fontSize:13}}>Delete “{n}” and its {it.length} saved references? This cannot be undone.<div style={{display:'flex',gap:6,marginTop:8}}><button className="ed-chip" style={{borderColor:'var(--terra)',color:'var(--terra)'}} onClick={()=>del(n)}>Yes, delete</button><button className="ed-chip" onClick={()=>setAsk('')}>Cancel</button></div></div>}</div></article>})}</div>
  {names.length>0&&!shown.length&&<p className="ed-empty" style={{marginTop:16}}>No collection matches “{q}”.</p>}
  {!names.length&&<div className="ed-empty" style={{marginTop:16}}><b>No collections yet.</b><p>Create one above, or press the bookmark on any image in the gallery: a “Moodboard” collection is created for you.</p><a className="ed-btn" href="#/discover">Open the gallery</a></div>}
 </div>}
function Detail({name,c}:{name:string;c:ReturnType<typeof useCols>}){
 const{boards,meta,names,save}=c;const items=boards[name];const m=meta[name]||{};const[tagIn,setTagIn]=useState('');const[msg,setMsg]=useState('');
 const setItems=(it:Item[])=>save({...boards,[name]:it},meta,names);const setMeta=(p:Meta)=>save(boards,{...meta,[name]:{...m,...p}},names);
 const mv=(i:number,d:number)=>{const j=i+d;if(j<0||j>=items.length)return;const a=[...items];[a[i],a[j]]=[a[j],a[i]];setItems(a)};
 const credit=(x:Item)=>`"${x.title}" by ${x.creator}, ${x.license}${x.licenseUrl?' ('+x.licenseUrl+')':''}. Source: ${x.source}`;
 return <div className="ed">
  <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}><a className="ed-chip" href="#/collections">← All collections</a><button className="ed-chip" style={{borderColor:'var(--terra)',color:'var(--terra)'}} onClick={()=>{void confirmDialog({title:'Delete “'+name+'”?',body:'Its '+items.length+' saved references are removed with it. This cannot be undone.',confirmLabel:'Delete collection',danger:true,onConfirm:()=>{const{[name]:_,...bb}=boards;const{[name]:__,...mm}=meta;save(bb,mm,names.filter(x=>x!==name));location.hash='#/collections'}})}}>Delete this collection</button></div>
  <p className="ed-eye" style={{marginTop:18}}>Collection · {items.length} reference{items.length===1?'':'s'}</p><h1 className="ed-h1 serif">{name}<i>.</i></h1>
  <div className="grid g2" style={{gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',margin:'8px 0 18px'}}>
   <label className="f">Description<textarea className="in" rows={2} value={m.desc||''} onChange={e=>setMeta({desc:e.target.value})} placeholder="What is this set for?"/></label>
   <div><label className="f">Add a tag<span className="row"><input className="in" style={{flex:1}} value={tagIn} onChange={e=>setTagIn(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();const t=tagIn.trim();if(t&&!(m.tags||[]).includes(t))setMeta({tags:[...(m.tags||[]),t]});setTagIn('')}}} placeholder="press Enter"/></span></label>
    <div className="row" style={{gap:4,marginTop:6}}>{(m.tags||[]).map(t=><button key={t} className="tag o" style={{cursor:'pointer'}} onClick={()=>setMeta({tags:(m.tags||[]).filter(x=>x!==t)})} aria-label={'Remove tag '+t}>{t} ×</button>)}</div></div></div>
  {items.length>0&&<div className="row" style={{gap:8}}><button className="chip" onClick={()=>download(name.replace(/\W+/g,'-')+'-credits.txt',items.map(credit).join('\n\n'))}>Download all credits</button><button className="chip" onClick={()=>download(name.replace(/\W+/g,'-')+'.json',JSON.stringify({board:name,exported:new Date().toISOString(),items},null,1),'application/json')}>Download list (JSON)</button></div>}
  <p className="note" role="status" aria-live="polite" style={{minHeight:20}}>{msg}</p>
  {!items.length&&<div className="card" style={{maxWidth:560}}><b>Nothing here yet.</b><p className="note">Open the gallery, press Save on an image and pick “{name}”.</p><a className="btn" href="#/discover">Open the gallery</a></div>}
  <div className="colitems">{items.map((x,i)=><figure key={x.id} className="pin" style={{margin:0}}>
   <img src={x.thumb} alt={x.title} loading="lazy" style={{aspectRatio:'4/3',objectFit:'cover'}}/>
   <figcaption className="cap"><b title={x.title}>{x.title}</b><span>{x.creator} · {x.license}</span>
    <span className="row" style={{gap:4,marginTop:6}}>
     <button className="chip" onClick={()=>mv(i,-1)} disabled={i===0} aria-label={'Move '+x.title+' earlier'}>←</button><button className="chip" onClick={()=>mv(i,1)} disabled={i===items.length-1} aria-label={'Move '+x.title+' later'}>→</button>
     <button className="chip" aria-pressed={m.cover===x.id} onClick={()=>{setMeta({cover:x.id});setMsg('Cover set.')}}>{m.cover===x.id?'Cover ✓':'Set cover'}</button>
     {x.source.startsWith('#')?<a className="chip" href={x.source}>Open</a>:<a className="chip" href={x.source} target="_blank" rel="noreferrer noopener">Source</a>}
     <button className="chip" onClick={()=>{navigator.clipboard?.writeText(credit(x));setMsg('Credit copied.')}}>Credit</button>
     <button className="chip" onClick={()=>{setItems(items.filter(y=>y.id!==x.id));setMsg('Removed from this collection (the original is untouched).')}} aria-label={'Remove '+x.title}>Remove</button></span></figcaption></figure>)}</div>
 </div>}
