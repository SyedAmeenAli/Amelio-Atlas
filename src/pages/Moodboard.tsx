import {useMemo,useRef,useState} from 'react';
import Icon from '../components/Icons';
import {PW,fileShape,starter} from '../lib/mbQuick';
import {toast} from '../lib/feedback';
import {softDelete} from '../lib/projectsHub';
import Art from '../components/Art';
import {Modal} from '../components/MbDialogs';
import MbEditor from '../components/MbEditor';
import {Board,TEMPLATE_LIST,TYPES,createBoard,deleteBoard,duplicateBoard,patchBoard,saveAsset,typeForTemplate,useAssetUrl,addItem,useMB,ACCEPT_IMG} from '../lib/moodboard';
import '../moodboard.css';

const fmt=(t:number)=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const FILTERS:[string,string][]=[['all','All templates'],['website','Website'],['brand','Brand identity'],['app','Mobile app'],['poster','Poster'],['product','Packaging'],['social','Social media'],['interior','Interior'],['portfolio','Portfolio'],['blank','Custom']];

export default function Moodboard({id,sub}:{id?:string;sub?:string}){
 const{boards}=useMB();
 if(id==='templates')return <Templates/>;
 const b=id?boards.find(x=>x.id===id):undefined;
 if(b)return <MbEditor id={b.id}/>;
 return <Dashboard missing={!!id}/>}

// ---- first screen: one question, then the user's own moodboards ----
const IDEAS=['cosy coffee shop','modern finance app','organic skincare','jazz festival poster','kids learning app'];
/** Makes a board from picture files and opens it. */
async function boardFrom(files:File[]){const ok=files.filter(f=>ACCEPT_IMG.includes(f.type));if(!ok.length){toast({msg:'Those are not pictures. Use PNG, JPG, WebP or SVG.',kind:'error'});return}
 const got:{f:File;asset:string;h:number}[]=[];let err='';for(const f of ok)try{const asset=await saveAsset(f);got.push({f,asset,h:Math.round(PW/await fileShape(f))})}catch(e){err=(e as Error).message||'A picture could not be saved.'}
 if(!got.length){toast({msg:err,kind:'error'});return}const b=createBoard({title:'Untitled moodboard'});const n=Math.min(4,Math.ceil(Math.sqrt(got.length*1.5)));const hs=new Array(n).fill(0);
 for(const g of got){const c=hs.indexOf(Math.min(...hs));addItem(b.id,{type:'image',title:g.f.name.replace(/\.[^.]+$/,''),note:'',tags:[],w:PW,h:g.h,x:c*(PW+20),y:hs[c],data:{ref:'upload',quick:true,asset:g.asset,alt:g.f.name,caption:'',fit:'cover',use:'reference'}});hs[c]+=g.h+20}
 if(err)toast({msg:err,kind:'error'});location.hash='#/moodboard/'+b.id}
function Dashboard({missing}:{missing:boolean}){
 const{boards}=useMB();const[q,setQ]=useState('');const[sort,setSort]=useState('recent');const[type,setType]=useState('');const[arch,setArch]=useState(false);const[t,setT]=useState('');const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const[over,setOver]=useState(false);const up=useRef<HTMLInputElement>(null);
 const list=useMemo(()=>{const s=q.trim().toLowerCase();let r=boards.filter(b=>!!b.archived===arch&&(!type||b.type===type)&&(!s||b.title.toLowerCase().includes(s)||b.desc.toLowerCase().includes(s)||b.client.toLowerCase().includes(s)));
  if(sort==='recent')r=[...r].sort((a,c)=>c.updated-a.updated);else if(sort==='created')r=[...r].sort((a,c)=>c.created-a.created);else if(sort==='az')r=[...r].sort((a,c)=>a.title.localeCompare(c.title));else if(sort==='status')r=[...r].sort((a,c)=>a.status.localeCompare(c.status));return r},[boards,q,sort,type,arch]);
 const old=boards.filter(b=>b.archived).length;
 const make=async(w:string)=>{if(!w.trim()||busy)return;setT(w);setBusy(true);setErr('');try{const r=await starter(w);if(!r.pics)toast({msg:'No free pictures came back for that, so the board has colours and fonts only.'});location.hash='#/moodboard/'+r.id}catch(e){setErr((e as Error).message||'It could not be made. Try again.');setBusy(false)}};
 return <div className="mbp" onDragOver={e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();setOver(true)}}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setOver(false)}} onDrop={e=>{if(e.dataTransfer.files.length){e.preventDefault();setOver(false);void boardFrom([...e.dataTransfer.files])}}}>{over&&<div className="mb-over fixed" aria-hidden="true">Drop pictures to start a board</div>}<div className="mb-wrap">
  <section className="mb-ask"><h1>Moodboard<i>.</i></h1><p className="mb-lead">Say what you are designing. You get pictures, colours and fonts on one board.</p>
   <form onSubmit={e=>{e.preventDefault();void make(t)}}><input aria-label="What are you designing?" placeholder="What are you designing?" value={t} onChange={e=>setT(e.target.value)} disabled={busy}/><button className="mb-b pri" disabled={busy||!t.trim()}>{busy?'Collecting…':'Make me a board'}</button></form>
   <p className="mb-askn" role="status">{busy?'Finding free pictures, colours and fonts. This takes a few seconds.':err}</p>
   {!busy&&<div className="mb-ideas"><span>Try</span>{IDEAS.map(x=><button key={x} className="mb-chip" onClick={()=>void make(x)}>{x}</button>)}</div>}
   <div className="mb-ways"><button onClick={()=>{location.hash='#/moodboard/'+createBoard({title:'Untitled moodboard'}).id}}><Icon n="plus" s={20}/><span><b>Empty board</b><small>Start with nothing on it</small></span></button><button onClick={()=>up.current?.click()}><Icon n="upload" s={20}/><span><b>From my pictures</b><small>Choose files, or drop them here</small></span></button><a href="#/moodboard/templates"><Icon n="grid" s={20}/><span><b>From a template</b><small>Titled boxes to fill in</small></span></a></div>
   <input ref={up} type="file" hidden multiple accept={ACCEPT_IMG.join(',')} onChange={e=>{void boardFrom([...(e.target.files||[])]);e.target.value=''}}/></section>
  {missing&&<p className="mb-err" role="alert">That moodboard was not found. It may have been deleted. Your other boards are below.</p>}
  {boards.length>0&&<section><div className="mb-bar"><h2>{arch?'Archived boards':'Your boards'}</h2>{boards.length>5&&<><label className="mb-search"><span className="sr">Search moodboards</span><input type="search" placeholder="Search your boards" value={q} onChange={e=>setQ(e.target.value)}/></label>
    <select aria-label="Project type" value={type} onChange={e=>setType(e.target.value)}><option value="">All types</option>{TYPES.map(t=><option key={t}>{t}</option>)}</select>
    <select aria-label="Sort" value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Recently edited</option><option value="created">Recently created</option><option value="az">Name A–Z</option><option value="status">Status</option></select></>}
    {(old>0||arch)&&<button className="mb-b sm" onClick={()=>setArch(!arch)}>{arch?'Back to your boards':`Archived (${old})`}</button>}</div>
   <div className="mb-grid">{list.map(b=><Card key={b.id} b={b}/>)}</div>
   {!list.length&&<p className="mb-empty">{arch?'No archived moodboards.':q||type?'No moodboard matches your search.':'Every board is archived.'}</p>}
   <p className="mb-note">Boards are saved in this browser only. To keep a copy, open one and choose Download, then Project data.</p></section>}
 </div></div>}

function Cover({b}:{b:Board}){
 const cid=b.cover?.startsWith('asset:')?b.cover.slice(6):undefined;const img=b.items.find(i=>i.id===b.cover&&i.type==='image')||b.items.find(i=>i.type==='image'&&i.data.ref!=='upload')||b.items.find(i=>i.type==='image');
 const up=useAssetUrl(cid||(img&&img.data.ref==='upload'?img.data.asset:undefined));const src=cid||(img?.data.ref==='upload')?up:img?(img.data.thumb||img.data.url||img.data.full):'';
 if(src)return <img src={src} alt="" loading="lazy"/>;
 const cols:string[]=[];b.items.forEach(i=>{if(i.type==='color')cols.push(i.data.hex);if(i.type==='palette')i.data.colors.forEach((c:any)=>cols.push(c.hex))});
 if(cols.length)return <div className="mb-collage">{cols.slice(0,8).map((c,i)=><span key={i} style={{background:c}}/>)}</div>;
 return <Art seed={b.id} label=""/>}

function Card({b}:{b:Board}){
 const[ren,setRen]=useState(false);const[v,setV]=useState(b.title);const[cov,setCov]=useState(false);const[menu,setMenu]=useState(false);
 const n=b.items.filter(i=>i.type!=='section'&&i.type!=='label').length;
 const del=()=>{void softDelete('Moodboard',b.id,b.title,n+' item'+(n===1?'':'s'))};
 return <article className="mb-card"><a className="cv" href={'#/moodboard/'+b.id} aria-label={'Open '+b.title}><Cover b={b}/></a>
  <div className="bd">{ren?<form className="mb-row" onSubmit={e=>{e.preventDefault();if(v.trim()){patchBoard(b.id,{title:v.trim()});setRen(false)}}}><input autoFocus value={v} onChange={e=>setV(e.target.value)} aria-label="New name"/><button className="mb-b sm" type="submit">Save</button><button className="mb-b sm" type="button" onClick={()=>setRen(false)}>Cancel</button></form>
   :<h3><a href={'#/moodboard/'+b.id}>{b.title}</a></h3>}
   <div className="mb-cardf"><span>{n} card{n===1?'':'s'}, edited {fmt(b.updated)}</span><div className="mb-pop" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setMenu(false)}} onKeyDown={e=>{if(e.key==='Escape')setMenu(false)}}><button className="mb-ic" aria-label={'More for '+b.title} aria-haspopup="menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>⋯</button>
    {menu&&<div className="mb-menu right up" role="menu" onClick={()=>setMenu(false)}><button role="menuitem" autoFocus onClick={()=>{setRen(true);setV(b.title)}}>Rename</button><button role="menuitem" onClick={()=>duplicateBoard(b.id)}>Duplicate</button><button role="menuitem" onClick={()=>setCov(true)}>Change cover</button><button role="menuitem" onClick={()=>patchBoard(b.id,{archived:!b.archived})}>{b.archived?'Restore':'Archive'}</button><button role="menuitem" className="dng" onClick={del}>Move to Trash</button></div>}</div></div></div>
  {cov&&<CoverDialog b={b} onClose={()=>setCov(false)}/>}</article>}

function CoverDialog({b,onClose}:{b:Board;onClose:()=>void}){
 const imgs=b.items.filter(i=>i.type==='image');const[err,setErr]=useState('');
 return <Modal title="Change cover" onClose={onClose}>{err&&<p className="mb-err" role="alert">{err}</p>}
  <label className="mb-drop"><span>Upload a cover image</span><small>PNG, JPG, WebP or SVG</small><input type="file" accept={ACCEPT_IMG.join(',')} onChange={async e=>{const f=e.target.files?.[0];if(!f)return;if(!ACCEPT_IMG.includes(f.type)){setErr('Use PNG, JPG, WebP or SVG.');return}try{patchBoard(b.id,{cover:'asset:'+await saveAsset(f)});onClose()}catch(x:any){setErr(String(x.message||x))}}}/></label>
  {imgs.length>0&&<><p className="mb-hint">Or choose an image already on the board:</p><div className="mb-pick">{imgs.map(i=><CoverPick key={i.id} it={i} on={()=>{patchBoard(b.id,{cover:i.id});onClose()}}/>)}</div></>}
  <footer><button className="mb-b" onClick={()=>{patchBoard(b.id,{cover:undefined});onClose()}}>Use automatic cover</button></footer></Modal>}
function CoverPick({it,on}:{it:any;on:()=>void}){const u=useAssetUrl(it.data.ref==='upload'?it.data.asset:undefined);const s=it.data.ref==='upload'?u:(it.data.thumb||it.data.url);return <button type="button" onClick={on}>{s&&<img src={s} alt={it.title}/>}<span>{it.title}</span></button>}

// ---- template picker ----
function Wire({k}:{k:string}){
 const A=k==='app'?'Screens / references':k==='brand'?'Logo / mark exploration':k==='poster'?'Visual references':k==='product'?'Material / texture':'Visual direction / references';
 return <div className="wf"><div className="l"><b>Project overview</b><i/><i/><i/><b>Keywords</b><div className="pills"><u/><u/><u/><u/></div></div>
  <div className="c"><div className={'hero'+(k==='app'?' phone':'')}><span>＋</span></div><b>{A}</b><div className="tiles"><u>＋</u><u>＋</u><u>＋</u></div></div>
  <div className="r"><b>Colour palette</b><div className="sws"><u/><u/><u/><u/><u>＋</u></div><b>Typography</b><div className="aas"><u>Aa</u><u>Aa</u><u>Aa</u></div></div></div>}
function Templates(){
 const[f,setF]=useState('all');
 const use=(k:string,l:string)=>{location.hash='#/moodboard/'+createBoard({title:k==='blank'?'Untitled moodboard':l+' moodboard',type:k==='blank'?'Custom project':typeForTemplate(k),template:k}).id};
 const L=TEMPLATE_LIST.filter(([k])=>f==='all'||k===f);
 return <div className="mbp"><div className="mb-wrap">
  <div className="mb-top"><div><p className="mb-eye"><a href="#/moodboard">← Moodboards</a></p><h1 className="sm">Templates<i>.</i></h1><p className="mb-lead">Each one opens a board with titled boxes. You fill them in.</p></div></div>
  <div className="mb-chips" role="group" aria-label="Filter templates">{FILTERS.map(([k,l])=><button key={k} className="mb-chip" aria-pressed={f===k} onClick={()=>setF(k)}>{l}</button>)}</div>
  <div className="mb-tpls">{L.map(([k,l,d])=><article key={k} className="mb-tpl"><header><span className="mb-tag">{k==='blank'?'CUSTOM':l.toUpperCase()}</span><h3>{k==='blank'?'Blank moodboard':l+' moodboard'}</h3></header>{k==='blank'?<div className="wf blank"><div><span>＋</span><b>Start from a blank canvas</b><small>Add images, colours, fonts, notes, references and anything you need.</small></div></div>:<Wire k={k}/>}
   <footer><small>{d}</small><button className="mb-b pri" onClick={()=>use(k,l)}>Use template</button></footer></article>)}</div>
 </div></div>}
