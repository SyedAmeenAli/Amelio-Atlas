import {useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {FACETS,Meta,a11yNote,metaFor,perfNote} from '../lib/effectMeta';
import {EFFECTS_ALL as D,EASE,FX_STYLE,D as Demo,P} from './Effects';
import {FxPreset,loadPresets,newPid,removeSaved,savePresets} from '../lib/savedLib';
import {toast} from '../lib/feedback';
import Icon from '../components/Icons';
import StudioTop from '../components/StudioTop';
import {ReelD} from './effectsReels';import {REELS,reelUrl} from '../lib/reels';import {toHtml,toPrompt,toReact} from '../lib/snippet';import {rank} from '../lib/match';
// Effects Lab. The catalogue is EFFECTS_ALL (pages/Effects.tsx): every count on this page is computed from it.
const META=new Map(D.map(d=>[d.id,metaFor(d)]));
const VAL=(m:Meta,f:string):string[]=>f==='level'?[m.level]:f==='perf'?[m.perf]:(m as any)[f];
const FACET_SHOWN=FACETS.filter(f=>f[0]!=='impl') as [string,string][];
const FLABEL:Record<string,string>={device:'Device',trigger:'Trigger',material:'Look',location:'Use',level:'Difficulty',perf:'Performance cost',motion:'Motion'};
/** Effects are added in helpings, so the page opens fast and stays short. */
const STEP=24;
const GROUPS=Array.from(new Set(D.map(d=>d.group)));
type Vals={dur:number;ease:string;k:number;rm:boolean};
const reelOf=(d:Demo)=>REELS.find(r=>r.id===(d as ReelD).reel);const snipOf=(d:Demo)=>(d as ReelD).snip;
const inReel=(d:Demo,x:string)=>!x||(x==='all'?!!reelOf(d):(d as ReelD).reel===x);
const copyText=(t:string,what:string)=>{const no=()=>toast({msg:'Copy was blocked by the browser. Select the code and copy it by hand.',kind:'error'});if(!navigator.clipboard)return no();void navigator.clipboard.writeText(t).then(()=>toast(what),no)};
const promptFor=(d:Demo,v:Vals)=>{const m=META.get(d.id)!;return toPrompt(d,v,{easeName:easeName(v.ease),snip:snipOf(d),look:m.material.join(', '),where:m.location.join(', ')})};
const creditFor=(d:Demo)=>{const r=reelOf(d);return r?`Original code. Idea seen in a reel by @${r.by}: ${reelUrl(r.id)}`:''};
const saveFile=(name:string,text:string,type:string)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Downloaded '+name)};
const DEF={dur:400,ease:EASE[0][1],k:50};
const sysRm=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeName=(v:string)=>EASE.find(e=>e[1]===v)?.[0]||'Custom';
// ---- which of the shared settings does a demo really read? Measured by running it off-screen once and recording which values it touches.
const probeCache=new Map<string,Promise<Set<string>>>();
const NO_CLICK=/mic|audio|voice|sound|clipboard|download|spectral/i;
function probe(d:Demo):Promise<Set<string>>{
 const hit=probeCache.get(d.id);if(hit)return hit;
 const pr=(async()=>{const used=new Set<string>();const base:P={dur:400,ease:EASE[0][1],k:50,rm:false};
  const p=new Proxy(base,{get:(t,k:any)=>{if(typeof k==='string')used.add(k);return (t as any)[k]}});
  const host=document.createElement('div');host.setAttribute('aria-hidden','true');host.style.cssText='position:fixed;left:-9999px;top:0;width:480px;height:360px;overflow:hidden;visibility:hidden;pointer-events:none';document.body.appendChild(host);
  const root=createRoot(host);const wait=(n:number)=>new Promise(r=>setTimeout(r,n));
  try{await wait(0);flushSync(()=>root.render(<>{d.r(p)}</>));await wait(40);
   const els=[...host.querySelectorAll('*')];const ev=['pointerenter','pointerover','pointermove','pointerdown','pointerup','pointerleave','focus'];
   els.forEach(el=>ev.forEach(t=>{try{el.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:24,clientY:24}))}catch{}}));
   if(!NO_CLICK.test(d.id+' '+d.name))els.forEach(el=>{try{el.dispatchEvent(new MouseEvent('click',{bubbles:true}))}catch{}});
   await wait(90)}catch{}finally{try{root.unmount()}catch{}host.remove()}
  return used})();
 probeCache.set(d.id,pr);return pr}
function useProbe(d:Demo|null){const[u,set]=useState<Set<string>|null>(null);useEffect(()=>{set(null);if(!d)return;let on=true;probe(d).then(x=>on&&set(x));return()=>{on=false}},[d]);return u}
// ---- a preview that only runs while it is on screen; heavier demos wait for a click
// Snippets stop completely when they leave the screen, so nearly all of them may start by themselves. These few redraw a whole picture every frame.
const HEAVY=new Set(['r-island','r6-su-fabric','r6-ft-train','r6-ft-horse','r6-su-press']);
function Stage({d,p,tall,gate}:{d:Demo;p:P;tall?:boolean;gate?:boolean}){
 const ref=useRef<HTMLDivElement>(null);const[vis,setVis]=useState(false);const[go,setGo]=useState(false);
 useEffect(()=>{const el=ref.current;if(!el)return;if(typeof IntersectionObserver==='undefined'){setVis(true);return}const io=new IntersectionObserver(es=>setVis(es.some(e=>e.isIntersecting)),{rootMargin:'120px'});io.observe(el);return()=>io.disconnect()},[]);
 const heavy=!!gate&&META.get(d.id)?.perf==='Medium'&&(!(d as ReelD).snip||HEAVY.has(d.id));
 return <div ref={ref} className="st fx-stage" style={{['--stage' as any]:d.group==='Transitions'?'#fbf8f2':undefined,minHeight:d.tall||tall?240:undefined}}>
  {vis&&(!heavy||go)?d.r(p):heavy&&vis?<button className="n9-btn sm" onClick={()=>setGo(true)}><Icon n="play" s={14}/>Play preview</button>:<span className="fx-idle" aria-hidden/>}
  {heavy&&go&&<button className="fx-stop n9-icon" aria-label="Stop preview" onClick={()=>setGo(false)}><Icon n="close" s={14}/></button>}</div>}
// ---- one set of parameter controls + the live preview (used by the detail drawer and by each side of Compare)
function Tuner({d,init,onSave,onVals}:{d:Demo;init:Vals;onSave?:(p:Vals)=>void;onVals?:(p:Vals)=>void}){
 const[dur,setDur]=useState(init.dur);const[ease,setEase]=useState(init.ease);const[k,setK]=useState(init.k);const[rm,setRm]=useState(init.rm);const used=useProbe(d);
 useEffect(()=>{setDur(init.dur);setEase(init.ease);setK(init.k);setRm(init.rm)},[d.id]);
 useEffect(()=>onVals?.({dur,ease,k,rm}),[dur,ease,k,rm]);// eslint-disable-line
  const p:P={dur,ease,k,rm};const has=(x:string)=>!used||used.has(x);const id=d.id;
 const ctl=(key:string,label:string,node:React.ReactNode,why:string)=><div className={'fx-ctl'+(has(key)?'':' off')}><div className="n9-mono">{label}</div>{node}<span className="n9-note">{has(key)?why:'This demo does not use this setting.'}</span></div>;
 return <div>
  <Stage d={d} p={p} tall/>
  <div className="fx-tune">
   {ctl('dur','Duration '+dur+' ms',<input type="range" aria-label={'Duration for '+d.name} min={100} max={2000} step={50} value={dur} disabled={!has('dur')} onChange={e=>setDur(+e.target.value)}/>,'How long one move takes.')}
   {ctl('ease','Easing',<select className="n9-in" aria-label={'Easing for '+d.name} value={ease} disabled={!has('ease')} onChange={e=>setEase(e.target.value)}>{EASE.map(([n,v])=><option key={n} value={v}>{n}</option>)}</select>,'How speed changes during the move.')}
   {ctl('k','Intensity '+k,<input type="range" aria-label={'Intensity for '+d.name} min={0} max={100} value={k} disabled={!has('k')} onChange={e=>setK(+e.target.value)}/>,'How strong the effect is.')}
   {ctl('rm','Reduced motion',<label className="fx-sw"><input type="checkbox" role="switch" checked={rm} disabled={!has('rm')} onChange={e=>setRm(e.target.checked)}/><span>{rm?'On':'Off'}</span></label>,'Shows how it behaves when a person asks for less motion.')}
  </div>
  <div className="n9-bar" style={{marginTop:6}}><button className="n9-btn sm" onClick={()=>{setDur(DEF.dur);setEase(DEF.ease);setK(DEF.k);setRm(false)}}><Icon n="reset" s={14}/>Reset</button>
   {onSave&&<button className="n9-btn sm pri" onClick={()=>onSave(p)}><Icon n="bookmark" s={14}/>Save preset</button>}
   <span className="n9-note" id={'u-'+id}>{used?`Detected by running this demo: it reads ${[['dur','duration'],['ease','easing'],['k','intensity'],['rm','reduced motion']].filter(x=>used.has(x[0])).map(x=>x[1]).join(', ')||'none of the shared settings'}.`:'Checking which settings this demo uses…'}</span></div>
 </div>}
export default function EffectsLab(){
 const url=()=>new URLSearchParams(location.hash.split('?')[1]||'');const[firstPreset]=useState(()=>url().get('preset'));
 const[dur,setDur]=useState(DEF.dur);const[ease,setEase]=useState(DEF.ease);const[k,setK]=useState(DEF.k);const[rm,setRm]=useState(sysRm());
 const[q,setQ]=useState(()=>url().get('q')||'');const[g,setG]=useState(()=>url().get('cat')||'');const[reel,setReel]=useState(()=>url().get('reel')||'');const vals=useRef<Vals>({...DEF,rm:false});const[sel,setSel]=useState<Record<string,string[]>>({});const[fo,setFo]=useState(false);const[so,setSo]=useState(false);const[n,setN]=useState(STEP);const end=useRef<HTMLDivElement>(null);
 const[open,setOpen]=useState<Demo|null>(null);const[openInit,setOpenInit]=useState<{dur:number;ease:string;k:number;rm:boolean}|null>(null);const[cmp,setCmp]=useState<string[]>([]);const[presets,setPresets]=useState<FxPreset[]>(loadPresets);
 const[name,setName]=useState('');const[tags,setTags]=useState('');const[busy,setBusy]=useState(true);const prevFocus=useRef<Element|null>(null);
 useEffect(()=>{const t=setTimeout(()=>setBusy(false),60);return()=>clearTimeout(t)},[]);
 useEffect(()=>{const f=()=>setPresets(loadPresets());window.addEventListener('atlas-store',f);return()=>window.removeEventListener('atlas-store',f)},[]);
 useEffect(()=>{const u=new URLSearchParams();if(q)u.set('q',q);if(g)u.set('cat',g);if(reel)u.set('reel',reel);history.replaceState(null,'','#/effects'+(u.toString()?'?'+u:''))},[q,g,reel]);
 const[firstFx]=useState(()=>url().get('fx'));useEffect(()=>{const d=firstFx&&D.find(x=>x.id===firstFx);if(d)openDemo(d)},[]);// eslint-disable-line
 useEffect(()=>{const pid=firstPreset;if(pid){const s=loadPresets().find(x=>x.pid===pid);const d=s&&D.find(x=>x.id===s.id);if(s&&d)openDemo(d,{dur:s.dur,ease:s.ease,k:s.k,rm:!!s.rm})}},[]);// eslint-disable-line
 const p:P={dur,ease,k,rm};
 // any order of words, words that mean the same and small typing mistakes all count
 const hits=useMemo(()=>q.trim()?new Map(rank(q,D,d=>[[d.name,3],[d.group,2],[d.desc,1.2],[Object.values(META.get(d.id)!).flat().join(' '),1]]).map((d,i)=>[d.id,i])):null,[q]);
 const match=(d:Demo,skip?:string)=>inReel(d,reel)&&(!g||d.group===g)&&(!hits||hits.has(d.id))&&Object.entries(sel).every(([f,vs])=>f===skip||!vs.length||vs.some(v=>VAL(META.get(d.id)!,f).includes(v)));
 const L=useMemo(()=>{const l=D.filter(d=>match(d));return hits?l.sort((a,b)=>hits.get(a.id)!-hits.get(b.id)!):l},[q,g,sel,reel]);// eslint-disable-line
 useEffect(()=>setN(STEP),[q,g,sel,reel]);
 useEffect(()=>{const el=end.current;if(!el||n>=L.length||n>=STEP*3||typeof IntersectionObserver==='undefined')return;const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting))setN(v=>v+STEP)},{rootMargin:'300px'});io.observe(el);return()=>io.disconnect()},[n,L.length,busy]);
 const opts=(f:string)=>{const c=new Map<string,number>();D.filter(d=>match(d,f)).forEach(d=>VAL(META.get(d.id)!,f).forEach(v=>c.set(v,(c.get(v)||0)+1)));D.forEach(d=>VAL(META.get(d.id)!,f).forEach(v=>{if(!c.has(v))c.set(v,0)}));return[...c.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))};
 const tog=(f:string,v:string)=>setSel(s=>{const c=s[f]||[];return{...s,[f]:c.includes(v)?c.filter(x=>x!==v):[...c,v]}});
 const active=Object.entries(sel).flatMap(([f,vs])=>vs.map(v=>[f,v] as const));
 const clearAll=()=>{setSel({});setQ('');setG('');setReel('')};
 const catCount=(x:string)=>D.filter(d=>(!x||d.group===x)&&match(d,'__none__')&&true).length;
 const baseCount=(x:string)=>D.filter(d=>inReel(d,reel)&&(!x||d.group===x)&&(!hits||hits.has(d.id))&&Object.entries(sel).every(([f,vs])=>!vs.length||vs.some(v=>VAL(META.get(d.id)!,f).includes(v)))).length;
 void catCount;
 function openDemo(d:Demo,init?:{dur:number;ease:string;k:number;rm:boolean}){prevFocus.current=document.activeElement;setOpenInit(init||{dur,ease,k,rm});setOpen(d);setName(d.name);setTags('')}
 const closeDemo=()=>{setOpen(null);setTimeout(()=>(prevFocus.current as HTMLElement|null)?.focus?.(),0)};
 useEffect(()=>{if(!open)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();closeDemo()}};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[open]);// eslint-disable-line
 const addPreset=(d:Demo,v:{dur:number;ease:string;k:number;rm:boolean},nm?:string,tg?:string)=>{
  const cur=loadPresets();const same=cur.find(x=>x.id===d.id&&x.dur===v.dur&&x.ease===v.ease&&x.k===v.k&&!!x.rm===v.rm);
  if(same&&!nm){void removeSaved({uid:'',type:'effect',title:same.name,sub:'',tags:[],open:'',raw:same},'Preset removed · Moved to Trash');return}
  const n:FxPreset={pid:newPid(),id:d.id,name:(nm||d.name).trim()||d.name,dur:v.dur,ease:v.ease,k:v.k,rm:v.rm,at:new Date().toLocaleString(),ts:Date.now(),tags:(tg||'').split(',').map(x=>x.trim()).filter(Boolean)};
  savePresets([n,...cur]);toast({msg:`Saved preset “${n.name}”. Find it in Saved.`,action:{label:'View',run:()=>{location.hash='#/saved'}}})};
 const hasPreset=(d:Demo)=>presets.some(x=>x.id===d.id);
 const rel=(d:Demo)=>{const m=META.get(d.id)!;return D.filter(x=>x.id!==d.id).map(x=>{const y=META.get(x.id)!;const s=(x.group===d.group?2:0)+m.material.filter(v=>y.material.includes(v)&&v!=='Flat / graphic').length*2+m.trigger.filter(v=>y.trigger.includes(v)).length;return[x,s] as [Demo,number]}).filter(a=>a[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,4).map(a=>a[0])};
 const cmpD=cmp.map(id=>D.find(x=>x.id===id)!).filter(Boolean);
 const uniqueNames=new Set(D.map(d=>d.name)).size;
 return <div className="wrap n9 fx"><style>{FX_STYLE}</style>
  <StudioTop name="Effects & Motion Lab" lead={`${D.length} working effects. Try one, then copy its prompt into Claude, Codex or Cursor, or take the code.`}/>
  <div className="n9-bar fx-find"><div className="n9-search"><Icon n="search" s={16}/><input className="n9-in" type="search" aria-label="Search effects" placeholder="What should move? button, page change, text, loading…" value={q} onChange={e=>setQ(e.target.value)}/>{q&&<button className="n9-icon" aria-label="Clear search" onClick={()=>setQ('')}><Icon n="close" s={14}/></button>}</div>
   <div className="n9-chips" role="group" aria-label="Category">{['',...GROUPS].filter(x=>!x||x===g||baseCount(x)>0).map(x=><button key={x||'all'} className="n9-chip" aria-pressed={g===x} onClick={()=>setG(x)}>{x||'All'}<small>{baseCount(x)}</small></button>)}</div></div>
  <div className="n9-bar"><button className="n9-chip" aria-expanded={fo} aria-controls="fx-filters" onClick={()=>setFo(!fo)}><Icon n="filter" s={14}/>Filters{active.length?` (${active.length})`:''}</button>
   <button className="n9-chip" aria-expanded={so} aria-controls="fx-set" onClick={()=>setSo(!so)}><Icon n="sliders" s={14}/>Speed and strength</button>
   <button className="n9-chip" aria-pressed={!!reel} onClick={()=>setReel(reel?'':'all')}>From your reels<small>{D.filter(d=>reelOf(d)).length}</small></button>
   {reel&&<select className="n9-in" style={{width:'auto',maxWidth:260}} aria-label="Which reel" value={reel} onChange={e=>setReel(e.target.value)}><option value="all">All your reels</option>{REELS.filter(r=>D.some(d=>(d as ReelD).reel===r.id)).map(r=><option key={r.id} value={r.id}>{r.title} (@{r.by})</option>)}</select>}
   {active.map(([f,v])=><button key={f+v} className="n9-chip on" onClick={()=>tog(f,v)} aria-label={`Remove filter ${FLABEL[f]}: ${v}`}>{FLABEL[f]}: {v}<Icon n="close" s={12}/></button>)}
   {(active.length>0||q||g||reel)&&<button className="n9-btn sm" onClick={clearAll}>Clear all</button>}
   <span className="n9-mono fx-count" role="status" aria-live="polite">{L.length} of {D.length} effects</span></div>
  {so&&<div id="fx-set">
  <section className="fx-ctrl n9-card" aria-label="Shared motion settings for the previews below">
   <div className="fx-ctl"><label className="n9-mono" htmlFor="fx-dur">Duration {dur} ms</label><input id="fx-dur" type="range" min={100} max={2000} step={50} value={dur} onChange={e=>setDur(+e.target.value)}/><span className="n9-note">How long one move takes.</span></div>
   <div className="fx-ctl"><label className="n9-mono" htmlFor="fx-ease">Easing</label><select id="fx-ease" className="n9-in" value={ease} onChange={e=>setEase(e.target.value)}>{EASE.map(([n,v])=><option key={n} value={v}>{n}</option>)}</select><span className="n9-note">How speed changes during the move.</span></div>
   <div className="fx-ctl"><label className="n9-mono" htmlFor="fx-k">Intensity {k}</label><input id="fx-k" type="range" min={0} max={100} value={k} onChange={e=>setK(+e.target.value)}/><span className="n9-note">How strong the effect is.</span></div>
   <div className="fx-ctl"><span className="n9-mono">Reduced motion</span><label className="fx-sw"><input type="checkbox" role="switch" checked={rm} onChange={e=>setRm(e.target.checked)}/><span>{rm?'On':'Off'}</span></label><span className="n9-note">Previews how it behaves for people who avoid motion. Your system is set to {sysRm()?'reduce':'allow'} motion.</span></div>
   <button className="n9-btn sm fx-reset" onClick={()=>{setDur(DEF.dur);setEase(DEF.ease);setK(DEF.k);setRm(sysRm())}}><Icon n="reset" s={14}/>Reset settings</button>
   <p className="n9-note fx-scope">These settings drive every preview. Each demo only responds to the values it actually uses; open one to see which.</p></section></div>}
  {fo&&<div id="fx-filters" className="fx-filters"><p className="n9-note" style={{gridColumn:'1/-1',width:'100%',margin:0}}>For reduced motion: choose “Still until you act” to hide previews that move by themselves. The Reduced motion switch above also stops them.</p>{FACET_SHOWN.map(([f])=><fieldset key={f}><legend>{FLABEL[f]}{f==='perf'?' (editorial estimate)':''}</legend><div className="n9-chips">{opts(f).map(([v,c])=><button key={v} className="n9-chip" aria-pressed={(sel[f]||[]).includes(v)} disabled={c===0&&!(sel[f]||[]).includes(v)} onClick={()=>tog(f,v)}>{v}<small>{c}</small></button>)}</div></fieldset>)}</div>}
  {cmpD.length>0&&<section className="n9-card fx-cmp" aria-label="Compare two effects"><div className="n9-bar" style={{justifyContent:'space-between'}}><b>Compare</b><button className="n9-btn sm" onClick={()=>setCmp([])}>Exit comparison</button></div>
   <div className="fx-cmpgrid">{cmpD.map(d=><div key={d.id}><h3 className="fx-cname">{d.name}</h3><Tuner d={d} init={{dur,ease,k,rm}} onSave={v=>addPreset(d,v)}/></div>)}{cmpD.length<2&&<div className="n9-empty" style={{alignSelf:'start'}}><h3>Pick a second effect</h3><p>Press “Compare” on another card to put it beside {cmpD[0].name}.</p></div>}</div></section>}
  {busy?<div className="n9-grid fx-grid" aria-busy="true">{Array.from({length:6}).map((_,i)=><div key={i} className="n9-card"><div className="n9-skel" style={{height:170,borderRadius:'14px 14px 0 0'}}/><div style={{padding:14,display:'grid',gap:8}}><div className="n9-skel" style={{height:16,width:'60%'}}/><div className="n9-skel" style={{height:12}}/></div></div>)}</div>
  :!L.length?<div className="n9-empty"><h3>No effects match these filters</h3><p>Try fewer filters or a broader search word such as “hover” or “card”.</p><button className="n9-btn pri" onClick={clearAll}>Clear all filters</button></div>
  :<div className="n9-grid fx-grid">{L.slice(0,n).map(d=>{return <article key={d.id} className="n9-card fx-card">
   <Stage d={d} p={p} gate/>
   <div className="fx-body"><div className="fx-row"><h3 className="fx-name">{d.name}</h3>
    <button className="n9-icon" aria-pressed={hasPreset(d)} aria-label={hasPreset(d)?`Remove saved preset for ${d.name}`:`Save ${d.name} with the current settings`} title={hasPreset(d)?'Saved. Press to remove':'Save preset'} onClick={()=>addPreset(d,{dur,ease,k,rm})}><Icon n="bookmark" s={18}/></button></div>
    <p className="fx-desc">{d.desc}</p>
    <div className="fx-act"><button className="n9-btn sm pri" aria-label={'Copy a prompt for '+d.name} onClick={()=>copyText(promptFor(d,{dur,ease,k,rm}),'Prompt copied. Paste it into Claude, Codex or Cursor.')}><Icon n="copy" s={14}/>Copy prompt</button><button className="n9-btn sm" aria-label={'Open '+d.name} onClick={()=>openDemo(d)}>Code and settings</button>{cmp.length>0&&<button className="n9-btn sm" aria-pressed={cmp.includes(d.id)} onClick={()=>setCmp(c=>c.includes(d.id)?c.filter(x=>x!==d.id):[...c.slice(-1),d.id])}>{cmp.includes(d.id)?'In compare':'Compare'}</button>}</div></div></article>})}</div>}
  {!busy&&n<L.length&&<div className="fx-more" ref={end}><button className="n9-btn" onClick={()=>setN(v=>v+STEP)}>Show more</button><span className="n9-note">{Math.min(n,L.length)} of {L.length}</span></div>}
  <h2 className="n9-sec" id="fx-presets">Your presets</h2>
  {!presets.length?<p className="n9-note">No presets yet. Press the bookmark on any effect to keep its settings. Presets also appear in <a href="#/saved">Saved</a>.</p>
  :<ul className="fx-plist">{presets.map(s=>{const d=D.find(x=>x.id===s.id);return <li key={s.pid} className="n9-card"><div><b>{s.name}</b><div className="n9-note">{d?d.name:'Effect no longer in the catalogue'} · {s.dur} ms · {easeName(s.ease)} · intensity {s.k}{s.rm?' · reduced motion':''}</div></div>
   <div className="n9-bar" style={{margin:0}}><button className="n9-btn sm" disabled={!d} onClick={()=>d&&openDemo(d,{dur:s.dur,ease:s.ease,k:s.k,rm:!!s.rm})}>Open</button><button className="n9-btn sm" onClick={()=>void removeSaved({uid:'',type:'effect',title:s.name,sub:'',tags:[],open:'',raw:s})}><Icon n="trash" s={14}/>Remove</button></div></li>})}</ul>}
  <p className="n9-note" style={{marginTop:22}}>Tags (device, trigger, look, use, difficulty, cost) are AMELIO’s own editorial labels describing how each technique is normally used. They are not device test results. The 3D demos are drawn with Canvas 2D, except the floating island, which uses WebGL through three.js. Every demo is original AMELIO code; no third-party code is copied into it.</p>
  {open&&openInit&&<><div className="n9-scrim" onClick={closeDemo}/><aside className="n9-drawer wide" role="dialog" aria-modal="true" aria-label={'Effect details: '+open.name}>
   <div className="n9-dhead"><div><p className="n9-eye">{open.group} · {META.get(open.id)!.trigger.join(', ')}</p><h2>{open.name}</h2></div><button className="n9-icon" autoFocus aria-label="Close details" onClick={closeDemo}><Icon n="close" s={18}/></button></div>
   <p className="n9-lead" style={{marginTop:0}}>{open.desc}</p>
   <Tuner d={open} init={openInit} onSave={v=>addPreset(open,v,name,tags)} onVals={v=>{vals.current=v}}/>
   <div className="fx-save"><label className="n9-field">Preset name<input className="n9-in" value={name} onChange={e=>setName(e.target.value)} maxLength={60}/></label><label className="n9-field">Tags (comma separated)<input className="n9-in" value={tags} onChange={e=>setTags(e.target.value)} maxLength={80} placeholder="hero, cta"/></label></div>
   <div className="n9-bar"><button className="n9-btn sm pri" onClick={()=>copyText(promptFor(open,vals.current),'Prompt copied. Paste it into Claude, Codex or Cursor.')}><Icon n="copy" s={14}/>Copy prompt</button>
    <button className="n9-btn sm" onClick={()=>copyText(open.code,'Code copied')}><Icon n="copy" s={14}/>Copy code</button>
    {snipOf(open)&&<><button className="n9-btn sm" onClick={()=>saveFile(open.id.replace(/^r-/,'')+'.html',toHtml(open.name,snipOf(open)!,vals.current,creditFor(open)),'text/html')}><Icon n="download" s={14}/>Download HTML</button>
    <button className="n9-btn sm" onClick={()=>copyText(toReact(open.name,snipOf(open)!,vals.current),'React component copied')}><Icon n="copy" s={14}/>Copy React</button></>}
    <button className="n9-btn sm" onClick={()=>{setCmp(c=>[...c.filter(x=>x!==open.id).slice(-1),open.id]);closeDemo()}}><Icon n="compare" s={14}/>Compare</button>
    <a className="n9-btn sm" href={'#/search?q='+encodeURIComponent(open.name)}>Find in the book</a></div>
   {reelOf(open)&&<div className="fx-src"><span>Idea from a reel by <b>@{reelOf(open)!.by}</b>. Rebuilt with original code.</span><span className="rl-bot"><a className="n9-btn sm" href={reelUrl(reelOf(open)!.id)} target="_blank" rel="noreferrer">Watch reel<Icon n="ext" s={13}/></a><a className="n9-btn sm" href="#/reels">Reel Library</a></span></div>}
   <h3 className="fx-h">How it works</h3><pre className="fx-code">{open.code}</pre>
   <h3 className="fx-h">Use it for</h3><p className="n9-note" style={{color:'var(--text-secondary)'}}>{META.get(open.id)!.location.join(', ')}. Works best on {META.get(open.id)!.device.join(', ')}. Look: {META.get(open.id)!.material.join(', ')}. Difficulty: {META.get(open.id)!.level}.</p>
   <h3 className="fx-h">Accessibility</h3><ul className="fx-ul">{a11yNote(open,META.get(open.id)!).map((x,i)=><li key={i}>{x}</li>)}</ul>
   <h3 className="fx-h">Performance</h3><p className="n9-note" style={{color:'var(--text-secondary)'}}>{perfNote(META.get(open.id)!)} <i>(Editorial estimate, not measured.)</i></p>
   {rel(open).length>0&&<><h3 className="fx-h">Related effects</h3><div className="n9-chips">{rel(open).map(r=><button key={r.id} className="n9-chip" onClick={()=>openDemo(r)}>{r.name}</button>)}</div></>}
  </aside></>}
 </div>}
