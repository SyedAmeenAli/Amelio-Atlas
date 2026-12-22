import {useEffect,useMemo,useRef,useState} from 'react';
import {CATALOG_T,STUDIOS,STUDIO_NAME,Studio,TRec,byKey,createFromTemplate} from '../lib/templateCatalog';
import {CATALOG,defPreset,makeDoc} from '../lib/posterCatalog';
import {TPLS} from '../lib/uiTemplates';
import {comp} from '../lib/uiKit';
import {defTheme} from '../lib/uiProjects';
import UiThumb,{vpDims} from '../components/UiThumb';
import {TEMPLATES as LOGOS,tplById} from '../lib/logoTemplates';
import {TEMPLATES as SHAPES} from '../lib/shapePresets';
import {docFromTemplate} from '../lib/shapeProjects';
import {TEMPLATES as BOARDS} from './Whiteboard';
import {Art} from './LogoHome';
import {BoardPreview,Lazy,PosterPage,ShapePreview} from '../components/Previews';
import {setOrigin} from '../lib/startIntent';
import {tplFavs,toggleTplFav,useSavedTick} from '../lib/savedLib';
import {toast} from '../lib/feedback';
import Icon from '../components/Icons';
// Studio Templates: ONE catalogue (lib/templateCatalog.ts) for every studio. The Whiteboard view is only a filter state of this page (?studio=Whiteboard).
const pdocs=new Map<string,ReturnType<typeof makeDoc>>();
const posterDoc=(id:string)=>{let d=pdocs.get(id);if(!d){const e=CATALOG.find(x=>x.id===id)!;d=makeDoc(e,defPreset(e),e.pal);pdocs.set(id,d)}return d};
export function Prev({t,big}:{t:TRec;big?:boolean}){
 const label=`Preview of the ${t.name} template`;
 if(t.studio==='Poster'){const d=posterDoc(t.id);return <PosterPage page={d.pages[0]} W={d.w} H={d.h} label={label}/>}
 if(t.studio==='UI / UX'){const u=TPLS.find(x=>x.id===t.id)!;const d=vpDims(u.vp);const k=Math.min((big?420:300)/d.w,(big?520:250)/d.h);return <div className="tp-ui"><UiThumb blocks={u.build()} theme={{...defTheme,mode:u.dark?'dark':'light'}} vp={u.vp} width={Math.round(d.w*k)} label={label} lazy={false}/></div>}
 if(t.studio==='Logo'){const l=tplById(t.id)!;return <Art objs={l.make('Your brand','YB')} w={l.w} h={l.h} pad={.06} bg="#F8F0E7"/>}
 if(t.studio==='Whiteboard')return <BoardPreview doc={BOARDS[t.id]()} label={label}/>;
 const s=SHAPES.find(x=>x.id===t.id)!;return <ShapePreview doc={docFromTemplate(s)} px={big?520:240} label={label}/>}
const EDIT:Record<Studio,string>={Poster:'Every text block, shape and colour on the page; the size and format; export as PNG.','UI / UX':'The text, colour and spacing of every block; the theme and device frame; empty, error and loading states; export as HTML or images.',Logo:'Each shape and line of text as a vector object on named layers; colours, spacing and alignment; export as SVG or PNG.',Whiteboard:'Sticky notes, shapes, frames and connectors on an infinite canvas; every label can be edited, moved or deleted.',Shape:'Grid squares, symmetry, depth and material; turn the drawing into a 3D object and export it.'};
const HOW:Record<Studio,string>={Poster:'Click any text or shape to edit it. Use the Size tab for other formats.','UI / UX':'Click a block to edit it. Use the Frame tab to change the device.',Logo:'Select a shape or the text and change it on the right. Check the small-size previews before exporting.',Whiteboard:'Double-click anything to edit its text. Press C to connect two shapes.',Shape:'Click squares to draw, then switch to the 3D view to turn the object around.'};
function included(t:TRec):string{
 if(t.studio==='Poster'){const d=posterDoc(t.id);const o=d.pages.flatMap(p=>p.objs);const c=(k:string)=>o.filter(x=>x.k===k).length;return `${d.pages.length} page${d.pages.length===1?'':'s'} · ${o.length} objects: ${c('text')} text, ${c('rect')+c('ellipse')+c('poly')} shapes${c('image')?`, ${c('image')} image placeholder${c('image')===1?'':'s'}`:''}`}
 if(t.studio==='UI / UX'){const u=TPLS.find(x=>x.id===t.id)!;const n=u.build().map(b=>comp(b.c)?.name||b.c);return `${n.length} sections, top to bottom: ${n.join(', ')}`}
 if(t.studio==='Logo'){const l=tplById(t.id)!;const o=l.make('Your brand','YB');return `${o.length} vector object${o.length===1?'':'s'} on named layers`}
 if(t.studio==='Whiteboard'){const d=BOARDS[t.id]();return `${d.objs.length} object${d.objs.length===1?'':'s'} and ${d.conns.length} connector${d.conns.length===1?'':'s'}${d.objs.some(o=>o.scr)?'; each step is linked to a UI / UX screen':''}`}
 const s=SHAPES.find(x=>x.id===t.id)!;return `${s.info}${s.sym!=='none'?' with symmetry':''}`}
export default function Templates(){
 const read=()=>new URLSearchParams(location.hash.split('?')[1]||'');
 const[studio,setStudio]=useState<string>(()=>read().get('studio')||'All');const[q,setQ]=useState(()=>read().get('q')||'');const[sort,setSort]=useState<'featured'|'az'>('featured');const[favOnly,setFavOnly]=useState(false);
 const[open,setOpen]=useState<TRec|null>(null);const[busy,setBusy]=useState('');const[ready,setReady]=useState(false);const tick=useSavedTick();const prevFocus=useRef<Element|null>(null);const[pg,setPg]=useState(0);
 useEffect(()=>{const t=setTimeout(()=>setReady(true),70);return()=>clearTimeout(t)},[]);
 // the studio filter lives in the address (so Back returns to the previous filter); typing in search only replaces the current entry
 useEffect(()=>{const f=()=>{const p=read();setStudio(STUDIOS.includes(p.get('studio') as Studio)?p.get('studio')!:'All');const o=p.get('open');if(o){const t=byKey(o);if(t)openT(t)}};f();window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f)},[]);// eslint-disable-line
 const goStudio=(s:string)=>{const u=new URLSearchParams();if(s!=='All')u.set('studio',s);if(q)u.set('q',q);location.hash='#/templates'+(u.toString()?'?'+u:'')};
 useEffect(()=>{const u=new URLSearchParams();if(studio!=='All')u.set('studio',studio);if(q)u.set('q',q);history.replaceState(history.state,'','#/templates'+(u.toString()?'?'+u:''))},[q]);// eslint-disable-line
 const favs=useMemo(()=>new Set(tplFavs()),[tick]);// eslint-disable-line
 const hit=(t:TRec)=>!q.trim()||(t.name+' '+t.note+' '+t.studio+' '+STUDIO_NAME[t.studio]+' '+t.style+' '+t.format).toLowerCase().includes(q.trim().toLowerCase());
 const base=CATALOG_T.filter(t=>hit(t)&&(!favOnly||favs.has(t.key)));
 const list=useMemo(()=>{const l=base.filter(t=>studio==='All'||t.studio===studio);return sort==='az'?[...l].sort((a,b)=>a.name.localeCompare(b.name)):l},[q,studio,sort,favOnly,favs]);// eslint-disable-line
 const cnt=(s:string)=>base.filter(t=>s==='All'||t.studio===s).length;
 function openT(t:TRec){prevFocus.current=document.activeElement;setPg(0);setOpen(t)}
 const close=()=>{setOpen(null);setTimeout(()=>(prevFocus.current as HTMLElement|null)?.focus?.(),0)};
 useEffect(()=>{if(!open)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();close()}};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[open]);// eslint-disable-line
 const use=async(t:TRec)=>{if(busy)return;setBusy(t.key);try{const to=await createFromTemplate(t);setOrigin({to:'/templates',label:'Templates'});toast({msg:'Template added to your projects',action:{label:'View projects',run:()=>{location.hash='#/projects'}}});location.hash='#'+to}catch{toast({msg:'We couldn’t create this project. Nothing was changed. Try again.',kind:'error'});setBusy('')}};
 const fav=(t:TRec)=>{const on=toggleTplFav(t.key);toast({msg:on?`Saved “${t.name}”`:`Removed “${t.name}” from Saved`,action:on?{label:'View saved',run:()=>{location.hash='#/saved'}}:{label:'Undo',run:()=>toggleTplFav(t.key)}})};
 const pdoc=open?.studio==='Poster'?posterDoc(open.id):null;
 return <div className="wrap n9 tp">
  <header className="n9-head"><div><p className="n9-eye">Create / Starting points</p><h1 className="n9-h1">Start with a strong <em>structure.</em></h1>
   <p className="n9-lead">A curated library of editable starting points for every AMELIO studio. Choose a template, open its original workspace and make it yours.</p></div>
   <aside className="n9-card tp-how"><b className="n9-mono">How it works</b><p className="n9-note" style={{margin:'6px 0 0'}}>“Use this template” makes a new copy in the right studio and adds it to <a href="#/projects">My Projects</a>. The template itself never changes. Everything stays in this browser.</p></aside></header>
  <div className="n9-bar"><div className="n9-search"><Icon n="search" s={16}/><input className="n9-in" type="search" aria-label="Search templates" placeholder="Search name, studio, style or format" value={q} onChange={e=>setQ(e.target.value)}/>{q&&<button className="n9-icon" aria-label="Clear search" onClick={()=>setQ('')}><Icon n="close" s={14}/></button>}</div>
   <label className="n9-mono" style={{display:'flex',gap:8,alignItems:'center'}}>Sort<select className="n9-in" style={{width:'auto'}} value={sort} onChange={e=>setSort(e.target.value as any)}><option value="featured">Featured</option><option value="az">A–Z</option></select></label>
   <button className="n9-chip" aria-pressed={favOnly} onClick={()=>setFavOnly(!favOnly)}><Icon n="bookmark" s={14}/>Saved only</button></div>
  <div className="n9-chips" role="group" aria-label="Studio" style={{marginBottom:14}}>{['All',...STUDIOS].map(s=><button key={s} className="n9-chip" aria-pressed={studio===s} onClick={()=>goStudio(s)}>{s}<small>{cnt(s)}</small></button>)}</div>
  <p className="n9-mono" role="status" aria-live="polite" style={{margin:'0 0 14px'}}>{list.length} of {CATALOG_T.length} templates{studio!=='All'?` · ${studio}`:''}</p>
  {!ready?<div className="n9-grid tp-grid" aria-busy="true">{Array.from({length:8}).map((_,i)=><div key={i} className="n9-card"><div className="n9-skel" style={{height:240,borderRadius:'14px 14px 0 0'}}/><div style={{padding:14,display:'grid',gap:8}}><div className="n9-skel" style={{height:16,width:'55%'}}/><div className="n9-skel" style={{height:12}}/><div className="n9-skel" style={{height:34,width:'60%'}}/></div></div>)}</div>
  :!list.length?<div className="n9-empty"><h3>{studio==='All'?'No templates match':`No ${studio} templates match`}{q?` “${q}”`:''}</h3><p>{favOnly?'You have not saved any templates that match. Turn off “Saved only” or save one with the bookmark.':'Try a studio name such as poster or website, or clear the filters.'}</p><div className="n9-bar" style={{margin:0}}><button className="n9-btn pri" onClick={()=>{setQ('');setFavOnly(false);goStudio('All')}}>Show all templates</button></div></div>
  :<div className="n9-grid tp-grid">{list.map(t=><article key={t.key} className="n9-card tp-card">
   <button className={'tp-prev s-'+t.studio.replace(/\W/g,'')} onClick={()=>openT(t)} aria-label={`Preview ${t.name}`}><Lazy h={220} className="tp-lz">{()=><Prev t={t}/>}</Lazy></button>
   <div className="tp-b"><div className="tp-row"><span className="n9-tag acc">{t.studio}</span><button className="n9-icon" aria-pressed={favs.has(t.key)} aria-label={favs.has(t.key)?`Remove ${t.name} from Saved`:`Save ${t.name}`} title={favs.has(t.key)?'Saved':'Save template'} onClick={()=>fav(t)}><Icon n="bookmark" s={18}/></button></div>
    <h3 className="tp-name">{t.name}</h3><p className="tp-note">{t.note}</p><p className="n9-mono" style={{margin:0}}>{t.format}{t.pages>1?` · ${t.pages} pages`:''}</p>
    <div className="tp-act"><button className="n9-btn pri sm" disabled={!!busy} onClick={()=>use(t)} aria-label={`Use this template: ${t.name}, in ${STUDIO_NAME[t.studio]}`}>{busy===t.key?'Creating…':'Use this template'}</button><button className="n9-btn sm" onClick={()=>openT(t)}>Preview</button></div></div></article>)}</div>}
  {open&&<><div className="n9-scrim" onClick={close}/><aside className="n9-drawer wide" role="dialog" aria-modal="true" aria-label={'Template preview: '+open.name}>
   <div className="n9-dhead"><div><p className="n9-eye">{open.studio} · {open.style}</p><h2>{open.name}</h2></div><button className="n9-icon" autoFocus aria-label="Close preview" onClick={close}><Icon n="close" s={18}/></button></div>
   <div className={'tp-big s-'+open.studio.replace(/\W/g,'')}>{pdoc?<PosterPage page={pdoc.pages[Math.min(pg,pdoc.pages.length-1)]} W={pdoc.w} H={pdoc.h} label={`Page ${pg+1} of ${open.name}`}/>:<Prev t={open} big/>}</div>
   {pdoc&&pdoc.pages.length>1&&<div className="tp-pages" role="group" aria-label="Pages">{pdoc.pages.map((p,i)=><button key={p.id} className="tp-pg" aria-pressed={pg===i} aria-label={`Show page ${i+1}`} onClick={()=>setPg(i)}><PosterPage page={p} W={pdoc.w} H={pdoc.h} label={`Page ${i+1}`}/></button>)}</div>}
   <p className="n9-lead" style={{marginTop:14}}>{open.note}</p>
   <dl className="tp-dl"><dt>Opens in</dt><dd>{STUDIO_NAME[open.studio]}</dd><dt>Format</dt><dd>{open.format}{open.pages>1?` · ${open.pages} pages`:''}</dd><dt>Included</dt><dd>{included(open)}</dd><dt>Editable</dt><dd>{EDIT[open.studio]}</dd><dt>Then</dt><dd>{HOW[open.studio]}</dd></dl>
   <div className="n9-bar" style={{marginTop:18}}><button className="n9-btn pri" disabled={!!busy} onClick={()=>use(open)}>{busy===open.key?'Creating…':'Use this template'}</button>
    <button className="n9-btn" aria-pressed={favs.has(open.key)} onClick={()=>fav(open)}><Icon n="bookmark" s={16}/>{favs.has(open.key)?'Saved':'Save'}</button></div>
  </aside></>}
  <p className="n9-note" style={{marginTop:24}}>Previews are drawn from the template documents themselves. Poster text uses the site font in thumbnails; the studio loads the template’s real fonts. Counts come from each studio’s own template list.</p>
 </div>}
void LOGOS;
