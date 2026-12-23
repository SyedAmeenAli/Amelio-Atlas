// Logo Studio: Home (start, templates, recent projects) and the editor route. The editor is the Trace & Vector workspace in "logo" mode.
import {Suspense,useDeferredValue,useEffect,useMemo,useRef,useState} from 'react';import {PageLoading} from '../components/Recovery';import {page} from '../lib/load';
import {softDelete} from '../lib/projectsHub';
import {Obj,Project,addReference,createProject,deleteProject,duplicateProject,importRefFile,touch,useTrace} from '../lib/trace';
import {CATS,Cat,TEMPLATES,Tpl,createLogo,initialsOf,tplById} from '../lib/logoTemplates';
import {loadFont,objEl} from '../lib/traceSvg';
import {idbGet} from '../lib/io';
import Icon from '../components/Icons';
import {Dlg} from '../components/TraceDlg';
import StudioTop,{Fold} from '../components/StudioTop';
import {keep,read} from '../lib/ls';
import '../trace.css';
import '../logohome.css';
const Editor=page(()=>import('../components/TraceEditor'));

/** A live vector preview of real objects (never an image). */
export function Art({objs,w,h,pad=.08,bg}:{objs:Obj[];w:number;h:number;pad?:number;bg?:string}){
 const[,k]=useState(0);useEffect(()=>{let on=true;Promise.all([...new Set(objs.filter(o=>o.k==='text').map(o=>o.font))].map(f=>loadFont(f).catch(()=>{}))).then(()=>on&&k(n=>n+1));return()=>{on=false}},[objs]);
 const px=w*pad,py=h*pad;
 return <svg viewBox={`${-px} ${-py} ${w+px*2} ${h+py*2}`} role="img" aria-hidden="true" className="lgh-art">{bg&&<rect x={-px} y={-py} width={w+px*2} height={h+py*2} fill={bg}/>}{objs.map(o=>objEl(o))}</svg>}

const PRE:[string,string,number,number][]=[['square','Square logo',1200,1200],['horizontal','Horizontal lockup',1400,600],['vertical','Vertical lockup',1000,1200],['icon','Icon / favicon',512,512],['custom','Custom size',1000,1000]];

export default function LogoHome({id}:{id?:string}){
 const{projects}=useTrace();
 const p=id&&id!=='classic'?projects.find(x=>x.id===id):undefined;
 if(p)return <Suspense fallback={<PageLoading/>}><Editor key={p.id} id={p.id}/></Suspense>;
 return <Home projects={projects} missing={!!id}/>}

function Home({projects,missing}:{projects:Project[];missing:boolean}){
 const logos=useMemo(()=>projects.filter(p=>p.kind==='logo').sort((a,b)=>b.updated-a.updated),[projects]);
 const[cat,setCat]=useState<Cat|'All'>('All');const[dlg,setDlg]=useState<null|{tpl?:Tpl}>(null);const[ren,setRen]=useState<Project|null>(null);const[err,setErr]=useState('');const[busy,setBusy]=useState(false);const[legacy,setLegacy]=useState(false);
 const fileRef=useRef<HTMLInputElement>(null);const[brand,setBrand]=useState(()=>read('atlas.logo.name')||'');const[drag,setDrag]=useState(false);const shown=useDeferredValue(brand.trim()||'Your name');
 const start=(t?:Tpl)=>{const b=brand.trim();const p=createLogo({title:b||(t&&t.id!=='custom'?t.name:'Untitled logo'),brand:b||undefined,tpl:t&&t.id!=='custom'?t:undefined,w:1200,h:1200});location.hash='#/logo/'+p.id};
 useEffect(()=>{idbGet('logo-project').then(v=>setLegacy(!!v)).catch(()=>{})},[]);
 const list=TEMPLATES.filter(t=>cat==='All'||t.cat===cat);
 const importTrace=async(f?:File|null)=>{if(!f)return;setErr('');setBusy(true);try{const m=await importRefFile(f);const p=createProject({title:m.title+' logo',kind:'logo',brand:m.title});const k=1000/Math.max(m.natW,m.natH);p.w=Math.round(m.natW*k);p.h=Math.round(m.natH*k);const l=addReference(p,m,{});p.layers.splice(p.layers.indexOf(l),1);p.layers.unshift(l);l.opacity=.35;touch(p);location.hash='#/logo/'+p.id}catch(e:any){setErr(String(e.message||e))}setBusy(false)};
 return <div className="lgh" onDragOver={e=>{e.preventDefault();if([...e.dataTransfer.types].includes('Files'))setDrag(true)}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setDrag(false)}} onDrop={e=>{e.preventDefault();setDrag(false);void importTrace(e.dataTransfer.files[0])}}>
  <StudioTop name="Logo Studio" lead="Type your name, pick a logo you like, then change any part of it." over={drag&&'Drop the picture to trace it'} last={logos[0]?{title:logos[0].title,on:()=>{location.hash='#/logo/'+logos[0].id}}:null}>
   <div className="st-name"><label htmlFor="lgh-n">Your brand name</label><input id="lgh-n" value={brand} maxLength={40} autoComplete="off" placeholder="Your name" onChange={e=>{setBrand(e.target.value);keep('atlas.logo.name',e.target.value)}}/></div></StudioTop>
  {err&&<p className="mb-err" role="alert">{err}</p>}
  {missing&&<p className="mb-err" role="alert">That logo project was not found. It may have been deleted or saved in another browser.</p>}

  <section className="st-sec" aria-labelledby="lgh-t">
   <div className="st-h"><h2 id="lgh-t">Pick one to start</h2><div className="tv-row" role="group" aria-label="Kind of logo">{(['All',...CATS.filter(c=>c!=='Custom')] as (Cat|'All')[]).map(c=><button key={c} className={'tv-chip'+(cat===c?' on':'')} aria-pressed={cat===c} onClick={()=>setCat(c)}>{c}</button>)}</div></div>
   <ul className="lgh-grid quick"><li className="lgh-card"><button className="lgh-thumb go" onClick={()=>start()}><span className="lgh-plus" aria-hidden="true">+</span><b>Draw it myself</b><small>An empty page</small></button></li><li className="lgh-card"><button className="lgh-thumb go" disabled={busy} onClick={()=>fileRef.current?.click()}><Icon n="upload" s={26}/><b>{busy?'Opening…':'Trace a picture'}</b><small>A sketch or an old logo</small></button></li>
    {list.filter(t=>t.id!=='custom').map(t=><TplCard key={t.id} t={t} brand={shown} onStart={()=>start(t)}/>)}</ul>
  </section>

  {(logos.length>0||legacy)&&<section className="st-sec" aria-labelledby="lgh-r">
   <div className="st-h"><h2 id="lgh-r">Your logos</h2></div>
    <ul className="lgh-grid proj">
     {logos.map(p=><li key={p.id} className="lgh-card"><a className="lgh-thumb" href={'#/logo/'+p.id} aria-label={'Open '+p.title}><Thumb p={p}/></a><div className="lgh-meta"><b>{p.title}</b><span>Edited {new Date(p.updated).toLocaleDateString()}</span></div>
      <div className="tv-row"><button className="tv-b sm" onClick={()=>setRen(p)}>Rename</button><button className="tv-b sm" onClick={()=>{const c=duplicateProject(p.id);if(c)location.hash='#/logo/'+c.id}}>Duplicate</button><button className="tv-b sm dng" onClick={()=>{void softDelete('Logo',p.id,p.title)}}>Delete</button></div></li>)}
     {legacy&&<li className="lgh-card"><a className="lgh-thumb legacy" href="#/logo/classic"><span>Earlier Logo Lab project</span></a><div className="lgh-meta"><b>Classic Logo Lab</b><span>Your project from the earlier editor is untouched. Open it there.</span></div><div className="tv-row"><a className="tv-b sm" href="#/logo/classic">Open classic editor</a></div></li>}
    </ul></section>}

  <Fold t="More ways to start" s="An exact size, or the earlier editor"><p className="tv-row"><button className="tv-b sm" onClick={()=>setDlg({})}>Choose a size first</button><a className="tv-b sm" href="#/logo/classic">Open classic Logo Lab</a></p></Fold>
  <Fold t="Learn the fundamentals" s="Five short lessons"><ul className="lgh-learn">{[['grid','Grids and margins','Build marks on a grid and keep spacing consistent.'],['contrast','Contrast and readable colour','Check the mark against light and dark backgrounds.'],['typescale','Type scale','Choose and size type for wordmarks.'],['proximity','Space and grouping','Spacing between symbol, name and tagline.'],['hierarchy','Visual hierarchy','Make the main element read first.']].map(([i,t,d])=><li key={i}><a href={'#/learn/'+i}><b>{t}</b><span>{d}</span></a></li>)}</ul></Fold>
  <Fold t="Before you use a logo" s="Names and trademarks"><p className="tv-note">These are starting points, not finished brands. Check that the name and mark are free to use before you sell with them. Logos are saved in this browser only.</p></Fold>

  <input ref={fileRef} type="file" hidden accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e=>{void importTrace(e.target.files?.[0]);e.target.value=''}}/>
  {dlg&&<NewLogo tpl={dlg.tpl} onClose={()=>setDlg(null)}/>}
  {ren&&<Rename p={ren} onClose={()=>setRen(null)}/>}
 </div>}

function Thumb({p}:{p:Project}){const vis=new Set(p.layers.filter(l=>l.type==='vector'&&l.visible).map(l=>l.id));const objs=p.objs.filter(o=>vis.has(o.layer));
 return objs.length?<Art objs={objs} w={p.w} h={p.h}/>:<span className="lgh-blank">{p.layers.some(l=>l.ref)?'Reference only':'Empty canvas'}</span>}

function TplCard({t,brand,onStart}:{t:Tpl;brand:string;onStart:()=>void}){const objs=useMemo(()=>t.make(brand,initialsOf(brand)),[t,brand]);
 return <li className="lgh-card"><button className="lgh-thumb" onClick={onStart} aria-label={'Start with '+t.name}><Art objs={objs} w={t.w} h={t.h}/></button><div className="lgh-meta"><b>{t.name}</b></div></li>}

function NewLogo({tpl,onClose}:{tpl?:Tpl;onClose:()=>void}){
 const[name,setName]=useState(tpl&&tpl.id!=='custom'?'':'');const[brand,setBrand]=useState('');const[tid,setTid]=useState(tpl?.id||'custom');const[pre,setPre]=useState('square');const[w,setW]=useState(1200);const[h,setH]=useState(1200);const[err,setErr]=useState('');
 const t=tplById(tid);const blank=!t||t.id==='custom';
 const go=(e:React.FormEvent)=>{e.preventDefault();const title=name.trim();if(!title){setErr('Give the project a name.');return}
  const p=createLogo({title,brand:brand.trim()||title,tpl:blank?undefined:t,w:blank?w:undefined,h:blank?h:undefined});location.hash='#/logo/'+p.id};
 return <Dlg title={tpl&&!blank?'Start with “'+tpl.name+'”':'New logo'} onClose={onClose}><form className="tv-form" onSubmit={go}>
  <label className="tv-f"><span>Project name (required)</span><input value={name} autoFocus onChange={e=>{setName(e.target.value);setErr('')}} placeholder="e.g. Nilufer Café"/></label>
  <label className="tv-f"><span>Brand name (optional)</span><input value={brand} onChange={e=>setBrand(e.target.value)} placeholder="Used for the text in templates"/></label>
  <label className="tv-f"><span>Start from</span><select value={tid} onChange={e=>setTid(e.target.value)}><option value="custom">Blank canvas</option>{CATS.filter(c=>c!=='Custom').map(c=><optgroup key={c} label={c}>{TEMPLATES.filter(x=>x.cat===c).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}</select></label>
  {blank&&<><div className="tv-row" role="group" aria-label="Artboard preset">{PRE.map(([k,l,a,b])=><button type="button" key={k} className={'tv-chip'+(pre===k?' on':'')} aria-pressed={pre===k} onClick={()=>{setPre(k);setW(a);setH(b)}}>{l}</button>)}</div>
   {pre==='custom'&&<div className="tv-g2"><label className="tv-f"><span>Width px</span><input type="number" min={16} value={w} onChange={e=>setW(+e.target.value)}/></label><label className="tv-f"><span>Height px</span><input type="number" min={16} value={h} onChange={e=>setH(+e.target.value)}/></label></div>}</>}
  {!blank&&<p className="tv-hint">Artboard {t!.w} × {t!.h} px. You can change it later from the “…” menu.</p>}
  {err&&<p className="mb-err" role="alert">{err}</p>}
  <div className="tv-foot"><button type="button" className="tv-b" onClick={onClose}>Cancel</button><button type="submit" className="tv-b pri">Create logo</button></div></form></Dlg>}

function Rename({p,onClose}:{p:Project;onClose:()=>void}){const[v,setV]=useState(p.title);
 return <Dlg title="Rename project" onClose={onClose}><form className="tv-form" onSubmit={e=>{e.preventDefault();if(v.trim()){p.title=v.trim();touch(p);onClose()}}}><label className="tv-f"><span>Name</span><input value={v} autoFocus onChange={e=>setV(e.target.value)}/></label><div className="tv-foot"><button type="button" className="tv-b" onClick={onClose}>Cancel</button><button type="submit" className="tv-b pri">Rename</button></div></form></Dlg>}
