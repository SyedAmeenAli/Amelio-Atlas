import {setCols} from '../lib/collections';
import {useEffect,useMemo,useState} from 'react';
import {A,getStore,setStore,thumb} from '../lib/data';
import {byKey} from '../lib/templateCatalog';import {Prev} from './Templates';import {Lazy} from '../components/Previews';
import {SItem,SType,TYPE_LABEL,TYPE_TABS,FX,TF,GF,RN,boardsOf,loadPresets,newPid,removeSaved,restoreSaved,resNotes,termFavs,tplFavs,useSaved,FxPreset} from '../lib/savedLib';
import {daysLeft,emptyTrash,takeTrash,useTrash} from '../lib/trash';
import {confirmDialog,toast} from '../lib/feedback';
import {loadFont} from '../lib/pack';
import Icon from '../components/Icons';
// Saved: everything you deliberately kept, in one place. Export/import carries metadata only (see the note on the page).
const HEX=/^#[0-9a-f]{6}$/i;
const SRC:Record<string,[string,string]>={page:['/explore','Browse the Encyclopedia'],reference:['/collections','Open Collections'],resource:['/resources','Browse Resources'],effect:['/effects','Open the Effects Lab'],palette:['/colour','Open Colour Lab'],pair:['/typography','Open Typography'],template:['/templates','Browse Templates'],term:['/glossary','Browse the Glossary']};
const ago=(t?:number)=>{if(!t)return '';const s=(Date.now()-t)/1000;if(s<3600)return Math.max(1,Math.floor(s/60))+' min ago';if(s<86400)return Math.floor(s/3600)+' h ago';return new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})};
function Pair({h,b}:{h:string;b:string}){const fh=A.fonts.find(f=>f.name===h),fb=A.fonts.find(f=>f.name===b);const[,n]=useState(0);useEffect(()=>{Promise.all([fh&&loadFont(fh.slug),fb&&loadFont(fb.slug)]).then(()=>n(x=>x+1))},[h,b]);// eslint-disable-line
 return <div className="sv-pair"><div style={{fontFamily:fh?`"${h}"`:undefined,fontWeight:700,fontSize:26,lineHeight:1.1}}>{h}</div><div style={{fontFamily:fb?`"${b}"`:undefined,fontSize:14,marginTop:6}}>The quick brown fox jumps over the lazy dog.</div>{(!fh||!fb)&&<p className="n9-note">Specimen uses a fallback: {[!fh&&h,!fb&&b].filter(Boolean).join(' and ')} {(!fh&&!fb)?'are':'is'} not bundled with this site.</p>}</div>}
// ---- export / import ----
type Env={app:'amelio-atlas';kind:'saved';v:2;exported:string;note:string;data:{bookmarks:number[];resBookmarks:string[];palettes:{name:string;colors:string[]}[];pairs:{h:string;b:string}[];effectPresets:FxPreset[];templateFavs:string[];glossaryFavs:string[];resourceNotes:Record<string,string>;references:Record<string,any[]>}};
const buildExport=():Env=>{const s=getStore();return{app:'amelio-atlas',kind:'saved',v:2,exported:new Date().toISOString(),note:'Saved items only. Project files, images and uploads are not included.',data:{bookmarks:s.bookmarks,resBookmarks:s.resBookmarks,palettes:s.palettes,pairs:s.pairs,effectPresets:loadPresets(),templateFavs:tplFavs(),glossaryFavs:termFavs(),resourceNotes:resNotes(),references:boardsOf()}}};
type Plan={add:{label:string;n:number}[];skip:number;apply:()=>void;total:number};
function plan(raw:any):Plan{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('This is not an AMELIO Saved file.');
 const d=raw.kind==='saved'&&raw.data?raw.data:raw.bookmarks||raw.resBookmarks||raw.palettes||raw.pairs?{bookmarks:raw.bookmarks,resBookmarks:raw.resBookmarks,palettes:raw.palettes,pairs:raw.pairs}:null;
 if(!d)throw new Error('This file does not look like an AMELIO Saved export. Export one from this page and try again.');
 const s=getStore();const A_=<T,>(x:any):T[]=>Array.isArray(x)?x:[];
 const pages=A_<any>(d.bookmarks).filter(n=>Number.isInteger(n)&&n>=1&&n<=405);const resB=A_<any>(d.resBookmarks).filter(i=>typeof i==='string'&&A.resources.some(r=>r.id===i));
 const pals=A_<any>(d.palettes).filter(p=>p&&typeof p.name==='string'&&Array.isArray(p.colors)&&p.colors.length>0&&p.colors.length<=12&&p.colors.every((c:any)=>typeof c==='string'&&HEX.test(c))).map(p=>({name:p.name.slice(0,80),colors:p.colors}));
 const prs=A_<any>(d.pairs).filter(p=>p&&typeof p.h==='string'&&typeof p.b==='string').map(p=>({h:p.h.slice(0,80),b:p.b.slice(0,80)}));
 const fx=A_<any>(d.effectPresets).filter(p=>p&&typeof p.name==='string'&&typeof p.ease==='string'&&Number.isFinite(p.dur)&&Number.isFinite(p.k)).map(p=>({...p,name:p.name.slice(0,80),pid:newPid()}));
 const tf=A_<any>(d.templateFavs).filter(k=>typeof k==='string'&&/^[pulbs]:[\w-]+$/.test(k));
 const gf=A_<any>(d.glossaryFavs).filter(k=>typeof k==='string'&&A.glossary.some(g=>g.terms.some(t=>g.group+'::'+t.term===k)));
 const rn:Record<string,string>={};if(d.resourceNotes&&typeof d.resourceNotes==='object')for(const[k,v]of Object.entries(d.resourceNotes))if(typeof v==='string'&&A.resources.some(r=>r.id===k))rn[k]=v.slice(0,2000);
 const refs:Record<string,any[]>={};if(d.references&&typeof d.references==='object')for(const[k,v]of Object.entries(d.references))if(Array.isArray(v))refs[k.slice(0,80)]=v.filter((r:any)=>r&&typeof r.id==='string'&&typeof r.title==='string'&&typeof r.thumb==='string'&&/^https?:\/\//.test(r.thumb)).slice(0,500);
 const have={pg:new Set(s.bookmarks),rs:new Set(s.resBookmarks),pal:new Set(s.palettes.map(p=>p.name+'|'+p.colors.join(''))),pr:new Set(s.pairs.map(p=>p.h+'|'+p.b)),fx:new Set(loadPresets().map(p=>p.name+'|'+p.dur+'|'+p.ease+'|'+p.k)),tf:new Set(tplFavs()),gf:new Set(termFavs())};
 const nPg=[...new Set(pages)].filter(x=>!have.pg.has(x)),nRs=[...new Set(resB)].filter(x=>!have.rs.has(x)),nPal=pals.filter(p=>!have.pal.has(p.name+'|'+p.colors.join(''))),nPr=prs.filter(p=>!have.pr.has(p.h+'|'+p.b)),nFx=fx.filter(p=>!have.fx.has(p.name+'|'+p.dur+'|'+p.ease+'|'+p.k)),nTf=[...new Set(tf)].filter(x=>!have.tf.has(x)),nGf=[...new Set(gf)].filter(x=>!have.gf.has(x));
 const curN=resNotes();const nRn=Object.keys(rn).filter(k=>!curN[k]);const curB=boardsOf();let nRef=0;const refAdd:Record<string,any[]>={};for(const[k,l]of Object.entries(refs)){const ex=new Set((curB[k]||[]).map((r:any)=>r.id));const a=l.filter(r=>!ex.has(r.id));if(a.length){refAdd[k]=a;nRef+=a.length}}
 const add=[{label:'pages',n:nPg.length},{label:'resources',n:nRs.length},{label:'palettes',n:nPal.length},{label:'font pairings',n:nPr.length},{label:'effect presets',n:nFx.length},{label:'templates',n:nTf.length},{label:'glossary terms',n:nGf.length},{label:'resource notes',n:nRn.length},{label:'references',n:nRef}].filter(x=>x.n>0);
 const found=pages.length+resB.length+pals.length+prs.length+fx.length+tf.length+gf.length+Object.keys(rn).length+Object.values(refs).reduce((a,l)=>a+l.length,0);const total=add.reduce((a,x)=>a+x.n,0);
 return{add,total,skip:Math.max(0,found-total),apply:()=>{
  setStore({bookmarks:[...s.bookmarks,...nPg],resBookmarks:[...s.resBookmarks,...nRs],palettes:[...s.palettes,...nPal],pairs:[...s.pairs,...nPr]});
  const w=(k:string,v:unknown)=>{localStorage.setItem(k,JSON.stringify(v))};
  if(nFx.length)w(FX,[...nFx,...loadPresets()]);if(nTf.length)w(TF,[...tplFavs(),...nTf]);if(nGf.length)w(GF,[...termFavs(),...nGf]);if(nRn.length)w(RN,{...curN,...Object.fromEntries(nRn.map(k=>[k,rn[k]]))});
  if(nRef){const b={...curB};for(const[k,l]of Object.entries(refAdd))b[k]=[...(b[k]||[]),...l];setCols(b)}
  window.dispatchEvent(new Event('atlas-store'))}}}
export default function Saved(){
 const{items,ready}=useSaved();const trash=useTrash('saved');const[tab,setTab]=useState<SType|'all'>('all');const[q,setQ]=useState('');const[sort,setSort]=useState<'recent'|'az'|'type'>('recent');const[tpl,setTpl]=useState<Record<string,string>>({});const[err,setErr]=useState('');
 useEffect(()=>{if(!items.some(i=>i.type==='template'))return;import('../lib/templateCatalog').then(m=>{const o:Record<string,string>={};for(const i of items)if(i.type==='template'){const t=m.byKey(i.raw.key);if(t)o[i.raw.key]=t.name+' · '+t.studio}setTpl(o)})},[items.length]);// eslint-disable-line
 const title=(i:SItem)=>i.type==='template'?(tpl[i.raw.key]?.split(' · ')[0]||'Template'):i.title;
 const sub=(i:SItem)=>i.type==='template'?(tpl[i.raw.key]?.split(' · ')[1]||'Template no longer available'):i.sub;
 const counts=useMemo(()=>{const c:Record<string,number>={all:items.length};for(const i of items)c[i.type]=(c[i.type]||0)+1;return c},[items]);
 const L=useMemo(()=>{const s=q.trim().toLowerCase();const l=items.filter(i=>(tab==='all'||i.type===tab)&&(!s||(title(i)+' '+sub(i)+' '+i.tags.join(' ')+' '+TYPE_LABEL[i.type]).toLowerCase().includes(s)));return sort==='az'?[...l].sort((a,b)=>title(a).localeCompare(title(b))):sort==='type'?[...l].sort((a,b)=>a.type.localeCompare(b.type)):[...l].sort((a,b)=>(b.at||0)-(a.at||0))},[items,tab,q,sort,tpl]);// eslint-disable-line
 const exp=()=>{try{const b=new Blob([JSON.stringify(buildExport(),null,1)],{type:'application/json'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download='amelio-atlas-saved.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),4000);toast({msg:'Exported amelio-atlas-saved.json'})}catch{toast({msg:'We couldn’t create the file. Nothing was changed.',kind:'error'})}};
 const imp=async(e:React.ChangeEvent<HTMLInputElement>)=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;setErr('');
  if(f.size>5*1048576){setErr('That file is larger than 5 MB, so it is not a Saved export.');return}
  let p:Plan;try{p=plan(JSON.parse(await f.text()))}catch(x:any){setErr(x instanceof SyntaxError?'That file is not valid JSON, so nothing was imported.':String(x.message||x));return}
  if(!p.total){setErr(p.skip?`Everything in “${f.name}” is already saved here (${p.skip} item${p.skip===1?'':'s'}). Nothing to add.`:'That file has no saved items we can import.');return}
  confirmDialog({title:`Add ${p.total} item${p.total===1?'':'s'} from “${f.name}”?`,body:<><p style={{margin:0}}>Items you already have are skipped, and nothing is replaced. Only the items listed below are added.</p><ul className="sv-plan">{p.add.map(a=><li key={a.label}><b>{a.n}</b> {a.label}</li>)}{p.skip>0&&<li className="n9-note">{p.skip} already saved: skipped</li>}</ul></>,confirmLabel:'Add to Saved',onConfirm:async()=>{p.apply();toast({msg:`Added ${p.total} item${p.total===1?'':'s'}`})},failMsg:'We couldn’t add these. Nothing was changed.'})};
 const copy=async(c:string)=>{try{await navigator.clipboard.writeText(c);toast({msg:'Copied '+c})}catch{toast({msg:'Copy was blocked by the browser.',kind:'error'})}};
 const rem=(i:SItem)=>removeSaved(i,'“'+title(i)+'” removed · Moved to Trash');
 const delForever=(t:any)=>confirmDialog({title:`Delete “${t.title}” for good?`,body:'It is removed from Recently removed and cannot be restored.',confirmLabel:'Delete permanently',danger:true,onConfirm:async()=>{await takeTrash(t.id)},failMsg:'We couldn’t delete it.'});
 const empty=()=>confirmDialog({title:`Empty Recently removed (${trash.length})?`,body:'These items are removed for good. This cannot be undone.',confirmLabel:'Empty',danger:true,onConfirm:async()=>{await emptyTrash('saved')},failMsg:'We couldn’t empty it.'});
 const body=(i:SItem)=>{
  if(i.type==='page')return <a className="sv-th" href={'#'+i.open}><img src={thumb(i.raw.n)} alt={`Page preview: ${i.title}`} loading="lazy"/></a>;
  if(i.type==='palette')return <div className="sv-sw" role="group" aria-label="Colours: click to copy">{i.raw.colors.map((c:string)=><button key={c} style={{background:c}} aria-label={'Copy '+c} title={'Copy '+c} onClick={()=>copy(c)}><span>{c}</span></button>)}</div>;
  if(i.type==='pair')return <Pair h={i.raw.h} b={i.raw.b}/>;
  if(i.type==='reference')return i.raw.ref.thumb?<a className="sv-th" href={'#'+i.open}><img src={i.raw.ref.thumb} alt={i.title} loading="lazy"/></a>:null;
  if(i.type==='template'){const t=byKey(i.raw.key);return t?<a className="sv-th sv-tp" href={'#'+i.open} aria-label={'Preview of the '+t.name+' template'}><Lazy h={150} className="tp-lz">{()=><Prev t={t}/>}</Lazy></a>:null}
  if(i.type==='term')return <p className="sv-def">{i.sub}</p>;return null};
 return <div className="wrap n9 sv">
  <header className="n9-head"><div><p className="n9-eye">Work / Saved</p><h1 className="n9-h1">Everything you <em>kept.</em></h1>
   <p className="n9-lead">Pages, sources, effects, palettes, pairings, templates and terms you saved from across the site. They live in this browser only.</p></div>
   <div className="sv-io"><button className="n9-btn" onClick={exp}><Icon n="download" s={14}/> Export JSON</button><label className="n9-btn"><Icon n="upload" s={14}/> Import JSON<input type="file" accept="application/json,.json" hidden onChange={imp}/></label></div></header>
  <p className="n9-note sv-scope">Export and import carry your saved items, notes and presets only. Project files, images and uploads are not included.</p>
  {err&&<div className="n9-err" role="alert">{err} <button className="n9-btn n9-sm" onClick={()=>setErr('')}>Dismiss</button></div>}
  <div className="n9-tabs sv-tabs" role="tablist" aria-label="Saved types">{TYPE_TABS.map(t=><button key={t.id} role="tab" aria-selected={tab===t.id} className="n9-tab" onClick={()=>setTab(t.id)}>{t.label} <span className="n9-mono">{counts[t.id]||0}</span></button>)}</div>
  <div className="n9-bar"><div className="n9-search"><Icon n="search" s={16}/><input className="n9-in" type="search" aria-label="Search saved items" placeholder="Search your saved items" value={q} onChange={e=>setQ(e.target.value)}/>{q&&<button className="n9-icon" aria-label="Clear search" onClick={()=>setQ('')}><Icon n="close" s={14}/></button>}</div>
   <label className="n9-note">Sort <select className="n9-in" value={sort} onChange={e=>setSort(e.target.value as any)} aria-label="Sort saved items"><option value="recent">Newest first</option><option value="az">A to Z</option><option value="type">By type</option></select></label></div>
  {!ready?<div className="sv-grid">{Array.from({length:4}).map((_,i)=><div key={i} className="n9-skel" style={{height:150}}/>)}</div>
  :!L.length?<div className="n9-empty">{!items.length?<><b>Nothing saved yet.</b><p>Use the bookmark on pages, sources, effects, templates and terms to keep them here.</p><div className="sv-src">{Object.entries(SRC).map(([k,[to,l]])=><a key={k} className="n9-btn n9-sm" href={'#'+to}>{l}</a>)}</div></>
   :<><b>{q?`No saved item matches “${q}”.`:`No ${TYPE_TABS.find(t=>t.id===tab)?.label.toLowerCase()} saved yet.`}</b>{!q&&tab!=='all'&&<a className="n9-btn" href={'#'+SRC[tab][0]}>{SRC[tab][1]}</a>}{q&&<button className="n9-btn" onClick={()=>setQ('')}>Clear search</button>}</>}</div>
  :<><p className="n9-note" role="status" style={{margin:'10px 0'}}>{L.length} item{L.length===1?'':'s'}</p><div className="sv-grid">{L.map(i=><article key={i.uid} className="n9-card sv-card"><div className="sv-top"><span className="n9-tag">{TYPE_LABEL[i.type]}</span>{i.at?<span className="n9-note">{ago(i.at)}</span>:null}</div>
   {body(i)}<h3><a href={'#'+i.open}>{title(i)}</a></h3>{i.type!=='term'&&<p className="n9-note">{sub(i)}</p>}
   <div className="sv-act"><a className="n9-btn n9-sm" href={'#'+i.open}>Open</a><button className="n9-btn n9-sm" onClick={()=>rem(i)} aria-label={'Remove '+title(i)+' from Saved'}><Icon n="trash" s={13}/> Remove</button></div></article>)}</div></>}
  <section className="sv-trash" aria-label="Recently removed"><div className="pj-trh"><h2>Recently removed <span className="n9-mono">{trash.length}</span></h2>{trash.length>0&&<button className="n9-btn n9-sm n9-danger" onClick={empty}>Empty</button>}</div>
   {!trash.length?<p className="n9-note">Items you remove wait here for 30 days so you can bring them back.</p>:<ul className="pj-tl">{trash.map(t=><li key={t.id} className="n9-card"><div><span className="n9-tag">{TYPE_LABEL[(t.payload.type as SType)]||t.kind}</span><b>{t.title}</b><p className="n9-note">{daysLeft(t)} day{daysLeft(t)===1?'':'s'} left</p></div><div className="pj-act"><button className="n9-btn n9-sm" onClick={async()=>{const ok=await restoreSaved(t.id);toast({msg:ok?'Restored “'+t.title+'”':'That item is no longer in Trash.',kind:ok?undefined:'error'})}}><Icon n="undo" s={13}/> Restore</button><button className="n9-btn n9-sm n9-danger" onClick={()=>delForever(t)}>Delete permanently</button></div></li>)}</ul>}</section>
 </div>}
