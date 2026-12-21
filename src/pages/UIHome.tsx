import type React from 'react';import {useEffect,useMemo,useRef,useState} from 'react';
import '../trace.css';import '../imagestudio.css';import '../uistudio.css';
import {takeIntent} from '../lib/startIntent';
import {COMPS,CATS,Block,Theme} from '../lib/uiKit';
import {TPLS,bump} from '../lib/uiTemplates';
import {UProj,UPay,PLATFORMS,KITS,FLOWS,Kit,listProjects,renameProject,deleteProject,duplicateProject,newId,putMeta,savePay,loadPay,blankPay,tplPay,kitPay,flowPay,countLinks,defTheme,FrameD} from '../lib/uiProjects';
import {known} from '../lib/uiRender';
import UiThumb,{vpDims} from '../components/UiThumb';
const when=(t:number)=>t?new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})+' '+new Date(t).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}):'Date not recorded';
type Tab='recent'|'templates'|'kits'|'components'|'flows';
const TABS:[Tab,string][]=[['recent','Recent Projects'],['templates','Templates'],['kits','UI Kits'],['components','Components'],['flows','Flows']];
const LEARN:[string,string][]=[
 ['Frames and screens','A screen is one frame sized like a device. Add several screens to design a whole journey, then rename and reorder them in the Screens panel.'],
 ['Layout and spacing','Components stack down the screen. Padding and background sit on each block. Turn on Auto layout in Screen settings to control direction, gap and padding for the whole screen.'],
 ['Components and variants','Select a block and choose Make this a component. Add variants such as Primary and Disabled; instances follow the component and can override single values.'],
 ['User flows','Switch to Prototype, select a block and choose which screen it opens. The Flow map shows every connection, the start screen and any screen nobody can reach.'],
 ['Responsive constraints','With Auto layout on, set a block to fill, hug or fixed width. The Inspect mode shows the same screen at phone, tablet and desktop widths and flags overflow.'],
 ['Accessibility','Inspect mode checks contrast, small text, tiny touch targets, missing labels and broken links. These are automated hints, not a compliance certificate.']];
const platName=(p?:string)=>PLATFORMS.find(q=>q[0]===p)?.[1]||'Project';
/** Loads one project's first screen and shows it as a live thumbnail. */
function ProjThumb({id,width,height}:{id:string;width:number;height:number}){
 const[p,setP]=useState<UPay|null|undefined>(undefined);const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{let dead=false;const el=ref.current;const go=()=>loadPay(id).then(d=>{if(dead)return;if(d&&Array.isArray(d.frames))setP(d as UPay);else if(d&&Array.isArray(d.blocks))setP({v:2,aid:1,frames:[{id:1,name:'Screen 1',vp:d.vp,cw:d.cw,ch:d.ch,blocks:d.blocks,tpl:d.tpl,al:d.al}],theme:d.theme,comps:d.comps||[]});else setP(null)}).catch(()=>!dead&&setP(null));
  if(!el||typeof IntersectionObserver==='undefined'){go();return}const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();go()}},{rootMargin:'240px'});io.observe(el);return()=>{dead=true;io.disconnect()}},[id]);
 const f:FrameD|undefined=p?(p.frames.find(q=>q.id===p.aid)||p.frames[0]):undefined;
 return <div ref={ref} style={{width,height}} className="uih-pt">{f&&p?(f.blocks.length?<UiThumb lazy={false} blocks={f.blocks} comps={p.comps} theme={p.theme} al={f.al} vp={f.vp} cw={f.cw} ch={f.ch} width={Math.min(width,Math.round(height*vpDims(f.vp,f.cw,f.ch).w/vpDims(f.vp,f.cw,f.ch).h*1.0))} height={height} label={'Preview of '+(p.title||'project')}/>:<i>Empty screen</i>):<i>{p===null?'No preview':''}</i>}</div>}
export default function UIHome(){
 const[list,setList]=useState<UProj[]|null>(null);const[tab,setTab]=useState<Tab>('recent');const[dlg,setDlg]=useState<''|'new'|'import'>('');const[err,setErr]=useState('');const[menu,setMenu]=useState('');const[act,setAct]=useState<{k:'rename'|'delete';p:UProj}|null>(null);const[nm,setNm]=useState('');
 const tabsRef=useRef<HTMLElement>(null);
 const refresh=()=>listProjects().then(setList).catch(()=>setList([]));
 const open=(id:string,o?:{mode?:string;flow?:boolean;fresh?:boolean})=>{if(o)sessionStorage.setItem('ui-open',JSON.stringify(o));location.hash='#/uibuilder/'+id};
 const create=async(pay:UPay,o?:{mode?:string;flow?:boolean})=>{const id=newId();const now=Date.now();await savePay(id,pay);await putMeta({id,title:pay.title||'Untitled project',desc:pay.desc,platform:pay.platform,created:now,updated:now,screens:pay.frames.length,links:countLinks(pay.frames)});open(id,{...o,fresh:true})};
 useEffect(()=>{refresh();const i=takeIntent();if(!i)return;if(i.kind==='recent'){listProjects().then(l=>l[0]?open(l[0].id):void 0)}else if(i.kind==='blank')create(blankPay('Untitled project','mobile'));else if(i.kind==='sample'&&i.id){if(i.id.startsWith('flow:'))create(flowPay('Flow',i.id.slice(5).split(',')),{mode:'prototype',flow:true});else{const t=TPLS.find(q=>q.id===i.id);if(t)create(tplPay(t.name,t.vp==='iphone'?'mobile':'desktop',[t.id]))}}},[]);
 useEffect(()=>{if(!menu)return;const c=(e:PointerEvent)=>{if(!(e.target as Element).closest?.('.tv-pop'))setMenu('')};window.addEventListener('pointerdown',c);return()=>window.removeEventListener('pointerdown',c)},[menu]);
 const latest=list?.[0];
 const showTab=(t:Tab)=>{setTab(t);setTimeout(()=>tabsRef.current?.scrollIntoView({behavior:'smooth',block:'start'}),30)};
 const dup=async(p:UProj)=>{await duplicateProject(p.id);refresh();setMenu('')};
 const doAct=async()=>{if(!act)return;if(act.k==='delete')await deleteProject(act.p.id);else if(nm.trim())await renameProject(act.p.id,nm.trim().slice(0,60));setAct(null);refresh()};
 const importFile=async(f?:File|null)=>{if(!f)return;if(!/\.json$/i.test(f.name)&&f.type!=='application/json'){setErr('That file is not a UI / UX Studio project. Import accepts a project .json exported from this tool.');return}
  try{const d=JSON.parse(await f.text());let pay:UPay;
   if(d&&d.v===2&&Array.isArray(d.frames)&&d.frames.length)pay={...d,title:d.title||f.name.replace(/\.json$/i,'')};
   else if(d&&Array.isArray(d.blocks)&&d.theme)pay={v:2,aid:1,title:f.name.replace(/\.json$/i,''),frames:[{id:1,name:'Screen 1',vp:d.vp,cw:d.cw,ch:d.ch,blocks:d.blocks,tpl:d.tpl,al:d.al}],theme:d.theme,comps:d.comps||[]};
   else throw new Error('shape');
   const bad=pay.frames.some(fr=>!Array.isArray(fr.blocks)||fr.blocks.some((b:Block)=>!known(b.c)));if(bad)throw new Error('comp');
   bump(Math.max(0,...pay.frames.flatMap(fr=>fr.blocks.map((b:Block)=>b.id))));setErr('');await create(pay)}
  catch(e){setErr((e as Error).message==='comp'?'That project uses components this version does not have, so it cannot be opened safely.':'That file could not be read as a UI / UX Studio project.')}};
 const thTpl=useMemo(()=>({travel:TPLS.find(t=>t.id==='travel')!,dark:TPLS.find(t=>t.id==='dashdark')!,pay:TPLS.find(t=>t.id==='checkout')!}),[]);
 const heroBl=useMemo(()=>({a:thTpl.travel.build(),b:thTpl.dark.build(),c:thTpl.pay.build()}),[thTpl]);
 const dark:Theme={...defTheme,mode:'dark'};
 return <div className="tv-start ims-home uih">
  <section className="uih-hero" aria-label="UI / UX Studio">
   <div className="uih-glow" aria-hidden/>
   <div className="uih-copy"><div className="kicker">CREATE / UI / UX STUDIO</div><h1 className="uih-h1"><span>UI / UX</span> <em>Studio.</em></h1>
    <p className="lead">Design, build and prototype complete product experiences. Create screens, connect flows, build reusable components and review your work across devices.</p>
    <div className="uih-cta"><button className="tv-b pri big" onClick={()=>setDlg('new')}>+ New Project</button><button className="tv-b big" onClick={()=>setDlg('import')}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg> Import Design</button>{latest&&<button className="tv-b big" onClick={()=>open(latest.id)}>Continue “{latest.title.slice(0,22)}”</button>}</div></div>
   <div className="uih-art" aria-hidden>
    <div className="uih-dev ph d1"><UiThumb lazy={false} blocks={heroBl.c} theme={dark} vp="iphone" width={170} height={350} label="Checkout screen preview"/></div>
    <div className="uih-dev ph d2"><UiThumb lazy={false} blocks={heroBl.a} theme={dark} vp="iphone" width={190} height={395} label="Travel app screen preview"/></div>
    <div className="uih-dev ph d3"><UiThumb lazy={false} blocks={heroBl.b} theme={dark} vp="iphone" width={170} height={350} label="Dashboard screen preview"/></div></div>
  </section>
  <section className="uih-cards" aria-label="Workflow shortcuts">
   {([['Design Screens','Build precise mobile, tablet and desktop interfaces.',()=>setDlg('new'),<svg key="a" viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="8" y="6" width="26" height="48" rx="5"/><rect x="26" y="14" width="26" height="40" rx="5" opacity=".6"/><path d="M14 16h14M14 22h9" strokeLinecap="round"/></svg>],['Create Flows','Map user journeys, screen relationships and navigation.',()=>showTab('flows'),<svg key="b" viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="4" y="8" width="16" height="12" rx="3"/><rect x="40" y="22" width="16" height="12" rx="3"/><rect x="4" y="40" width="16" height="12" rx="3"/><path d="M20 14h8q6 0 6 6v8q0 6 6 6M20 46h12q8 0 8-8" strokeDasharray="3 3"/></svg>],['Prototype','Connect interactions, transitions and states.',()=>latest?open(latest.id,{mode:'prototype'}):showTab('flows'),<svg key="c" viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 12l26 18-26 18z" strokeLinejoin="round"/><path d="M4 30h8M48 14h8M48 46h8" strokeLinecap="round" opacity=".6"/></svg>],['Review & Iterate','Check responsive behaviour, accessibility and design details.',()=>latest?open(latest.id,{mode:'inspect'}):showTab('templates'),<svg key="d" viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M30 6l20 7v15c0 13-9 21-20 25C19 49 10 41 10 28V13z" strokeLinejoin="round"/><path d="M21 30l7 7 12-14" strokeLinecap="round" strokeLinejoin="round"/></svg>]] as [string,string,()=>void,React.ReactNode][]).map(([t,d,f,art])=>
    <button key={t} className="uih-card" onClick={f}><span className="uih-ct"><b>{t}</b><span>{d}</span></span><span className="uih-cart" aria-hidden>{art}</span></button>)}
  </section>
  <section className="uih-start" aria-labelledby="uih-st"><div className="uih-sh"><h2 id="uih-st">Start from a template</h2><button className="uih-va" onClick={()=>showTab('templates')}>View all →</button></div>
   <div className="uih-sr"><button className="uih-blank" onClick={()=>create(blankPay('Untitled project','mobile'))}><span aria-hidden>+</span>Blank Screen</button>
    {TPLS.filter(t=>t.vp==='iphone').slice(0,5).map(t=>{const d=vpDims(t.vp);return <button key={t.id} className="uih-stc" onClick={()=>create(tplPay(t.name,'mobile',[t.id]))} aria-label={'Use template '+t.name}><span className="uih-stp"><TplThumb id={t.id} w={150} h={190}/></span><b>{t.name}</b><small>Mobile · {d.w} × {d.h}</small></button>})}</div></section>
  <section ref={tabsRef} className="uih-tabs" aria-label="Projects and libraries">
   <div className="tv-tabs uih-tl" role="tablist">{TABS.map(([k,l])=><button key={k} role="tab" aria-selected={tab===k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{l}</button>)}</div>
   {err&&<p className="tv-err" role="alert">{err}</p>}
   {tab==='recent'&&<div role="tabpanel">
    <p className="ims-sub">Stored in this browser on this device. Nothing is uploaded or synced; use More → Download project backup inside a project to keep a copy.</p>
    {list===null?<p className="ims-sub">Looking for saved projects…</p>:!list.length?<div className="uih-empty"><h3>Create your first project</h3><p>New work will appear here. Start from a template or a blank screen.</p><div className="uih-cta"><button className="tv-b pri" onClick={()=>setDlg('new')}>+ New Project</button><button className="tv-b" onClick={()=>{const t=TPLS.find(q=>q.id==='onboard')!;create(tplPay(t.name,'mobile',[t.id]))}}>Try the Onboarding template</button><button className="tv-b" onClick={()=>{const t=TPLS.find(q=>q.id==='dash')!;create(tplPay(t.name,'desktop',[t.id]))}}>Try the Dashboard template</button></div></div>:
    <div className="uih-grid">
     <button className="uih-new" onClick={()=>setDlg('new')}><span aria-hidden>+</span>New Project</button>
     {list.map(p=><article key={p.id} className="uih-proj"><button className="uih-pt-b" onClick={()=>open(p.id)} aria-label={'Open '+p.title}><ProjThumb id={p.id} width={250} height={170}/></button>
      <div className="uih-pm"><div><b>{p.title}</b><small>{platName(p.platform)} · {p.screens} screen{p.screens===1?'':'s'} · {p.updated?when(p.updated):'Date not recorded'}</small></div>
       <div className="tv-pop"><button className="tv-ic" aria-label={'More for '+p.title} aria-haspopup="menu" aria-expanded={menu===p.id} onClick={()=>setMenu(menu===p.id?'':p.id)}>⋯</button>{menu===p.id&&<div className="tv-menu right" role="menu"><button role="menuitem" onClick={()=>open(p.id)}>Open</button><button role="menuitem" onClick={()=>{setNm(p.title);setAct({k:'rename',p});setMenu('')}}>Rename</button><button role="menuitem" onClick={()=>dup(p)}>Duplicate</button><button role="menuitem" onClick={()=>{setAct({k:'delete',p});setMenu('')}}>Delete…</button></div>}</div></div></article>)}</div>}</div>}
   {tab==='templates'&&<div role="tabpanel"><p className="ims-sub">Each template creates editable screens made of real components, not images. Pick one to open it as a new project.</p>
    <div className="uih-grid t">
     <button className="uih-new" onClick={()=>create(blankPay('Untitled project','mobile'))}><span aria-hidden>+</span>Blank project</button>
     {TPLS.map(t=>{const d=vpDims(t.vp);return <article key={t.id} className="uih-tpl"><button className="uih-pt-b" onClick={()=>create(tplPay(t.name,t.vp==='iphone'?'mobile':'desktop',[t.id]))} aria-label={'Use template '+t.name}><TplThumb id={t.id}/></button><div className="uih-pm"><div><b>{t.name}</b><small>{d.w<500?'Mobile':'Desktop'} · {d.w}×{d.h}</small></div></div><p>{t.note}</p></article>})}</div></div>}
   {tab==='kits'&&<div role="tabpanel"><p className="ims-sub">A kit is a ready set of components. Opening one copies it into a new project, where you can edit it, make components from it and export.</p>
    <div className="uih-grid t">{KITS.map(k=><article key={k.id} className="uih-tpl"><button className="uih-pt-b" onClick={()=>create(kitPay(k))} aria-label={'Open kit '+k.name}><KitThumb k={k}/></button><div className="uih-pm"><div><b>{k.name}</b><small>{k.comps.length} components</small></div><button className="tv-b sm" onClick={()=>create(kitPay(k))}>Open kit</button></div><p>{k.note}</p></article>)}</div></div>}
   {tab==='components'&&<div role="tabpanel"><p className="ims-sub">The component library used by every project. {COMPS.length} components with editable properties and states. Add them from the Add panel inside a project.</p>
    {CATS.map(c=>{const cs=COMPS.filter(k=>k.cat===c);return cs.length?<div key={c}><h3 className="uih-ch">{c}</h3><div className="uih-comps">{cs.map(k=><div key={k.id} className="uih-comp"><CompThumb id={k.id}/><b>{k.name}</b><small>{k.states.length>1?k.states.length+' states':'1 state'} · {k.fields.length} properties</small></div>)}</div></div>:null})}</div>}
   {tab==='flows'&&<div role="tabpanel"><p className="ims-sub">A flow is a set of screens linked by interactions. These start as clickable prototypes; edit any screen after opening.</p>
    <div className="uih-grid t">{FLOWS.map(f=><article key={f.id} className="uih-tpl"><button className="uih-pt-b uih-strip" onClick={()=>create(flowPay(f.name,f.ids),{mode:'prototype',flow:true})} aria-label={'Open flow '+f.name}>{f.ids.map((id,i)=><span key={id}><TplThumb id={id} w={72} h={120}/>{i<f.ids.length-1&&<em aria-hidden>→</em>}</span>)}</button><div className="uih-pm"><div><b>{f.name}</b><small>{f.ids.length} screens · {f.ids.length-1} links</small></div><button className="tv-b sm" onClick={()=>create(flowPay(f.name,f.ids),{mode:'prototype',flow:true})}>Open flow</button></div><p>{f.note}</p></article>)}</div>
    {!!list?.some(p=>p.links>0)&&<><h3 className="uih-ch">Flows in your projects</h3><div className="uih-list">{list.filter(p=>p.links>0).map(p=><button key={p.id} className="uih-row" onClick={()=>open(p.id,{mode:'prototype',flow:true})}><b>{p.title}</b><span>{p.screens} screens · {p.links} link{p.links===1?'':'s'}</span><em>Open flow map →</em></button>)}</div></>}</div>}
  </section>
  <section aria-labelledby="uih-l"><h2 id="uih-l" className="ims-h2">Learn the basics</h2><div className="ims-learn">{LEARN.map(([t,d])=><details key={t}><summary>{t}</summary><p>{d}</p></details>)}</div></section>
  {dlg==='new'&&<NewDlg onClose={()=>setDlg('')} onCreate={create}/>}
  {dlg==='import'&&<div className="ims-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)setDlg('')}} onKeyDown={e=>{if(e.key==='Escape')setDlg('')}}><div className="ims-dlg" role="dialog" aria-modal="true" aria-labelledby="uih-imp"><h2 id="uih-imp">Import Design</h2>
   <p className="ims-sub">Opens a UI / UX Studio project file (.json) saved with More → Download project backup. The project is copied into this browser; the file is not changed.</p>
   <ul className="uih-fmt"><li><b>Supported:</b> UI / UX Studio project .json</li><li><b>Not supported yet:</b> Figma files, HTML/CSS and image files. Flat images would not be editable, so they are not accepted.</li></ul>
   {err&&<p className="tv-err" role="alert">{err}</p>}
   <div className="ims-row"><button className="tv-b" onClick={()=>setDlg('')}>Cancel</button><label className="tv-b pri">Choose project file<input type="file" hidden accept="application/json,.json" onChange={e=>{importFile(e.target.files?.[0]);e.target.value='';}}/></label></div></div></div>}
  {act&&<div className="ims-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)setAct(null)}} onKeyDown={e=>{if(e.key==='Escape')setAct(null)}}><div className="ims-dlg" role="dialog" aria-modal="true" aria-label={act.k==='delete'?'Delete project':'Rename project'}>
   {act.k==='rename'?<><h2>Rename project</h2><label className="tv-f"><span>Name</span><input autoFocus value={nm} maxLength={60} onChange={e=>setNm(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')doAct()}}/></label></>:<><h2>Delete “{act.p.title}”?</h2><p className="ims-sub">This removes the project and all its screens from this browser. It cannot be undone. Download a backup first if you may need it.</p></>}
   <div className="ims-row"><button className="tv-b" onClick={()=>setAct(null)}>Cancel</button><button className={'tv-b '+(act.k==='delete'?'dng':'pri')} onClick={doAct} disabled={act.k==='rename'&&!nm.trim()}>{act.k==='delete'?'Delete project':'Rename'}</button></div></div></div>}
 </div>}
const useBl=(id:string)=>useMemo(()=>{const t=TPLS.find(q=>q.id===id)!;return{t,b:t.build()}},[id]);
function TplThumb({id,w=250,h=170}:{id:string;w?:number;h?:number}){const{t,b}=useBl(id);const d=vpDims(t.vp);const ww=Math.min(w,Math.round(h*d.w/d.h));return <UiThumb blocks={b} theme={{...defTheme,mode:t.dark?'dark':'light'}} vp={t.vp} width={ww} height={h} label={'Preview of '+t.name}/>}
function KitThumb({k}:{k:Kit}){const b=useMemo(()=>kitPay(k).frames[0].blocks,[k]);const d=vpDims(k.vp);return <UiThumb blocks={b} theme={defTheme} vp={k.vp} width={Math.min(250,Math.round(170*d.w/d.h))} height={170} label={'Preview of '+k.name}/>}
function CompThumb({id}:{id:string}){const b=useMemo(()=>[{id:1,c:id,p:{...COMPS.find(c=>c.id===id)!.def},pad:'md',bg:'none'} as Block],[id]);return <UiThumb blocks={b} theme={defTheme} vp="d1280" width={200} height={96} label={'Preview of '+id}/>}
function NewDlg({onClose,onCreate}:{onClose:()=>void;onCreate:(p:UPay,o?:any)=>void}){
 const[name,setName]=useState('Untitled project');const[plat,setPlat]=useState('mobile');const[tpl,setTpl]=useState('');const[desc,setDesc]=useState('');const[dk,setDk]=useState(false);const ok=name.trim().length>0;
 const go=()=>{if(!ok)return;const t=name.trim().slice(0,60);let p=tpl?tplPay(t,TPLS.find(q=>q.id===tpl)!.vp==='iphone'?'mobile':plat==='mobile'?'desktop':plat,[tpl],desc):blankPay(t,plat,desc);if(dk)p={...p,theme:{...p.theme,mode:'dark'}};onCreate(p)};
 return <div className="ims-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}} onKeyDown={e=>{if(e.key==='Escape')onClose()}}><div className="ims-dlg" role="dialog" aria-modal="true" aria-labelledby="uih-nw"><h2 id="uih-nw">New Project</h2>
  <label className="tv-f"><span>Project name</span><input autoFocus value={name} maxLength={60} onChange={e=>setName(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')go()}}/></label>
  <div className="tv-f"><span>Platform</span><div className="uih-chips" role="radiogroup" aria-label="Platform">{PLATFORMS.map(([k,l])=><button key={k} role="radio" aria-checked={plat===k} className={'tv-b sm'+(plat===k?' on':'')} aria-pressed={plat===k} onClick={()=>setPlat(k)}>{l}</button>)}</div></div>
  <label className="tv-f"><span>Start from</span><select value={tpl} onChange={e=>setTpl(e.target.value)}><option value="">Blank screen</option>{TPLS.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
  {tpl&&<p className="ims-sub">The template sets its own screen size. You can change it later from the device menu.</p>}
  <label className="tv-f"><span>Description (optional)</span><textarea rows={2} value={desc} maxLength={200} onChange={e=>setDesc(e.target.value)}/></label>
  <label className="uih-chk"><input type="checkbox" checked={dk} onChange={e=>setDk(e.target.checked)}/> Design the product in a dark theme (this is your product, not the AMELIO theme)</label>
  <div className="ims-row"><button className="tv-b" onClick={onClose}>Cancel</button><button className="tv-b pri" onClick={go} disabled={!ok}>Create project</button></div></div></div>}
