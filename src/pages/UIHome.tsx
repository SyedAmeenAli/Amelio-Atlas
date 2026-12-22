import type React from 'react';import {useEffect,useMemo,useRef,useState} from 'react';
import '../trace.css';import '../imagestudio.css';import '../uistudio.css';
import {takeIntent} from '../lib/startIntent';
import {COMPS,CATS,Block,Theme} from '../lib/uiKit';
import {TPLS,bump} from '../lib/uiTemplates';
import {UProj,UPay,PLATFORMS,KITS,FLOWS,Kit,listProjects,renameProject,duplicateProject,newId,putMeta,savePay,loadPay,blankPay,tplPay,kitPay,flowPay,countLinks,defTheme,FrameD} from '../lib/uiProjects';
import {known} from '../lib/uiRender';
import {softDelete} from '../lib/projectsHub';
import StudioTop,{Fold} from '../components/StudioTop';
import UiThumb,{vpDims} from '../components/UiThumb';
const when=(t:number)=>t?new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})+' '+new Date(t).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}):'Date not recorded';
type Show='phone'|'web'|'flows';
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
 const[list,setList]=useState<UProj[]|null>(null);const[show,setShow]=useState<Show>('phone');const[dlg,setDlg]=useState<''|'new'|'import'>('');const[err,setErr]=useState('');const[menu,setMenu]=useState('');const[mine,setMine]=useState(false);const[act,setAct]=useState<{k:'rename';p:UProj}|null>(null);const[nm,setNm]=useState('');
 const refresh=()=>listProjects().then(setList).catch(()=>setList([]));
 const open=(id:string,o?:{mode?:string;flow?:boolean;fresh?:boolean})=>{if(o)sessionStorage.setItem('ui-open',JSON.stringify(o));location.hash='#/uibuilder/'+id};
 const create=async(pay:UPay,o?:{mode?:string;flow?:boolean})=>{const id=newId();const now=Date.now();await savePay(id,pay);await putMeta({id,title:pay.title||'Untitled project',desc:pay.desc,platform:pay.platform,created:now,updated:now,screens:pay.frames.length,links:countLinks(pay.frames)});open(id,{...o,fresh:true})};
 useEffect(()=>{const f=()=>{refresh()};window.addEventListener('atlas-trash',f);return()=>window.removeEventListener('atlas-trash',f)},[]);// Undo puts a design back
 useEffect(()=>{refresh();const i=takeIntent();if(!i)return;if(i.kind==='recent'){listProjects().then(l=>l[0]?open(l[0].id):void 0)}else if(i.kind==='blank')create(blankPay('Untitled project','mobile'));else if(i.kind==='sample'&&i.id){if(i.id.startsWith('flow:'))create(flowPay('Flow',i.id.slice(5).split(',')),{mode:'prototype',flow:true});else{const t=TPLS.find(q=>q.id===i.id);if(t)create(tplPay(t.name,t.vp==='iphone'?'mobile':'desktop',[t.id]))}}},[]);
 useEffect(()=>{if(!menu)return;const c=(e:PointerEvent)=>{if(!(e.target as Element).closest?.('.tv-pop'))setMenu('')};window.addEventListener('pointerdown',c);return()=>window.removeEventListener('pointerdown',c)},[menu]);
 const latest=list?.[0];

 const dup=async(p:UProj)=>{await duplicateProject(p.id);refresh();setMenu('')};
 const doAct=async()=>{if(!act)return;if(nm.trim())await renameProject(act.p.id,nm.trim().slice(0,60));setAct(null);refresh()};
 const importFile=async(f?:File|null)=>{if(!f)return;if(!/\.json$/i.test(f.name)&&f.type!=='application/json'){setErr('That file is not a UI / UX Studio project. Import accepts a project .json exported from this tool.');return}
  try{const d=JSON.parse(await f.text());let pay:UPay;
   if(d&&d.v===2&&Array.isArray(d.frames)&&d.frames.length)pay={...d,title:d.title||f.name.replace(/\.json$/i,'')};
   else if(d&&Array.isArray(d.blocks)&&d.theme)pay={v:2,aid:1,title:f.name.replace(/\.json$/i,''),frames:[{id:1,name:'Screen 1',vp:d.vp,cw:d.cw,ch:d.ch,blocks:d.blocks,tpl:d.tpl,al:d.al}],theme:d.theme,comps:d.comps||[]};
   else throw new Error('shape');
   const bad=pay.frames.some(fr=>!Array.isArray(fr.blocks)||fr.blocks.some((b:Block)=>!known(b.c)));if(bad)throw new Error('comp');
   bump(Math.max(0,...pay.frames.flatMap(fr=>fr.blocks.map((b:Block)=>b.id))));setErr('');await create(pay)}
  catch(e){setErr((e as Error).message==='comp'?'That project uses components this version does not have, so it cannot be opened safely.':'That file could not be read as a UI / UX Studio project.')}};
 return <div className="tv-start ims-home uih">
  <StudioTop name="UI / UX Studio" lead="Design screens for an app or a website, link them, and click through them like the real thing." last={latest?{title:latest.title,on:()=>open(latest.id)}:null} ways={[
   {t:'Phone app',s:'Start with an empty phone screen',main:true,art:<Dev k="phone"/>,on:()=>create(blankPay('Untitled app','mobile'))},
   {t:'Website',s:'Start with an empty desktop page',art:<Dev k="web"/>,on:()=>create(blankPay('Untitled website','desktop'))},
   {t:'Tablet app',s:'Start with an empty tablet screen',art:<Dev k="tab"/>,on:()=>create(blankPay('Untitled tablet app','tablet'))}]}/>
  {err&&!dlg&&<p className="tv-err" role="alert">{err}</p>}
  {!!list?.length&&<section className="st-sec" aria-labelledby="uih-rp"><div className="st-h"><h2 id="uih-rp">Your projects</h2></div><div className="uih-grid">
     {(mine?list||[]:(list||[]).slice(0,4)).map(p=><article key={p.id} className="uih-proj"><button className="uih-pt-b" onClick={()=>open(p.id)} aria-label={'Open '+p.title}><ProjThumb id={p.id} width={250} height={170}/></button>
      <div className="uih-pm"><div><b>{p.title}</b><small>{p.screens} screen{p.screens===1?'':'s'} · {platName(p.platform)} · {p.updated?when(p.updated):'Date not recorded'}{p.links>0?` · ${p.links} link${p.links===1?'':'s'}`:''}</small></div>
       <div className="tv-pop"><button className="tv-ic" aria-label={'More for '+p.title} aria-haspopup="menu" aria-expanded={menu===p.id} onClick={()=>setMenu(menu===p.id?'':p.id)}>⋯</button>{menu===p.id&&<div className="tv-menu right" role="menu"><button role="menuitem" onClick={()=>open(p.id)}>Open</button><button role="menuitem" onClick={()=>{setNm(p.title);setAct({k:'rename',p});setMenu('')}}>Rename</button><button role="menuitem" onClick={()=>dup(p)}>Duplicate</button><button role="menuitem" className="dng" onClick={()=>{setMenu('');void softDelete('UI / UX',p.id,p.title).then(refresh)}}>Move to Trash</button></div>}</div></div></article>)}</div>{!mine&&(list?.length||0)>4&&<p><button className="tv-b" onClick={()=>setMine(true)}>Show all {list!.length}</button></p>}<p className="ims-sub">Saved in this browser only. Inside a project, More → Download project backup keeps a copy.</p></section>}
  <section className="st-sec" aria-labelledby="uih-st"><div className="st-h"><h2 id="uih-st">Or start from a ready screen</h2><div className="pho-chips" role="group" aria-label="Kind of screen">{([['phone','Phone'],['web','Website'],['flows','Several linked screens']] as [Show,string][]).map(([k,l])=><button key={k} aria-pressed={show===k} className={show===k?'on':''} onClick={()=>setShow(k)}>{l}</button>)}</div></div>
   {show!=='flows'?<div className="uih-grid t">{TPLS.filter(t=>(t.vp==='iphone')===(show==='phone')).map(t=><article key={t.id} className="uih-tpl"><button className={'uih-pt-b'+(show==='phone'?' tallb':'')} onClick={()=>create(tplPay(t.name,t.vp==='iphone'?'mobile':'desktop',[t.id]))} aria-label={'Use '+t.name}><TplThumb id={t.id} h={show==='phone'?260:170}/></button><div className="uih-pm"><div><b>{t.name}</b><small>{t.note}</small></div></div></article>)}</div>
   :<div className="uih-grid t">{FLOWS.map(f=><article key={f.id} className="uih-tpl"><button className="uih-pt-b uih-strip" onClick={()=>create(flowPay(f.name,f.ids),{mode:'prototype',flow:true})} aria-label={'Open '+f.name}>{f.ids.map((id,i)=><span key={id}><TplThumb id={id} w={72} h={120}/>{i<f.ids.length-1&&<em aria-hidden>→</em>}</span>)}</button><div className="uih-pm"><div><b>{f.name}</b><small>{f.ids.length} screens, already linked. {f.note}</small></div></div></article>)}</div>}</section>
  <Fold t="Ready component sets" s="Buttons, forms and cards to edit and reuse">{()=>
    <div className="uih-grid t">{KITS.map(k=><article key={k.id} className="uih-tpl"><button className="uih-pt-b" onClick={()=>create(kitPay(k))} aria-label={'Open kit '+k.name}><KitThumb k={k}/></button><div className="uih-pm"><div><b>{k.name}</b><small>{k.comps.length} components</small></div><button className="tv-b sm" onClick={()=>create(kitPay(k))}>Open kit</button></div><p>{k.note}</p></article>)}</div>}</Fold>
  <Fold t="See every component" s={COMPS.length+' parts you can add inside a project'}>{()=><>
    {CATS.map(c=>{const cs=COMPS.filter(k=>k.cat===c);return cs.length?<div key={c}><h3 className="uih-ch">{c}</h3><div className="uih-comps">{cs.map(k=><div key={k.id} className="uih-comp"><CompThumb id={k.id}/><b>{k.name}</b><small>{k.states.length>1?k.states.length+' states':'1 state'} · {k.fields.length} properties</small></div>)}</div></div>:null})}</>}</Fold>
  <Fold t="Learn the basics" s="Screens, spacing, components and flows"><div className="ims-learn">{LEARN.map(([t,d])=><details key={t}><summary>{t}</summary><p>{d}</p></details>)}</div></Fold>
  <Fold t="More ways to start" s="Set the name, size and theme first, or open a file"><p className="tv-row"><button className="tv-b sm" onClick={()=>setDlg('new')}>New project with options</button><button className="tv-b sm" onClick={()=>setDlg('import')}>Open a project file</button></p></Fold>
  {dlg==='new'&&<NewDlg onClose={()=>setDlg('')} onCreate={create}/>}
  {dlg==='import'&&<div className="ims-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)setDlg('')}} onKeyDown={e=>{if(e.key==='Escape')setDlg('')}}><div className="ims-dlg" role="dialog" aria-modal="true" aria-labelledby="uih-imp"><h2 id="uih-imp">Import Design</h2>
   <p className="ims-sub">Opens a UI / UX Studio project file (.json) saved with More → Download project backup. The project is copied into this browser; the file is not changed.</p>
   <ul className="uih-fmt"><li><b>Supported:</b> UI / UX Studio project .json</li><li><b>Not supported yet:</b> Figma files, HTML/CSS and image files. Flat images would not be editable, so they are not accepted.</li></ul>
   {err&&<p className="tv-err" role="alert">{err}</p>}
   <div className="ims-row"><button className="tv-b" onClick={()=>setDlg('')}>Cancel</button><label className="tv-b pri">Choose project file<input type="file" hidden accept="application/json,.json" onChange={e=>{importFile(e.target.files?.[0]);e.target.value='';}}/></label></div></div></div>}
  {act&&<div className="ims-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)setAct(null)}} onKeyDown={e=>{if(e.key==='Escape')setAct(null)}}><div className="ims-dlg" role="dialog" aria-modal="true" aria-label="Rename project">
   <><h2>Rename project</h2><label className="tv-f"><span>Name</span><input autoFocus value={nm} maxLength={60} onChange={e=>setNm(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')doAct()}}/></label></>
   <div className="ims-row"><button className="tv-b" onClick={()=>setAct(null)}>Cancel</button><button className="tv-b pri" onClick={doAct} disabled={!nm.trim()}>Rename</button></div></div></div>}
 </div>}
const Dev=({k}:{k:'phone'|'web'|'tab'})=><svg viewBox="0 0 200 120" fill="none" stroke="currentColor" strokeWidth="2">{k==='phone'?<><rect x="74" y="8" width="52" height="104" rx="9"/><path d="M84 28h32M84 38h20"/><rect x="84" y="50" width="32" height="26" rx="4" fill="currentColor" stroke="none"/><rect x="84" y="86" width="32" height="12" rx="6"/></>:k==='web'?<><rect x="24" y="16" width="152" height="90" rx="7"/><path d="M24 32h152M36 48h54M36 58h38"/><rect x="36" y="74" width="34" height="13" rx="6" fill="currentColor" stroke="none"/><rect x="108" y="46" width="54" height="46" rx="4"/></>:<><rect x="58" y="10" width="84" height="100" rx="8"/><path d="M70 28h60M70 38h36"/><rect x="70" y="50" width="27" height="42" rx="4" fill="currentColor" stroke="none"/><rect x="103" y="50" width="27" height="42" rx="4"/></>}</svg>;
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
