import {useEffect,useMemo,useState} from 'react';
import {confirmDialog,toast} from '../lib/feedback';
import {keep} from '../lib/ls';
import {ANATOMY,REAL,DS_REVIEWED,FONTS,RATIOS,NEW,Sys,tokens,cssOf,jsonOf,fam,valid} from '../lib/dsystems';
import {ratio,grade} from '../lib/colour';
// Design Systems: learn what one is, study real public systems (links only), and build your own token set with live contrast checks.
const K='atlas.dsystems';
const rd=():Sys[]=>{try{const v=JSON.parse(localStorage.getItem(K)||'[]');return Array.isArray(v)?v:[]}catch{return[]}};
type Tab='learn'|'study'|'build'|'own';
const TABS:[Tab,string][]=[['learn','What it is'],['study','Study real systems'],['build','Build your own'],['own','AMELIO’s tokens']];
export default function DesignSystems(){
 const[tab,setTab]=useState<Tab>(()=>(['learn','study','build','own'] as string[]).includes(location.hash.split('?t=')[1]||'')?(location.hash.split('?t=')[1] as Tab):'learn');
 return <div className="wrap">
  <div className="eh"><div><div className="kicker">Learn · systems</div><h1 className="h-page">Design <em>Systems.</em></h1><p className="lead">A design system is a shared set of named values, parts and rules, so a product looks and behaves the same everywhere. Learn the parts, study public examples, then build a small one of your own.</p></div>
   <aside className="eh-side card"><b>What is real here</b><p className="note" style={{margin:'6px 0 0'}}>The builder works in your browser and exports CSS and JSON. Public systems are links only: AMELIO has not audited them.</p></aside></div>
  <div className="row chips" role="tablist" aria-label="Design systems sections" style={{margin:'20px 0'}}>{TABS.map(([id,l])=><button key={id} role="tab" aria-selected={tab===id} className={'chip'+(tab===id?' on':'')} onClick={()=>setTab(id)}>{l}</button>)}</div>
  {tab==='learn'&&<Learn go={setTab}/>}{tab==='study'&&<Study/>}{tab==='build'&&<Build/>}{tab==='own'&&<Own/>}
 </div>}
function Learn({go}:{go:(t:Tab)=>void}){return <>
 <div className="rgrid">{ANATOMY.map((p,i)=><div key={p.t} className="rcard" style={{cursor:'default'}}><span className="tag o">Part {i+1}</span><h3>{p.t}</h3><p>{p.d}</p><p className="note" style={{margin:'8px 0 0'}}><b>Ask:</b> {p.ask}</p></div>)}</div>
 <div className="card" style={{marginTop:18,maxWidth:760}}><b>Why bother?</b><p className="note" style={{margin:'6px 0 0'}}>Without a system, each screen invents its own greys and button sizes. With one, you change a token once and every component follows, and accessibility checks happen in one place.</p>
  <div className="row" style={{marginTop:12}}><button className="btn" onClick={()=>go('build')}>Build a system</button><button className="btn ghost" onClick={()=>go('study')}>Study real ones</button><a className="chip" href="#/rules/hierarchy">Lesson: hierarchy</a></div></div></>}
function Study(){return <>
 <p className="note" style={{maxWidth:720}}>Eight public systems, reviewed {DS_REVIEWED}. Open the official site to see tokens, components and changelogs. Two have an in-app case study with sourced and analysed claims kept apart.</p>
 <div className="rgrid" style={{marginTop:12}}>{REAL.map(r=><div key={r.id} className="rcard" style={{cursor:'default'}}><span className="tag o">{r.by}</span><h3>{r.name}</h3><p>{r.what}</p>
  <div className="row" style={{marginTop:8}}><a className="btn ghost" href={r.url} target="_blank" rel="noopener noreferrer">Official site ↗</a>{r.case&&<a className="chip" href={'#/cases/'+r.case}>Case study</a>}</div></div>)}</div>
 <div className="card" style={{marginTop:18,maxWidth:760}}><b>What to look for in any system</b><ul style={{margin:'8px 0 0',paddingLeft:20,display:'grid',gap:4}}>{ANATOMY.map(p=><li key={p.t}><b>{p.t}:</b> {p.ask}</li>)}</ul></div></>}
function Own(){
 const[v,setV]=useState<[string,string][]>([]);
 useEffect(()=>{const cs=getComputedStyle(document.documentElement);const names=['--bg','--fg','--mut','--bd','--card','--accent'];setV(names.map(n=>[n,cs.getPropertyValue(n).trim()]))},[]);
 return <><p className="note" style={{maxWidth:720}}>These are read live from the page you are looking at, so they follow the Light / Dark switch. AMELIO’s fonts are Archivo (headings), Geist (interface) and IBM Plex Mono (labels).</p>
  <div className="tokgrid" style={{marginTop:12}}>{v.map(([n,c])=><div key={n} className="tok"><span className="sw" style={{background:`var(${n})`}} aria-hidden/><b>{n}</b><code>{c||'(not a plain colour)'}</code></div>)}</div>
  <div className="card" style={{marginTop:16,maxWidth:760,display:'grid',gap:6}}><span style={{font:'800 34px var(--head)'}}>Archivo: headings</span><span style={{font:'500 16px var(--sans)'}}>Geist: interface text and buttons</span><span style={{font:'500 12px var(--mono)',letterSpacing:'.08em',textTransform:'uppercase'}}>IBM Plex Mono: labels</span></div></>}
function Num({l,v,set,min,max,step=1}:{l:string;v:number;set:(n:number)=>void;min:number;max:number;step?:number}){return <label className="dsf"><span>{l}</span><input type="number" value={v} min={min} max={max} step={step} onChange={e=>{const n=+e.target.value;if(!isNaN(n))set(Math.max(min,Math.min(max,n)))}}/></label>}
function Col({l,v,set}:{l:string;v:string;set:(c:string)=>void}){const[t,setT]=useState(v);useEffect(()=>setT(v),[v]);
 return <label className="dsf"><span>{l}</span><span className="row" style={{gap:6,flexWrap:'nowrap'}}><input type="color" value={valid(v)?v:'#000000'} onChange={e=>set(e.target.value)} aria-label={l+' picker'}/><input type="text" value={t} maxLength={7} aria-invalid={!valid(t)} onChange={e=>{setT(e.target.value);if(valid(e.target.value))set(e.target.value)}} style={{width:92}}/></span></label>}
function Build(){
 const[list,setList]=useState<Sys[]>(()=>{const r=rd();return r.length?r:[NEW()]});const[cur,setCur]=useState(()=>list[0].id);const[dark,setDark]=useState(false);const[msg,setMsg]=useState('');const[fmt,setFmt]=useState<'css'|'json'>('css');
 useEffect(()=>{if(!keep(K,list))toast({msg:'This browser’s small storage is full, so your design system was not saved. Free some space in My Projects, then change anything to save again.',kind:'error',ms:12000,action:{label:'Free up space',run:()=>{location.hash='#/projects'}}})},[list]);
 const s=list.find(x=>x.id===cur)||list[0];const up=(p:Partial<Sys>)=>setList(l=>l.map(x=>x.id===s.id?{...x,...p,updated:Date.now()}:x));
 const t=useMemo(()=>tokens(s,dark),[s,dark]);const c=Object.fromEntries(t.colors) as Record<string,string>;
 const pairs:[string,string,string,boolean][]=[['Text on background',c.text,c.bg,false],['Muted text on background',c['text-muted'],c.bg,false],['Text on surface',c.text,c.surface,false],['Button text on brand',c['on-brand'],c.brand,false],['Brand on background (icons, borders)',c.brand,c.bg,true]];
 const out=fmt==='css'?cssOf(s):jsonOf(s);
 const add=()=>{const n={...NEW(),name:'System '+(list.length+1)};setList(l=>[...l,n]);setCur(n.id);setMsg('')};
 const dup=()=>{const n={...s,id:NEW().id,name:s.name+' copy',updated:Date.now()};setList(l=>[...l,n]);setCur(n.id)};
 const del=()=>{void confirmDialog({title:`Delete “${s.name}”?`,body:'This design system is removed from this browser. It cannot be undone.',confirmLabel:'Delete',danger:true,onConfirm:()=>{const r=list.filter(x=>x.id!==s.id);const nl=r.length?r:[NEW()];setList(nl);setCur(nl[0].id)}})};
 const copy=async()=>{try{await navigator.clipboard.writeText(out);setMsg('Copied '+fmt.toUpperCase()+' to the clipboard.')}catch{setMsg('Copy was blocked by the browser. Select the text below and copy it yourself.')}};
 const dl=()=>{const b=new Blob([out],{type:fmt==='css'?'text/css':'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=s.name.replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'-tokens.'+fmt;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);setMsg('Downloaded '+a.download+'.')};
 const vars:any={'--b-bg':c.bg,'--b-surface':c.surface,'--b-subtle':c.subtle,'--b-bd':c.border,'--b-fg':c.text,'--b-mut':c['text-muted'],'--b-brand':c.brand,'--b-brandh':c['brand-hover'],'--b-tint':c['brand-tint'],'--b-on':c['on-brand'],'--b-r':s.radius+'px','--b-rl':s.radius*2+'px','--b-s':s.space+'px','--b-h':fam(s.head),'--b-b':fam(s.body)};
 return <div className="dsgrid">
  <div className="dsside">
   <div className="row" style={{gap:6}} role="group" aria-label="Your systems">{list.map(x=><button key={x.id} className={'chip'+(x.id===s.id?' on':'')} aria-pressed={x.id===s.id} onClick={()=>{setCur(x.id);setMsg('')}}>{x.name}</button>)}<button className="chip" onClick={add}>+ New</button></div>
   <label className="dsf"><span>Name</span><input type="text" value={s.name} maxLength={40} onChange={e=>up({name:e.target.value||'Untitled'})}/></label>
   <b className="ds-h">Colour</b><Col l="Brand" v={s.brand} set={x=>up({brand:x})}/><Col l="Background" v={s.bg} set={x=>up({bg:x})}/><Col l="Text" v={s.fg} set={x=>up({fg:x})}/>
   <b className="ds-h">Type</b>
   <label className="dsf"><span>Headings</span><select value={s.head} onChange={e=>up({head:e.target.value})}>{FONTS.map(f=><option key={f[0]}>{f[0]}</option>)}</select></label>
   <label className="dsf"><span>Body</span><select value={s.body} onChange={e=>up({body:e.target.value})}>{FONTS.map(f=><option key={f[0]}>{f[0]}</option>)}</select></label>
   <label className="dsf"><span>Scale</span><select value={s.ratio} onChange={e=>up({ratio:+e.target.value})}>{RATIOS.map(([r,l])=><option key={r} value={r}>{l}</option>)}</select></label>
   <Num l="Base size (px)" v={s.base} set={n=>up({base:n})} min={12} max={22}/>
   <b className="ds-h">Space and shape</b><Num l="Space unit (px)" v={s.space} set={n=>up({space:n})} min={2} max={16}/><Num l="Corner radius (px)" v={s.radius} set={n=>up({radius:n})} min={0} max={24}/>
   <div className="row"><button className="chip" onClick={dup}>Duplicate</button><button className="chip" onClick={del}>Delete</button></div>
   <p className="note" style={{margin:0}}>Saved in this browser as you type.</p>
  </div>
  <div className="dsmain">
   <div className="row" style={{justifyContent:'space-between'}}><span className="seg" role="group" aria-label="Preview mode">{[false,true].map(d=><button key={String(d)} aria-pressed={dark===d} onClick={()=>setDark(d)}>{d?'Dark':'Light'}</button>)}</span><span className="note" style={{margin:0}}>Dark is derived by swapping background and text and lightening the brand.</span></div>
   <div className="dsprev" style={vars} data-testid="ds-preview">
    <h2 style={{fontFamily:'var(--b-h)',fontSize:t.type[6][1],margin:0,fontWeight:400}}>{s.name}</h2>
    <p style={{fontSize:t.type[2][1],margin:'0 0 calc(var(--b-s)*2)',color:'var(--b-mut)'}}>Body text uses {s.body} at {s.base}px with a {s.ratio} scale.</p>
    <div className="row" style={{gap:'var(--b-s)'}}><button className="pb pri">Primary</button><button className="pb sec">Secondary</button><button className="pb" disabled>Disabled</button></div>
    <div className="pcard"><b style={{fontFamily:'var(--b-h)',fontSize:t.type[4][1],fontWeight:400}}>Card title</b><p style={{margin:'4px 0 10px',fontSize:t.type[1][1],color:'var(--b-mut)'}}>A surface, a border and the radius token.</p>
     <label style={{display:'grid',gap:4,fontSize:t.type[1][1]}}>Email<input className="pin2" placeholder="you@example.com"/></label></div>
    <div className="palert">Heads up: a tinted notice using brand-tint.</div>
    <div style={{display:'grid',gap:2,marginTop:'calc(var(--b-s)*2)'}}>{t.type.slice(0).reverse().map(([k,v])=><span key={k} style={{fontSize:v,lineHeight:1.15,fontFamily:'var(--b-h)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{k} · {v}px</span>)}</div>
   </div>
   <div className="tokgrid" style={{marginTop:14}}>{t.colors.map(([k,v])=><div key={k} className="tok"><span className="sw" style={{background:v}} aria-hidden/><b>{k}</b><code>{v}</code></div>)}</div>
   <div className="tablewrap"><table className="tbl"><caption className="sr-only">Contrast checks for the {dark?'dark':'light'} theme</caption><thead><tr><th>Pair</th><th>Ratio</th><th>WCAG</th></tr></thead><tbody>{pairs.map(([l,a,b,big])=>{const r=ratio(a,b);const g=grade(r,big);return <tr key={l}><td>{l}</td><td>{r.toFixed(2)}:1</td><td><span className={'tag'+(g==='Fail'||g==='AA large only'?'':' o')} style={g==='Fail'?{['--tc' as any]:'#B5391A'}:g==='AA large only'?{['--tc' as any]:'#8a5a00'}:undefined}>{big&&g==='AA large'?'AA (graphics)':g}</span></td></tr>})}</tbody></table></div>
   <p className="note">Ratios use the WCAG formula. “AA large only” means it passes for 18px+ text but not body text. The last row is judged as a graphic or large element (3:1).</p>
   <div className="row" style={{margin:'8px 0'}}><span className="seg" role="group" aria-label="Export format">{(['css','json'] as const).map(f=><button key={f} aria-pressed={fmt===f} onClick={()=>setFmt(f)}>{f.toUpperCase()}</button>)}</span><button className="btn" onClick={copy}>Copy</button><button className="btn ghost" onClick={dl}>Download</button></div>
   <p className="note" role="status" aria-live="polite" style={{minHeight:20}}>{msg}</p>
   <pre className="code" tabIndex={0} aria-label="Exported tokens">{out}</pre>
  </div></div>}
