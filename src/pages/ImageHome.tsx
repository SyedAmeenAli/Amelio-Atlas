import {useEffect,useRef,useState} from 'react';
import '../trace.css';import '../imagestudio.css';
import {setIntent,takeIntent,Intent} from '../lib/startIntent';
import {IProj,listProjects,renameProject,duplicateProject,newId} from '../lib/imageProjects';
import {TASKS,PRESETS} from '../lib/imageTasks';
import {softDelete} from '../lib/projectsHub';
import StudioTop,{Fold} from '../components/StudioTop';
const when=(t:number)=>t?new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})+' '+new Date(t).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}):'Date not recorded';
const BGS:[string,string][]=[['transparent','Transparent'],['#FFFFFF','White'],['#F8F0E7','Paper'],['#171513','Dark']];
const SAY:Record<string,string>={'remove-bg':'Make the area around something see-through.',retouch:'Fix the light and the colours.',cutout:'Keep one part of a photo and drop the rest.','poster-image':'Write big words over a photo.',duotone:'Turn a photo into two colours.',web:'Crop it and make the file small.'};
const LEARN:[string,string][]=[
 ['Crop and composition','Crop trims the frame and fixes the final aspect ratio. Choose a ratio, then use Zoom and Pan to place the subject. Rotate and Flip live beside it.'],
 ['Light and colour','Start with Light: exposure, contrast, highlights and shadows. Then Colour: temperature, tint and saturation. Hold Before/After to compare with the original.'],
 ['Selection and masking','A selection chooses an area. A mask uses a selection to hide or show a layer without deleting pixels. Add, Subtract and Intersect combine selections.'],
 ['Brush, erase and restore','Brush paints on its own layer. Eraser cuts the photo to real transparency. Restore brings back photo you erased. Each stroke is one undo step.'],
 ['Layers and non-destructive editing','Adjustments are stored as settings, not baked into pixels. Extra pictures, colour backgrounds and adjustment layers stack above or behind the photo.'],
 ['Export and transparency','PNG and WebP keep transparency. JPEG cannot, so pick a background colour before exporting. The saved project always stays editable.']];
export default function ImageHome(){
 const[list,setList]=useState<IProj[]|null>(null);const[dlg,setDlg]=useState(false);const[err,setErr]=useState('');const[menu,setMenu]=useState('');const fileRef=useRef<HTMLInputElement>(null);const newBtn=useRef<HTMLButtonElement>(null);
 const refresh=()=>listProjects().then(setList).catch(()=>setList([]));
 const go=(i:Intent|null,id=newId())=>{if(i)setIntent(i);location.hash='#/image/'+id};
 useEffect(()=>{const f=()=>{refresh()};window.addEventListener('atlas-trash',f);return()=>window.removeEventListener('atlas-trash',f)},[]);// Undo puts a design back
 useEffect(()=>{refresh();const i=takeIntent();if(i){if(i.kind==='recent'){listProjects().then(l=>l[0]?go(null,l[0].id):void 0)}else go(i)}},[]);
 useEffect(()=>{if(!menu)return;const c=(e:PointerEvent)=>{if(!(e.target as Element).closest?.('.tv-pop'))setMenu('')};window.addEventListener('pointerdown',c);return()=>window.removeEventListener('pointerdown',c)},[menu]);
 const task=useRef('');const[drag,setDrag]=useState(false);const choose=(id='')=>{task.current=id;fileRef.current?.click()};
 useEffect(()=>{const f=(e:ClipboardEvent)=>{if((e.target as HTMLElement)?.closest?.('input,textarea'))return;const x=[...(e.clipboardData?.files||[])].find(z=>z.type.startsWith('image/'));if(x){e.preventDefault();task.current='';pick(x)}};window.addEventListener('paste',f);return()=>window.removeEventListener('paste',f)},[]);// eslint-disable-line react-hooks/exhaustive-deps
 const pick=(f?:File|null)=>{if(!f)return;if(!/^image\/(png|jpe?g|webp|gif|svg)/.test(f.type)){setErr('That file is not a supported image. Use PNG, JPEG, WebP, GIF or SVG.');return}if(f.size>60e6){setErr('That image is over 60 MB. Resize it first, then try again.');return}setErr('');go({kind:'file',id:task.current||undefined,file:f,title:f.name.replace(/\.[^.]+$/,'').slice(0,60)||'Untitled Image'})};
 const latest=list?.[0];
 const[act,setAct]=useState<{k:'rename';p:IProj}|null>(null);const[nm,setNm]=useState('');const rename=(p:IProj)=>{setNm(p.title);setAct({k:'rename',p});setMenu('')};
 const dup=async(p:IProj)=>{await duplicateProject(p.id);refresh();setMenu('')};
const doAct=async()=>{if(!act)return;if(nm.trim())await renameProject(act.p.id,nm.trim().slice(0,60));setAct(null);refresh()};
 return <div className="tv-start ims-home" onDragOver={e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();setDrag(true)}}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setDrag(false)}} onDrop={e=>{e.preventDefault();setDrag(false);task.current='';pick(e.dataTransfer.files[0])}}>
  <StudioTop name="Image Studio" lead="Choose what you want to do and pick a photo. The steps are shown beside it." over={drag&&'Drop the photo to edit it'} last={latest?{title:latest.title,on:()=>go(null,latest.id)}:null}/>
  {err&&<p className="tv-err" role="alert">{err}</p>}
  <input ref={fileRef} type="file" hidden accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" onChange={e=>{pick(e.target.files?.[0]);e.target.value=''}}/>
  <section className="st-sec" aria-label="What do you want to do?"><div className="ims-tasks big">
   <article className="ims-task"><button className="ims-tb open" aria-label="Choose a photo to edit" onClick={()=>choose()}><span className="ims-ic" aria-hidden>↑</span></button><div><b>Edit a photo</b><p>Open any picture and use every tool. You can also drop or paste one here.</p></div><button className="tv-b pri" onClick={()=>choose()}>Choose a photo</button></article>
   {TASKS.map(t=><article key={t.id} className="ims-task"><button className="ims-tb" aria-label={t.title+' with my photo'} onClick={()=>choose(t.id)}><img src={'./samples/'+t.file} alt="" loading="lazy" style={{objectPosition:t.pos}}/></button><div><b>{t.title}</b><p>{SAY[t.id]||t.outcome}</p></div><span className="tv-row"><button className="tv-b sm" onClick={()=>choose(t.id)}>Use my photo</button><button className="st-link" onClick={()=>go({kind:'sample',id:t.id,title:t.title})}>Try a sample</button></span></article>)}
   <article className="ims-task"><button ref={newBtn} className="ims-tb open" aria-label="New empty canvas" onClick={()=>setDlg(true)}><span className="ims-ic" aria-hidden>+</span></button><div><b>Empty canvas</b><p>Put several pictures, shapes and text together.</p></div><button className="tv-b" onClick={()=>setDlg(true)}>Choose a size</button></article></div></section>
  {!!list?.length&&<section aria-labelledby="ims-p"><h2 id="ims-p" className="ims-h2">Your projects</h2><p className="ims-sub">Stored in this browser on this device. Nothing is uploaded or synced.</p>
   <div className="ims-projs">{list.map(p=><div key={p.id} className="ims-proj"><button className="ims-pt" onClick={()=>go(null,p.id)} aria-label={'Open '+p.title}>{p.thumb?<img src={p.thumb} alt=""/>:<i aria-hidden>{p.id==='legacy'?'Saved earlier':'No preview'}</i>}</button><div className="ims-pm"><b>{p.title}</b><small>{when(p.updated)}{p.w?` · ${p.w}×${p.h}`:''}</small></div>
    <div className="tv-pop"><button className="tv-ic" aria-label={'More for '+p.title} aria-haspopup="menu" aria-expanded={menu===p.id} onClick={()=>setMenu(menu===p.id?'':p.id)}>⋯</button>{menu===p.id&&<div className="tv-menu right" role="menu"><button role="menuitem" onClick={()=>go(null,p.id)}>Open</button><button role="menuitem" onClick={()=>rename(p)}>Rename</button><button role="menuitem" onClick={()=>dup(p)}>Duplicate</button><button role="menuitem" className="dng" onClick={()=>{setMenu('');void softDelete('Image',p.id,p.title).then(refresh)}}>Move to Trash</button></div>}</div></div>)}</div></section>}
  <Fold t="Learn the tools" s="Six short explanations"><div className="ims-learn">{LEARN.map(([t,d])=><details key={t}><summary>{t}</summary><p>{d}</p></details>)}</div></Fold>
  <Fold t="What gets saved" s="And who took the sample photos"><p className="ims-fine">The original picture, every setting, layer, mask and stroke are saved in this browser, so a project reopens fully editable. Downloads are flat copies and never replace the project. Sample photos: {[...new Set(TASKS.map(t=>t.credit))].join(', ')}, Unsplash Licence.</p></Fold>
  {act&&<div className="ims-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)setAct(null)}} onKeyDown={e=>{if(e.key==='Escape')setAct(null)}}><div className="ims-dlg" role="dialog" aria-modal="true" aria-label="Rename project">
   <h2>Rename project</h2>
   <input autoFocus value={nm} maxLength={60} aria-label="Project name" onChange={e=>setNm(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')doAct()}}/>
   <div className="tv-row" style={{justifyContent:'flex-end',gap:8}}><button className="tv-b" onClick={()=>setAct(null)}>Cancel</button><button className="tv-b pri" onClick={doAct}>Save name</button></div></div></div>}
  {dlg&&<NewCanvas onClose={()=>{setDlg(false);newBtn.current?.focus()}} onMake={i=>go(i)}/>}
 </div>}
function NewCanvas({onClose,onMake}:{onClose:()=>void;onMake:(i:Intent)=>void}){
 const[name,setName]=useState('Untitled Image');const[pi,setPi]=useState(0);const[w,setW]=useState(PRESETS[0][1]);const[h,setH]=useState(PRESETS[0][2]);const[bg,setBg]=useState('transparent');const ref=useRef<HTMLInputElement>(null);
 useEffect(()=>{ref.current?.focus();ref.current?.select();const k=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[]);
 const ok=w>=16&&h>=16&&w<=8000&&h<=8000;
 return <div className="ims-scrim" onClick={e=>{if(e.target===e.currentTarget)onClose()}}><div className="ims-dlg" role="dialog" aria-modal="true" aria-labelledby="ims-nc"><h2 id="ims-nc">New canvas</h2>
  <label className="tv-f"><span>Name</span><input ref={ref} value={name} onChange={e=>setName(e.target.value)} maxLength={60}/></label>
  <label className="tv-f"><span>Preset</span><select value={pi} onChange={e=>{const i=+e.target.value;setPi(i);if(i<PRESETS.length){setW(PRESETS[i][1]);setH(PRESETS[i][2])}}}>{PRESETS.map((p,i)=><option key={p[0]} value={i}>{p[0]} · {p[1]}×{p[2]}</option>)}<option value={PRESETS.length}>Custom</option></select></label>
  <div className="tv-g2"><label className="tv-f"><span>Width (px)</span><input type="number" min={16} max={8000} value={w} onChange={e=>{setW(+e.target.value);setPi(PRESETS.length)}}/></label><label className="tv-f"><span>Height (px)</span><input type="number" min={16} max={8000} value={h} onChange={e=>{setH(+e.target.value);setPi(PRESETS.length)}}/></label></div>
  <div className="tv-f"><span>Background</span><div className="tv-row">{BGS.map(([v,l])=><button key={v} className="tv-chip" aria-pressed={bg===v} onClick={()=>setBg(v)}>{l}</button>)}</div></div>
  <p className="tv-hint">Preset sizes are common starting points, not current platform requirements. Edit them freely.</p>
  {!ok&&<p className="tv-warn" role="alert">Width and height must be between 16 and 8000 px.</p>}
  <div className="tv-row" style={{justifyContent:'flex-end'}}><button className="tv-b" onClick={onClose}>Cancel</button><button className="tv-b pri" disabled={!ok} onClick={()=>onMake({kind:'blank',w,h,bg,title:name.trim()||'Untitled Image'})}>Create canvas</button></div></div></div>}
