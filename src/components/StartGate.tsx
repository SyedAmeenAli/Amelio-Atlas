import {keep} from '../lib/ls';
import {ReactNode,useEffect,useRef,useState} from 'react';import {idbGet} from '../lib/io';import {setIntent,peekIntent,getOrigin,setOrigin} from '../lib/startIntent';
import {confirmDialog} from '../lib/feedback';
export type Sample={id:string;title:string;note:string;tag?:string};
export type StartCfg={id:string;advanced:string;kicker:string;title:string;blurb:string;blank:{label:string;note:string};samples:Sample[];samplesTitle?:string;steps:string[];/** the tool saves by itself, also when you leave, so leaving needs no warning */autosave?:boolean;recentKey?:string;upload?:boolean;recentNote?:string};
// Flat brand tiles (the same five colours as the Home panels). No gradients.
const TILE=['#FB8B98','#FCCD40','#FC6416','#F3EADF','#EAE1D6'];
const MK='atlas.mode.';
function ModeBar({cfg,mode,setMode}:{cfg:StartCfg;mode:'simple'|'advanced';setMode:(m:'simple'|'advanced')=>void}){
 return <div className="row" style={{gap:10,alignItems:'center'}}><span className="seg" role="group" aria-label="Detail level">{(['simple','advanced'] as const).map(m=><button key={m} aria-pressed={mode===m} onClick={()=>{setMode(m);keep(MK+cfg.id,m)}} title={m==='simple'?'Only the essentials':'Show every control'}>{m==='simple'?'Simple':'Advanced'}</button>)}</span>
  <span className="note" style={{margin:0}}>{mode==='simple'?`Simple hides: ${cfg.advanced}.`:'Advanced shows every control.'}</span></div>}
export default function StartGate({cfg,children}:{cfg:StartCfg;children:ReactNode}){
 const[mode,setMode]=useState<'simple'|'advanced'>(()=>localStorage.getItem(MK+cfg.id)==='advanced'?'advanced':'simple');
 const[go,setGo]=useState(()=>!!peekIntent());const[org]=useState(()=>peekIntent()?getOrigin():null);const[hasRecent,setHas]=useState(false);
 useEffect(()=>{if(cfg.recentKey)idbGet(cfg.recentKey).then(v=>setHas(!!v)).catch(()=>{})},[cfg.recentKey]);
const[dirty,setDirty]=useState(false);const box=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!go)return;setDirty(false);const box0=box.current;
  const mark=(e:Event)=>{const t=e.target as Element;if(t.closest?.('[data-gatebar]'))return;if(e.type==='keydown'&&['Tab','Shift','Control','Alt','Meta','Escape'].includes((e as KeyboardEvent).key))return;setDirty(true)};
  const saved=(e:Event)=>{const k=(e as CustomEvent).detail;if(k==='*'||k===cfg.recentKey)setDirty(false)};
  const evs=['input','change','pointerup','keydown'];evs.forEach(n=>box0?.addEventListener(n,mark,true));window.addEventListener('atlas:saved',saved);
  const bye=(e:BeforeUnloadEvent)=>{if(dirtyRef.current){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',bye);
  const nav=(e:MouseEvent)=>{const a=(e.target as Element).closest?.('a[href^="#/"]') as HTMLAnchorElement|null;if(!a||!dirtyRef.current)return;if(a.closest('[data-gatebar]'))return;e.preventDefault();e.stopPropagation();const to=a.getAttribute('href')||'';void confirmDialog({title:'Leave this tool?',body:'You have changes that are not saved or exported. They will be lost.',confirmLabel:'Leave anyway',cancelLabel:'Stay',danger:true,onConfirm:()=>{dirtyRef.current=false;location.hash=to}})};
  document.addEventListener('click',nav,true);
  return()=>{evs.forEach(n=>box0?.removeEventListener(n,mark,true));window.removeEventListener('atlas:saved',saved);window.removeEventListener('beforeunload',bye);document.removeEventListener('click',nav,true)}},[go,cfg.recentKey]);
 const dirtyRef=useRef(false);const risky=dirty&&!cfg.autosave;dirtyRef.current=risky;
 const start=(i:Parameters<typeof setIntent>[0])=>{setIntent(i);setGo(true);window.scrollTo?.(0,0)};
 if(go)return <><div data-gatebar className="row" style={{padding:'8px 28px 0',gap:12,alignItems:'center'}}><button className="chip" onClick={()=>{if(!risky)setGo(false);else void confirmDialog({title:'Go back to the start screen?',body:'Changes that are not saved or exported will be lost.',confirmLabel:'Go back',cancelLabel:'Stay',danger:true,onConfirm:()=>setGo(false)})}}>← Start screen</button>{org&&<button className="chip" onClick={()=>{const go=()=>{setIntent({kind:'recent'});setOrigin(null);location.hash=org.to};if(!risky)go();else void confirmDialog({title:'Go back to '+org.label+'?',body:'Changes here that are not saved or exported will be lost.',confirmLabel:'Go back',cancelLabel:'Stay',danger:true,onConfirm:go})}}>← Back to {org.label}</button>}<ModeBar cfg={cfg} mode={mode} setMode={setMode}/><span className={'savebar'+(dirty?' d':'')} role="status" title="Estimated from your edits; the tool itself does not report it."><i/>{dirty?(cfg.recentKey?'Edits not saved yet':'Edits not exported yet'):(cfg.recentKey?'No unsaved edits':'Nothing to save yet')}</span></div><div ref={box} className={mode==='simple'?'mode-simple':''}>{children}</div></>;
 return <div className="wrap">
  <div className="kicker">{cfg.kicker}</div><h1 className="h-page">{cfg.title}</h1><p className="lead">{cfg.blurb}</p>
  <div className="row" style={{gap:12,margin:'14px 0 6px',alignItems:'stretch'}}>
   <button className="btn" style={{fontSize:16,padding:'14px 22px'}} onClick={()=>start({kind:'blank'})}>{cfg.blank.label}</button>
   {cfg.upload&&<label className="btn" style={{fontSize:16,padding:'14px 22px',cursor:'pointer'}}>Upload an image<input type="file" hidden accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f)start({kind:'file',file:f})}}/></label>}
   {cfg.recentKey&&<button className="btn ghost" style={{fontSize:16,padding:'14px 22px'}} disabled={!hasRecent} onClick={()=>start({kind:'recent'})} title={hasRecent?'Open the project saved in this browser':'Nothing saved yet'}>{hasRecent?'Open saved project':'No saved project yet'}</button>}
  </div>
  <p className="note" style={{margin:'0 0 14px'}}>{cfg.blank.note}</p>
  <div style={{margin:'0 0 22px'}}><ModeBar cfg={cfg} mode={mode} setMode={setMode}/></div>
  <h2 style={{margin:'0 0 10px',fontSize:26}}>{cfg.samplesTitle||'Or start from an example'}</h2>
  <div className="thumbgrid">{cfg.samples.map((s,i)=><button key={s.id} className="thumb" style={{textAlign:'left',cursor:'pointer',font:'inherit',color:'inherit',padding:0}} onClick={()=>start({kind:'sample',id:s.id})}>
    {/\.(jpe?g|png|webp)$/i.test(s.id)?<img src={'./samples/'+s.id} alt="" loading="lazy" style={{height:84,width:'100%',objectFit:'cover',display:'block',background:'var(--surface-muted)'}}/>:<span aria-hidden style={{height:84,display:'flex',alignItems:'flex-end',justifyContent:'space-between',padding:'8px 12px',background:TILE[i%TILE.length],color:'#171513',font:'800 30px/1 var(--font-display)',letterSpacing:'-.03em'}}>{String(i+1).padStart(2,'0')}<span style={{font:'500 10px var(--font-mono)',letterSpacing:'.1em',textTransform:'uppercase'}}>{s.tag||'example'}</span></span>}
    <span style={{padding:'10px 12px',display:'grid',gap:3}}><b>{s.title}</b><span className="note" style={{margin:0}}>{s.note}</span>{s.tag&&<span className="tag o" style={{justifySelf:'start'}}>{s.tag}</span>}</span></button>)}</div>
  <div className="card" style={{marginTop:22}}><b>How this works</b><ol style={{margin:'8px 0 0',paddingLeft:20,display:'grid',gap:4}}>{cfg.steps.map((t,i)=><li key={i}>{t}</li>)}</ol></div>
 </div>}
