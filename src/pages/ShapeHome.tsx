import {useEffect,useMemo,useState} from 'react';
import '../trace.css';import '../imagestudio.css';import '../uistudio.css';import '../shapelab.css';
import {softDelete} from '../lib/projectsHub';
import StudioTop,{Fold} from '../components/StudioTop';
import {takeIntent} from '../lib/startIntent';
import {idbGet} from '../lib/io';
import {PRE,TPL_CATS,Tpl,makePreset,blank} from '../lib/shapePresets';
import {SMeta,SDoc,blankDoc,docFromTemplate,thumbSvg,dataUrl,listShapes,loadShape,createShape,renameShape,archiveShape,duplicateShape,TEMPLATES,svgToVec,applyMat} from '../lib/shapeProjects';
const when=(t:number)=>t?new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})+' '+new Date(t).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}):'Date not recorded';
type Panel='' |'pattern'|'text'|'modules'|'export';
const open=(id:string,o:{fresh?:boolean;panel?:Panel}={})=>{sessionStorage.setItem('shape-open',JSON.stringify(o));location.hash='#/shape/'+id};
function Thumb({d,px}:{d:SDoc;px:number}){return <img className="sv-th" alt="" width={px} height={px} src={dataUrl(thumbSvg(d,px))}/>}
function ProjThumb({id,px}:{id:string;px:number}){const[d,setD]=useState<SDoc|null>(null);useEffect(()=>{let dead=false;loadShape(id).then(x=>{if(!dead)setD(x)});return()=>{dead=true}},[id]);return d?<Thumb d={d} px={px}/>:<div className="sv-th ph" style={{width:px,height:px}}/>}
const tplDoc=(t:Tpl)=>docFromTemplate(t);
const SIZES=[8,16,24,32,48,64];
const SHORT:[string,string,'grid'|'vector'|'3d',Panel,string][]=[
 ['Fill a grid','Click squares to build a shape','grid','','M4 4h16v16H4zM4 12h16M12 4v16'],
 ['Draw with points','Exact lines and curves','vector','','M4 20L10 8l4 6 6-10M4 20h.01M10 8h.01M14 14h.01M20 4h.01'],
 ['Make it 3D','Depth, material and light','3d','','M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5'],
 ['Stamp pieces','Build from ready blocks','grid','modules','M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7z'],
 ['Make a pattern','One tile, repeated','grid','pattern','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],
 ['Letters to shape','Your word as squares','grid','text','M5 6V4h14v2M12 4v16M9 20h6']];
export default function ShapeHome(){
 const[list,setList]=useState<SMeta[]|null>(null);const[arch,setArch]=useState(false);const[menu,setMenu]=useState('');const[mine,setMine]=useState(false);const[dlg,setDlg]=useState<''|'new'|'rename'|'tpl'>('');const[sel,setSel]=useState<SMeta|null>(null);const[nm,setNm]=useState('');const[err,setErr]=useState('');const[cat,setCat]=useState('');const[all,setAll]=useState(false);const[prev,setPrev]=useState<Tpl|null>(null);
 const[nf,setNf]=useState({name:'',from:'empty' as 'empty'|'template',mode:'grid' as 'grid'|'vector',n:16,w:16,h:16,custom:false,tpl:TEMPLATES[0].id});
 const refresh=()=>listShapes(arch).then(setList).catch(()=>{setList([]);setErr('Saved shapes could not be read from this browser.')});
 useEffect(()=>{refresh()},[arch]);
 useEffect(()=>{const f=()=>{refresh()};window.addEventListener('atlas-trash',f);return()=>window.removeEventListener('atlas-trash',f)},[arch]);// Undo puts a design back
 useEffect(()=>{if(!menu)return;const c=(e:PointerEvent)=>{if(!(e.target as Element).closest?.('.tv-pop'))setMenu('')};window.addEventListener('pointerdown',c);return()=>window.removeEventListener('pointerdown',c)},[menu]);
 // Hand-offs from other tools (Logo lab "Extrude in 3D", start pages and sample pickers)
 useEffect(()=>{const i=takeIntent();if(!i)return;(async()=>{
  if(i.kind==='sample'&&i.id==='handoff'){const s=await idbGet<string>('shape-vector-handoff');if(!s){setErr('Nothing was sent from the Logo lab.');return}const r=await svgToVec(s).catch(()=>null);if(!r){setErr('The Logo lab artwork has no filled shapes to bring in.');return}const d=blankDoc();d.vec=r.vec;d.mode='3d';d.src='vector';d.title='From the Logo lab';open(await createShape('From the Logo lab',d),{fresh:true})}
  else if(i.kind==='sample'&&i.id&&PRE[i.id]){const d=blankDoc();d.g=makePreset(i.id,16);d.title=i.id;open(await createShape(i.id,d),{fresh:true})}
  else if(i.kind==='blank'){const d=blankDoc();open(await createShape('Untitled shape',d),{fresh:true})}})()},[]);
 const create=async(d:SDoc,title:string,panel:Panel='')=>{try{const id=await createShape(title,{...d,title});open(id,{fresh:true,panel})}catch{setErr('The project could not be saved in this browser.')}};
 const fromEmpty=(mode:'grid'|'vector'|'3d',panel:Panel='')=>{const d=blankDoc(16);d.mode=mode;if(mode==='vector')d.src='vector';if(mode==='3d')d.g=makePreset('Flower',16);if(mode==='3d')applyMat(d,'Matte Clay');if(panel==='pattern'||panel==='modules')d.g=panel==='pattern'?makePreset('Chevron',8):d.g;return create(mode==='3d'?{...d,g:d.g}:d,mode==='3d'?'Untitled 3D shape':'Untitled shape',panel)};
 const submit=()=>{const name=nf.name.trim()||'Untitled shape';if(nf.from==='template'){const t=TEMPLATES.find(x=>x.id===nf.tpl)!;create(tplDoc(t),nf.name.trim()||t.name);return}
  const n=nf.custom?[nf.w,nf.h]:[nf.n,nf.n];if(nf.custom&&(!(n[0]>=4&&n[0]<=64)||!(n[1]>=4&&n[1]<=64))){setErr('Custom grid sizes must be between 4 and 64 cells on each side.');return}
  const d=blankDoc(n[0],n[0],n[1]);d.g=blank(n[0],n[1]);if(nf.mode==='vector'){d.mode='vector';d.src='vector'}create(d,name)};
 const applyTpl=(t:Tpl)=>create(tplDoc(t),t.name);
 const latest=list?.find(p=>!p.archived);
 const shown=useMemo(()=>TEMPLATES.filter(t=>!cat||t.cat===cat),[cat]);
 return <div className="tv-start ims-home uih sv-home">
  <StudioTop name="Shape & Vector Lab" lead="Fill squares on a grid to make a shape. Then turn it into a pattern, clean lines or a 3D object." last={latest?{title:latest.title,on:()=>open(latest.id)}:null} tight ways={SHORT.map(([t,x,m,p,ic],n)=>({t,s:x,main:n===0,art:<svg viewBox="-4 -4 32 32" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round"><path d={ic}/></svg>,on:()=>void fromEmpty(m,p)}))}/>
  {err&&<p className="tv-err" role="alert">{err}</p>}
  {(!!list?.length||arch)&&<section className="st-sec" aria-labelledby="sv-p"><div className="st-h"><h2 id="sv-p">Your shapes</h2><label className="pho-chk push"><input type="checkbox" checked={arch} onChange={e=>setArch(e.target.checked)}/> Show archived</label></div>
   <div className="uih-grid sv-grid">{(mine?list||[]:(list||[]).slice(0,4)).map(p=><article key={p.id} className={'uih-proj'+(p.archived?' pho-arch':'')}><button className="uih-pt-b" onClick={()=>open(p.id)} aria-label={'Open '+p.title}><ProjThumb id={p.id} px={200}/></button>
      <div className="uih-pm"><div><b>{p.title}{p.archived?' (archived)':''}</b><small><span className="sv-badge">{p.mode==='3d'?'3D':p.src==='vector'?'Vector':'Grid'}</span> {p.info.replace(/^[^·]*·\s*/,'')}</small><small>{p.updated?when(p.updated):'Date not recorded'}</small></div>
       <div className="tv-pop"><button className="tv-ic" aria-label={'More for '+p.title} aria-haspopup="menu" aria-expanded={menu===p.id} onClick={()=>setMenu(menu===p.id?'':p.id)}>⋯</button>{menu===p.id&&<div className="tv-menu right" role="menu"><button role="menuitem" onClick={()=>open(p.id)}>Open</button><button role="menuitem" onClick={()=>{setSel(p);setNm(p.title);setDlg('rename');setMenu('')}}>Rename</button><button role="menuitem" onClick={async()=>{setMenu('');await duplicateShape(p.id);refresh()}}>Duplicate</button>{p.id!=='legacy'&&<button role="menuitem" onClick={async()=>{await archiveShape(p.id,!p.archived);setMenu('');refresh()}}>{p.archived?'Restore':'Archive'}</button>}<button role="menuitem" className="dng" onClick={()=>{setMenu('');void softDelete('Shape',p.id,p.title).then(refresh)}}>Move to Trash</button></div>}</div></div></article>)}</div>{!mine&&(list?.length||0)>4&&<p><button className="tv-b" onClick={()=>setMine(true)}>Show all {list!.length}</button></p>}<p className="ims-sub">Saved in this browser only. Export → JSON inside a project keeps a copy.</p></section>}
  <section className="st-sec" aria-labelledby="sv-t"><div className="st-h"><h2 id="sv-t">Or start from a ready shape</h2><div className="pho-chips" role="group" aria-label="Kind of shape"><button className={!cat?'on':''} aria-pressed={!cat} onClick={()=>setCat('')}>All</button>{TPL_CATS.filter(c=>TEMPLATES.some(t=>t.cat===c)).map(c=><button key={c} className={cat===c?'on':''} aria-pressed={cat===c} onClick={()=>setCat(c)}>{c}</button>)}</div></div>
   <div className="uih-grid t sv-grid quick">{(all||cat?shown:shown.slice(0,10)).map(t=><article key={t.id} className="uih-tpl"><button className="uih-pt-b sv-tb" onClick={()=>void applyTpl(t)} aria-label={'Use '+t.name}><Thumb d={tplDoc(t)} px={150}/></button><div className="uih-pm"><div><b>{t.name}</b></div><button className="st-link" aria-label={'About '+t.name} onClick={()=>setPrev(t)}>About</button></div></article>)}</div>
   {!all&&!cat&&shown.length>10&&<p><button className="tv-b" onClick={()=>setAll(true)}>Show all {shown.length}</button></p>}</section>
  <Fold t="More ways to start" s="Choose the grid size and name first"><p className="tv-row"><button className="tv-b sm" onClick={()=>{setNf({...nf,name:''});setDlg('new')}}>New project with options</button>{!list?.length&&!arch&&<button className="tv-b sm" onClick={()=>setArch(true)}>Show archived shapes</button>}</p></Fold>
  {dlg==='new'&&<div className="ims-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)setDlg('')}} onKeyDown={e=>{if(e.key==='Escape')setDlg('')}}><div className="ims-dlg" role="dialog" aria-modal="true" aria-labelledby="sv-nt"><h2 id="sv-nt">New project</h2>
   <label className="tv-f"><span>Project name</span><input autoFocus value={nf.name} placeholder="Untitled shape" maxLength={60} onChange={e=>setNf({...nf,name:e.target.value})}/></label>
   <div className="tv-f"><span>Start from</span><div className="tv-seg" role="group">{([['empty','Empty grid'],['template','Template']] as const).map(([k,l])=><button key={k} aria-pressed={nf.from===k} onClick={()=>setNf({...nf,from:k})}>{l}</button>)}</div></div>
   {nf.from==='template'?<label className="tv-f"><span>Template</span><select value={nf.tpl} onChange={e=>setNf({...nf,tpl:e.target.value})}>{TEMPLATES.map(t=><option key={t.id} value={t.id}>{t.name} — {t.cat}</option>)}</select></label>:<>
    <div className="tv-f"><span>Start in</span><div className="tv-seg" role="group">{([['grid','Grid Builder'],['vector','Vector Mode']] as const).map(([k,l])=><button key={k} aria-pressed={nf.mode===k} onClick={()=>setNf({...nf,mode:k})}>{l}</button>)}</div></div>
    <label className="tv-f"><span>Grid size</span><select value={nf.custom?'custom':String(nf.n)} onChange={e=>e.target.value==='custom'?setNf({...nf,custom:true}):setNf({...nf,custom:false,n:+e.target.value})}>{SIZES.map(s=><option key={s} value={s}>{s} × {s}</option>)}<option value="custom">Custom…</option></select></label>
    {nf.custom&&<div className="ims-row"><input type="number" aria-label="Grid width in cells" min={4} max={64} value={nf.w} onChange={e=>setNf({...nf,w:+e.target.value})}/><span>×</span><input type="number" aria-label="Grid height in cells" min={4} max={64} value={nf.h} onChange={e=>setNf({...nf,h:+e.target.value})}/><small className="ims-sub">4 to 64 cells</small></div>}</>}
   <div className="ims-row"><button className="tv-b" onClick={()=>setDlg('')}>Cancel</button><button className="tv-b pri" onClick={submit}>Create project</button></div></div></div>}
  {dlg==='rename'&&sel&&<div className="ims-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)setDlg('')}} onKeyDown={e=>{if(e.key==='Escape')setDlg('')}}><div className="ims-dlg" role="dialog" aria-modal="true" aria-label="Rename project"><h2>Rename</h2><input autoFocus aria-label="Project name" value={nm} maxLength={60} onChange={e=>setNm(e.target.value)} onKeyDown={async e=>{if(e.key==='Enter'&&nm.trim()){await renameShape(sel.id,nm.trim());setDlg('');refresh()}}}/><div className="ims-row"><button className="tv-b" onClick={()=>setDlg('')}>Cancel</button><button className="tv-b pri" disabled={!nm.trim()} onClick={async()=>{await renameShape(sel.id,nm.trim());setDlg('');refresh()}}>Rename</button></div></div></div>}
  {prev&&<div className="ims-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)setPrev(null)}} onKeyDown={e=>{if(e.key==='Escape')setPrev(null)}}><div className="ims-dlg" role="dialog" aria-modal="true" aria-label={'Preview '+prev.name}><h2>{prev.name}</h2><div className="sv-pv"><Thumb d={tplDoc(prev)} px={260}/></div><p className="ims-sub">{prev.cat} · {prev.info}. {prev.desc}</p><div className="ims-row"><button className="tv-b" onClick={()=>setPrev(null)}>Close</button><button className="tv-b pri" onClick={()=>{const t=prev;setPrev(null);applyTpl(t)}}>Use template</button></div></div></div>}
 </div>}
