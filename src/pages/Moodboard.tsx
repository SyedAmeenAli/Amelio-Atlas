import {useMemo,useState} from 'react';
import Art from '../components/Art';
import {Modal} from '../components/MbDialogs';
import MbEditor from '../components/MbEditor';
import {Board,TEMPLATE_LIST,TYPES,createBoard,deleteBoard,duplicateBoard,patchBoard,saveAsset,typeForTemplate,useAssetUrl,useMB,ACCEPT_IMG} from '../lib/moodboard';
import '../moodboard.css';

const fmt=(t:number)=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const FILTERS:[string,string][]=[['all','All templates'],['website','Website'],['brand','Brand identity'],['app','Mobile app'],['poster','Poster'],['product','Packaging'],['social','Social media'],['interior','Interior'],['portfolio','Portfolio'],['blank','Custom']];

export default function Moodboard({id,sub}:{id?:string;sub?:string}){
 const{boards}=useMB();
 if(id==='templates')return <Templates/>;
 const b=id?boards.find(x=>x.id===id):undefined;
 if(b)return <MbEditor id={b.id}/>;
 return <Dashboard missing={!!id}/>}

// ---- first screen: the user's own moodboards ----
function Dashboard({missing}:{missing:boolean}){
 const{boards}=useMB();const[q,setQ]=useState('');const[sort,setSort]=useState('recent');const[type,setType]=useState('');const[arch,setArch]=useState(false);const[mk,setMk]=useState<string|null>(null);
 const list=useMemo(()=>{const s=q.trim().toLowerCase();let r=boards.filter(b=>!!b.archived===arch&&(!type||b.type===type)&&(!s||b.title.toLowerCase().includes(s)||b.desc.toLowerCase().includes(s)||b.client.toLowerCase().includes(s)));
  if(sort==='recent')r=[...r].sort((a,c)=>c.updated-a.updated);else if(sort==='created')r=[...r].sort((a,c)=>c.created-a.created);else if(sort==='az')r=[...r].sort((a,c)=>a.title.localeCompare(c.title));else if(sort==='status')r=[...r].sort((a,c)=>a.status.localeCompare(c.status));return r},[boards,q,sort,type,arch]);
 const active=boards.filter(b=>!b.archived).length;
 return <div className="mbp"><div className="mb-wrap">
  <p className="mb-eye">CREATE / VISUAL DIRECTION</p>
  <div className="mb-top"><div><h1>Moodboards<i>.</i></h1><p className="mb-lead">Bring every part of a project together: colours, typography, imagery, references, notes and decisions.</p></div>
   <div className="mb-row"><button className="mb-b pri" onClick={()=>setMk('blank')}>+ New moodboard</button><a className="mb-b" href="#/moodboard/templates">Start from a template</a></div></div>
  {missing&&<p className="mb-err" role="alert">That moodboard was not found. It may have been deleted. Your other boards are below.</p>}
  {boards.length===0?<Empty onNew={()=>setMk('blank')}/>:<>
   <div className="mb-bar"><label className="mb-search"><span className="sr">Search moodboards</span><input type="search" placeholder="Search names and descriptions" value={q} onChange={e=>setQ(e.target.value)}/></label>
    <select aria-label="Project type" value={type} onChange={e=>setType(e.target.value)}><option value="">All types</option>{TYPES.map(t=><option key={t}>{t}</option>)}</select>
    <select aria-label="Sort" value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Recently edited</option><option value="created">Recently created</option><option value="az">Name A–Z</option><option value="status">Status</option></select>
    <button className="mb-b sm" aria-pressed={arch} onClick={()=>setArch(!arch)}>{arch?'Showing archived':'Show archived'}</button></div>
   <div className="mb-grid"><button className="mb-newcard" onClick={()=>setMk('blank')}><span>＋</span><b>New moodboard</b></button>{list.map(b=><Card key={b.id} b={b}/>)}</div>
   {!list.length&&<p className="mb-empty">{arch?'No archived moodboards.':'No moodboard matches your search.'}</p>}
   <p className="mb-note">{active} moodboard{active===1?'':'s'} saved in this browser. There is no cloud sync: export JSON from a board to keep a backup.</p></>}
 </div>{mk&&<CreateDialog template={mk} onClose={()=>setMk(null)}/>}</div>}

function Empty({onNew}:{onNew:()=>void}){
 return <section className="mb-empty-hero"><svg viewBox="0 0 420 260" role="img" aria-label="A sketch of a moodboard with colour swatches, a type sample and image frames"><rect x="8" y="8" width="404" height="244" rx="6" fill="var(--soft,#F2E9DE)" stroke="currentColor" strokeWidth="1.5"/><rect x="28" y="28" width="150" height="104" fill="#F04E18"/><circle cx="68" cy="68" r="14" fill="#FFD21E"/><rect x="190" y="28" width="46" height="46" fill="#171513"/><rect x="244" y="28" width="46" height="46" fill="#F6D0B7"/><rect x="298" y="28" width="46" height="46" fill="#BFB6AA"/><rect x="352" y="28" width="40" height="46" fill="#F8F0E7" stroke="currentColor"/><text x="196" y="124" fontFamily="Archivo" fontWeight="800" fontSize="52" fill="currentColor">Aa</text><rect x="28" y="146" width="104" height="82" fill="none" stroke="currentColor" strokeDasharray="5 4"/><rect x="144" y="146" width="104" height="82" fill="none" stroke="currentColor" strokeDasharray="5 4"/><path d="M270 160h122M270 176h98M270 192h110M270 208h70" stroke="currentColor" strokeWidth="2"/></svg>
  <div><h2>Start with an idea. Build its visual direction here.</h2><p>Add a few colours, collect images, choose type and keep your project decisions together.</p><div className="mb-row"><button className="mb-b pri" onClick={onNew}>Create your first moodboard</button><a className="mb-b" href="#/moodboard/templates">Start from a template</a></div></div></section>}

function Cover({b}:{b:Board}){
 const cid=b.cover?.startsWith('asset:')?b.cover.slice(6):undefined;const img=b.items.find(i=>i.id===b.cover&&i.type==='image')||b.items.find(i=>i.type==='image'&&i.data.ref!=='upload')||b.items.find(i=>i.type==='image');
 const up=useAssetUrl(cid||(img&&img.data.ref==='upload'?img.data.asset:undefined));const src=cid||(img?.data.ref==='upload')?up:img?(img.data.thumb||img.data.url||img.data.full):'';
 if(src)return <img src={src} alt="" loading="lazy"/>;
 const cols:string[]=[];b.items.forEach(i=>{if(i.type==='color')cols.push(i.data.hex);if(i.type==='palette')i.data.colors.forEach((c:any)=>cols.push(c.hex))});
 if(cols.length)return <div className="mb-collage">{cols.slice(0,8).map((c,i)=><span key={i} style={{background:c}}/>)}</div>;
 return <Art seed={b.id} label=""/>}

function Card({b}:{b:Board}){
 const[ren,setRen]=useState(false);const[v,setV]=useState(b.title);const[cov,setCov]=useState(false);
 const n=b.items.filter(i=>i.type!=='section'&&i.type!=='label').length;
 const del=()=>{if(window.confirm('Delete “'+b.title+'” and everything on it ('+n+' item'+(n===1?'':'s')+')? This cannot be undone.'))deleteBoard(b.id)};
 return <article className="mb-card"><a className="cv" href={'#/moodboard/'+b.id} aria-label={'Open '+b.title}><Cover b={b}/></a>
  <div className="bd">{ren?<form className="mb-row" onSubmit={e=>{e.preventDefault();if(v.trim()){patchBoard(b.id,{title:v.trim()});setRen(false)}}}><input autoFocus value={v} onChange={e=>setV(e.target.value)} aria-label="New name"/><button className="mb-b sm" type="submit">Save</button><button className="mb-b sm" type="button" onClick={()=>setRen(false)}>Cancel</button></form>
   :<h3><a href={'#/moodboard/'+b.id}>{b.title}</a></h3>}
   <div className="mb-meta"><span>{b.type}</span><span>{b.status}</span><span>{n} item{n===1?'':'s'}</span><span>Edited {fmt(b.updated)}</span></div>
   {b.desc&&<p>{b.desc}</p>}
   <div className="mb-acts"><a className="mb-b sm" href={'#/moodboard/'+b.id}>Open</a><button className="mb-b sm" onClick={()=>{setRen(true);setV(b.title)}}>Rename</button><button className="mb-b sm" onClick={()=>duplicateBoard(b.id)}>Duplicate</button><button className="mb-b sm" onClick={()=>setCov(true)}>Change cover</button><button className="mb-b sm" onClick={()=>patchBoard(b.id,{archived:!b.archived})}>{b.archived?'Restore':'Archive'}</button><button className="mb-b sm dng" onClick={del}>Delete</button></div></div>
  {cov&&<CoverDialog b={b} onClose={()=>setCov(false)}/>}</article>}

function CoverDialog({b,onClose}:{b:Board;onClose:()=>void}){
 const imgs=b.items.filter(i=>i.type==='image');const[err,setErr]=useState('');
 return <Modal title="Change cover" onClose={onClose}>{err&&<p className="mb-err" role="alert">{err}</p>}
  <label className="mb-drop"><span>Upload a cover image</span><small>PNG, JPG, WebP or SVG</small><input type="file" accept={ACCEPT_IMG.join(',')} onChange={async e=>{const f=e.target.files?.[0];if(!f)return;if(!ACCEPT_IMG.includes(f.type)){setErr('Use PNG, JPG, WebP or SVG.');return}try{patchBoard(b.id,{cover:'asset:'+await saveAsset(f)});onClose()}catch(x:any){setErr(String(x.message||x))}}}/></label>
  {imgs.length>0&&<><p className="mb-hint">Or choose an image already on the board:</p><div className="mb-pick">{imgs.map(i=><CoverPick key={i.id} it={i} on={()=>{patchBoard(b.id,{cover:i.id});onClose()}}/>)}</div></>}
  <footer><button className="mb-b" onClick={()=>{patchBoard(b.id,{cover:undefined});onClose()}}>Use automatic cover</button></footer></Modal>}
function CoverPick({it,on}:{it:any;on:()=>void}){const u=useAssetUrl(it.data.ref==='upload'?it.data.asset:undefined);const s=it.data.ref==='upload'?u:(it.data.thumb||it.data.url);return <button type="button" onClick={on}>{s&&<img src={s} alt={it.title}/>}<span>{it.title}</span></button>}

// ---- create ----
export function CreateDialog({template,onClose}:{template:string;onClose:()=>void}){
 const[name,setName]=useState('');const[type,setType]=useState(template==='blank'?'Custom project':typeForTemplate(template));const[desc,setDesc]=useState('');const[client,setClient]=useState('');const[tpl,setTpl]=useState(template);const[err,setErr]=useState('');const[cov,setCov]=useState<File|null>(null);
 const go=async(e:any)=>{e.preventDefault();if(!name.trim()){setErr('Give the moodboard a name.');return}const b=createBoard({title:name,type,desc,client,template:tpl});if(cov){try{patchBoard(b.id,{cover:'asset:'+await saveAsset(cov)},false)}catch{}}location.hash='#/moodboard/'+b.id;onClose()};
 return <Modal title="New moodboard" onClose={onClose}><form onSubmit={go}>
  <label className="mb-f"><span>Name (required)</span><input value={name} onChange={e=>{setName(e.target.value);setErr('')}} placeholder="e.g. Nila — Website Redesign"/></label>
  <div className="mb-g2"><label className="mb-f"><span>Project type</span><select value={type} onChange={e=>setType(e.target.value)}>{TYPES.map(t=><option key={t}>{t}</option>)}</select></label>
   <label className="mb-f"><span>Client or brand (optional)</span><input value={client} onChange={e=>setClient(e.target.value)}/></label></div>
  <label className="mb-f"><span>Description (optional)</span><input value={desc} onChange={e=>setDesc(e.target.value)} placeholder="A short note about what you're making..."/></label>
  <label className="mb-f"><span>Starting structure</span><select value={tpl} onChange={e=>{setTpl(e.target.value);if(e.target.value!=='blank')setType(typeForTemplate(e.target.value))}}>{TEMPLATE_LIST.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select><small>Templates add empty sections only. No made-up content.</small></label>
  <label className="mb-f"><span>Cover image (optional)</span><input type="file" accept={ACCEPT_IMG.join(',')} onChange={e=>setCov(e.target.files?.[0]||null)}/></label>
  {err&&<p className="mb-err" role="alert">{err}</p>}<footer><button type="button" className="mb-b" onClick={onClose}>Cancel</button><button type="submit" className="mb-b pri">Create moodboard</button></footer></form></Modal>}

// ---- template picker ----
function Wire({k}:{k:string}){
 const A=k==='app'?'Screens / references':k==='brand'?'Logo / mark exploration':k==='poster'?'Visual references':k==='product'?'Material / texture':'Visual direction / references';
 return <div className="wf"><div className="l"><b>Project overview</b><i/><i/><i/><b>Keywords</b><div className="pills"><u/><u/><u/><u/></div></div>
  <div className="c"><div className={'hero'+(k==='app'?' phone':'')}><span>＋</span></div><b>{A}</b><div className="tiles"><u>＋</u><u>＋</u><u>＋</u></div></div>
  <div className="r"><b>Colour palette</b><div className="sws"><u/><u/><u/><u/><u>＋</u></div><b>Typography</b><div className="aas"><u>Aa</u><u>Aa</u><u>Aa</u></div></div></div>}
function Templates(){
 const[f,setF]=useState('all');const[mk,setMk]=useState<string|null>(null);
 const L=TEMPLATE_LIST.filter(([k])=>f==='all'||k===f);
 return <div className="mbp"><div className="mb-wrap">
  <div className="mb-top"><div><p className="mb-eye"><a href="#/moodboard">← Moodboards</a></p><h1 className="sm">Templates<i>.</i></h1><p className="mb-lead">Start with a structured board for your project. Choose a template and make it your own.</p></div></div>
  <div className="mb-chips" role="group" aria-label="Filter templates">{FILTERS.map(([k,l])=><button key={k} className="mb-chip" aria-pressed={f===k} onClick={()=>setF(k)}>{l}</button>)}</div>
  <div className="mb-tpls">{L.map(([k,l,d])=><article key={k} className="mb-tpl"><header><span className="mb-tag">{k==='blank'?'CUSTOM':l.toUpperCase()}</span><h3>{k==='blank'?'Blank moodboard':l+' moodboard'}</h3></header>{k==='blank'?<div className="wf blank"><div><span>＋</span><b>Start from a blank canvas</b><small>Add images, colours, fonts, notes, references and anything you need.</small></div></div>:<Wire k={k}/>}
   <footer><small>{d}</small><button className="mb-b pri" onClick={()=>setMk(k)}>Use template</button></footer></article>)}</div>
 </div>{mk&&<CreateDialog template={mk} onClose={()=>setMk(null)}/>}</div>}
