// Trace & Vector: start screen, project list and hand-off intake. The editor itself is in components/TraceEditor.
import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import {Project,PRESETS,adoptProject,createProject,deleteProject,duplicateProject,projectFromBlob,takeHandoff,useTrace} from '../lib/trace';
import {Dlg} from '../components/TraceDlg';
import '../trace.css';
const Editor=lazy(()=>import('../components/TraceEditor'));

const Sketch=({n}:{n:number})=><svg viewBox="0 0 240 150" role="img" aria-hidden="true" className="tv-ill">
 {n===0&&<><g opacity=".3" fill="#171513"><path d="M60 130V60l10-24 10 24v70zM150 130V60l10-24 10 24v70zM60 130h110v-30c0-30-20-44-55-44s-55 14-55 44z"/></g><path d="M118 40l12 26 6 64h-52l6-64z" fill="none" stroke="#F04E18" strokeWidth="3" strokeLinejoin="round"/><g fill="#fff" stroke="#F04E18" strokeWidth="1.5"><rect x="114" y="36" width="8" height="8"/><rect x="128" y="62" width="8" height="8"/><rect x="82" y="126" width="8" height="8"/></g></>}
 {n===1&&<><path d="M40 110c20-70 40 10 60-30s40 30 70-20" fill="none" stroke="#746C63" strokeWidth="2" strokeDasharray="3 4"/><path d="M40 110c22-66 38 8 60-30s40 28 70-20" fill="none" stroke="#F04E18" strokeWidth="3" strokeLinecap="round"/></>}
 {n===2&&<><g fill="none" stroke="#BFB6AA" strokeWidth="1"><circle cx="120" cy="75" r="52"/><circle cx="120" cy="75" r="30"/><path d="M120 10v130M55 75h130"/></g><path d="M120 28c26 0 44 20 44 47s-18 47-44 47-44-20-44-47 18-47 44-47z" fill="none" stroke="#171513" strokeWidth="3"/><path d="M120 45c14 14 14 46 0 60-14-14-14-46 0-60z" fill="#F04E18"/></>}
</svg>;

export default function Trace({id}:{id?:string}){
 const{projects}=useTrace();
 if(id==='handoff')return <Handoff/>;
 const p=id?projects.find(x=>x.id===id):undefined;
 if(p)return <Suspense fallback={<div className="wrap note">Loading the workspace…</div>}><Editor key={p.id} id={p.id}/></Suspense>;
 return <Start projects={projects} missing={!!id&&id!=='templates'}/>}

function Start({projects,missing}:{projects:Project[];missing:boolean}){
 const[err,setErr]=useState('');const[busy,setBusy]=useState(false);const[setup,setSetup]=useState<''|'blank'|'sketch'>('');const fileRef=useRef<HTMLInputElement>(null);const projRef=useRef<HTMLInputElement>(null);const[drag,setDrag]=useState(false);
 const trace=async(f?:File|null)=>{if(!f)return;setErr('');setBusy(true);try{const p=await projectFromBlob(f,{title:(f.name||'Reference').replace(/\.[^.]+$/,'')+' trace'});location.hash='#/trace/'+p.id}catch(e:any){setErr(String(e.message||e))}setBusy(false)};
 const openProj=async(f?:File|null)=>{if(!f)return;setErr('');try{const j=JSON.parse(await f.text());if(j.kind!=='amelio-trace')throw new Error('This file is not an AMELIO Trace & Vector project.');const p=await adoptProject(j.project,j.assets||{});location.hash='#/trace/'+p.id}catch(e:any){setErr(e instanceof SyntaxError?'This file could not be read as a project.':String(e.message||e))}};
 return <div className="tv-start" onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);void trace(e.dataTransfer.files[0])}}>
  <div className="tv-wrap">
   <p className="tv-eye">CREATE / VECTOR</p>
   <h1>Trace &amp; Vector<i>.</i></h1>
   <p className="tv-lead">Turn reference images, sketches and rough ideas into clean, editable vector artwork.</p>
   {missing&&<p className="mb-err" role="alert">That project was not found. It may have been deleted or saved in another browser.</p>}
   <div className="tv-cta"><button className="tv-b pri big" disabled={busy} onClick={()=>fileRef.current?.click()}>{busy?'Importing…':'Import image to trace'}</button><button className="tv-b big" onClick={()=>setSetup('blank')}>Start blank canvas</button></div>
   <p className="tv-note">Keep the original image on a separate reference layer. Your vector drawing remains editable. {drag&&<b>Drop the image to start tracing.</b>}</p>
   {err&&<p className="mb-err" role="alert">{err}</p>}
   <div className="tv-three">
    <button className="tv-card" onClick={()=>fileRef.current?.click()}><Sketch n={0}/><b>Trace an image</b><span>Upload a reference, fade it and draw on top. PNG, JPG, WebP or SVG.</span></button>
    <button className="tv-card" onClick={()=>setSetup('sketch')}><Sketch n={1}/><b>Start with a sketch</b><span>Draw freehand with the Pencil and tidy the curves into clean paths.</span></button>
    <button className="tv-card" onClick={()=>setSetup('blank')}><Sketch n={2}/><b>Draw from scratch</b><span>An empty artboard with Pen, shapes, grid and symmetry for logos and icons.</span></button>
   </div>
   <h2>Your projects</h2>
   {!projects.length?<p className="tv-note">No projects yet. Projects are saved in this browser only.</p>:<ul className="tv-list">{projects.map(p=><li key={p.id}><a href={'#/trace/'+p.id}><b>{p.title}</b><span className="mono">{p.w} × {p.h} {p.units} · {p.layers.filter(l=>l.ref).length} reference · {p.objs.length} objects · edited {new Date(p.updated).toLocaleDateString()}</span></a><span className="tv-row"><button className="tv-b sm" onClick={()=>{const c=duplicateProject(p.id);if(c)location.hash='#/trace/'+c.id}}>Duplicate</button><button className="tv-b sm dng" onClick={()=>{if(window.confirm('Delete “'+p.title+'” and its reference images? This cannot be undone.'))void deleteProject(p.id)}}>Delete</button></span></li>)}</ul>}
   <p className="tv-row"><button className="tv-b sm" onClick={()=>projRef.current?.click()}>Open a project file…</button></p>
   <p className="tv-note">Trace artwork you own or have permission to adapt. Tracing a logo or image does not give you the right to use it. Images stay on this device; nothing is uploaded anywhere. Related: <a href="#/logo">Logo Studio</a>, <a href="#/moodboard">Moodboard</a>.</p>
  </div>
  <input ref={fileRef} type="file" hidden accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e=>{void trace(e.target.files?.[0]);e.target.value=''}}/>
  <input ref={projRef} type="file" hidden accept="application/json,.json" onChange={e=>{void openProj(e.target.files?.[0]);e.target.value=''}}/>
  {setup&&<NewCanvas kind={setup} onClose={()=>setSetup('')}/>}
 </div>}

function NewCanvas({kind,onClose}:{kind:'blank'|'sketch';onClose:()=>void}){
 const[pre,setPre]=useState('square');const[w,setW]=useState(1000);const[h,setH]=useState(1000);const[u,setU]=useState<Project['units']>('px');const[t,setT]=useState(kind==='sketch'?'Sketch':'Untitled trace');
 return <Dlg title={kind==='sketch'?'New sketch':'New canvas'} onClose={onClose}><form className="tv-form" onSubmit={e=>{e.preventDefault();const p=createProject({title:t.trim()||'Untitled trace',w:Math.max(16,w),h:Math.max(16,h),units:u,kind});location.hash='#/trace/'+p.id}}>
  <label className="tv-f"><span>Name</span><input value={t} onChange={e=>setT(e.target.value)}/></label>
  <div className="tv-row" role="group" aria-label="Artboard presets">{PRESETS.map(([k,l,a,b])=><button type="button" key={k} className={'tv-chip'+(pre===k?' on':'')} aria-pressed={pre===k} onClick={()=>{setPre(k);setW(a);setH(b)}}>{l} {a}×{b}</button>)}<button type="button" className={'tv-chip'+(pre==='custom'?' on':'')} onClick={()=>setPre('custom')}>Custom</button></div>
  {pre==='custom'&&<div className="tv-g3"><label className="tv-f"><span>Width</span><input type="number" min={16} value={w} onChange={e=>setW(+e.target.value)}/></label><label className="tv-f"><span>Height</span><input type="number" min={16} value={h} onChange={e=>setH(+e.target.value)}/></label><label className="tv-f"><span>Units</span><select value={u} onChange={e=>setU(e.target.value as Project['units'])}><option value="px">px</option><option value="mm">mm</option><option value="in">in</option></select></label></div>}
  <p className="tv-hint">You can change the size later from the “…” menu without moving your drawing.</p>
  <div className="tv-foot"><button type="button" className="tv-b" onClick={onClose}>Cancel</button><button type="submit" className="tv-b pri">Create canvas</button></div></form></Dlg>}

function Handoff(){
 const[msg,setMsg]=useState('Opening the image as a reference…');const[bad,setBad]=useState(false);
 useEffect(()=>{let dead=false;(async()=>{try{const h=await takeHandoff();if(!h){setBad(true);setMsg('Nothing to open. Choose “Open in Trace & Vector” from an image first.');return}
  let blob=h.blob;if(!blob&&h.url){try{blob=await(await fetch(h.url,{mode:'cors'})).blob()}catch{throw new Error('That image’s website does not allow it to be copied here. Download the image yourself, then use Import image to trace.')}}
  if(!blob)throw new Error('No image data was passed.');
  const p=await projectFromBlob(blob,{title:h.title,source:h.source,creator:h.creator,license:h.license},h.to==='logo'?'logo':'trace');if(!dead)location.replace((h.to==='logo'?'#/logo/':'#/trace/')+p.id)}catch(e:any){if(!dead){setBad(true);setMsg(String(e.message||e))}}})();return()=>{dead=true}},[]);
 return <div className="tv-start"><div className="tv-wrap"><h1>Trace &amp; Vector<i>.</i></h1><p className={bad?'mb-err':'tv-lead'} role={bad?'alert':'status'}>{msg}</p>{bad&&<p><a className="tv-b" href="#/trace">Go to Trace &amp; Vector</a></p>}</div></div>}
