import {useEffect,useMemo,useState} from 'react';
import {CASES} from '../lib/cases';
import {STORY} from '../lib/cases2';
import {RLESSONS} from './rulesData';
import {LESSONS} from '../lib/lessons';
import Art from '../components/Art';
// Case Studies: documented projects told as a visual story. S = sourced, A = AMELIO analysis. Unknown details are omitted rather than shown as empty panels.
const PER=8;
const Tag=({t}:{t:'S'|'A'})=><span className="cs-tag" data-t={t}>{t==='S'?'Sourced':'Analysis'}</span>;
export default function Cases({id}:{id?:string}){const c=CASES.find(x=>x.id===id);return c?<Detail id={c.id}/>:<Hub/>}
function Hub(){
 const[q,setQ]=useState('');const[cat,setCat]=useState('All');const[sort,setSort]=useState('az');const[n,setN]=useState(PER);
 const cats=useMemo(()=>['All',...Array.from(new Set(CASES.flatMap(x=>x.cats)))],[]);
 const ql=q.trim().toLowerCase();
 let list=CASES.filter(x=>(cat==='All'||x.cats.includes(cat))&&(!ql||(x.title+' '+x.blurb+' '+x.by+' '+x.cats.join(' ')+' '+(STORY[x.id]?.minute||'')).toLowerCase().includes(ql)));
 list=[...list].sort((a,b)=>sort==='az'?a.title.localeCompare(b.title):sort==='old'?parseInt(a.year)-parseInt(b.year):parseInt(b.year)-parseInt(a.year));
 const feat=CASES.find(x=>x.id==='tube-map')!;
 return <div className="ed">
  <div className="ed-top"><div><p className="ed-eye">Learn / Real projects</p><h1 className="ed-h1">Case Studies<i>.</i></h1><p className="ed-lead">How real design decisions were made, told as a short visual story. Facts come from listed sources; our own reading is labelled as analysis.</p></div>
   <aside className="ed-note"><h2>Coverage</h2><p>{CASES.length} studies so far. Packaging, campaigns and rebranding have no entry yet; we would rather leave a gap than invent one.</p></aside></div>
  <a className="tr-feat" href={'#/cases/'+feat.id}><div className="cv"><TubeMini/></div><div><p className="ed-mono" style={{color:'var(--mut)'}}>Featured study · {feat.cats[0]} · {feat.year}</p><h2>{feat.title}</h2><p>{STORY[feat.id].one}</p><p className="ed-mono">By {feat.by}</p><span className="ed-go" style={{color:'var(--ed-or)'}}>Read the story →</span></div></a>
  <div className="ed-bar" style={{marginTop:24}}><div className="ed-links" role="group" aria-label="Categories">{cats.map(c=><button key={c} aria-pressed={cat===c} onClick={()=>{setCat(c);setN(PER)}}>{c}</button>)}</div>
   <label className="ed-search"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.6"/></svg><input type="search" aria-label="Search case studies" placeholder="Search case studies…" value={q} onChange={e=>{setQ(e.target.value);setN(PER)}}/></label>
   <select className="ed-sel" aria-label="Sort" value={sort} onChange={e=>setSort(e.target.value)}><option value="az">A–Z</option><option value="old">Oldest first</option><option value="new">Newest first</option></select></div>
  {!list.length&&<p className="ed-empty">No study matches. {CASES.length} studies exist; clear the search or pick another category.</p>}
  <div className="ed-grid" style={{['--cols' as any]:4}}>{list.slice(0,n).map(x=><article key={x.id} className="ed-card"><a className="cv" href={'#/cases/'+x.id} tabIndex={-1} aria-hidden="true"><Art seed={x.id} ratio="4/3"/></a><div className="bd"><span className="ed-mono" style={{color:'var(--mut)'}}>{x.cats[0]} · {x.year}</span><h3 className="sans"><a href={'#/cases/'+x.id}>{x.title}</a></h3><p>{STORY[x.id]?.one||x.blurb}</p><div className="ft"><span className="ed-go">Read →</span><span className="ed-mono" style={{color:'var(--mut)'}}>{x.sources.length} sources</span></div></div></article>)}</div>
  <div className="ed-pager"><span className="ed-mono">{Math.min(n,list.length)} of {list.length} shown · {CASES.length} studies · reviewed 2026-12-21</span>{n<list.length&&<button className="ed-btn" onClick={()=>setN(n+PER)}>Load more</button>}</div>
 </div>}
function TubeMini(){return <svg viewBox="0 0 400 240" style={{width:'100%',display:'block',background:'#F2E9DE'}} role="img" aria-label="Original AMELIO sketch: a tangled map becoming a tidy diagram"><path d="M20 190 C80 150 90 60 150 100 S190 200 230 120" stroke="#F04E18" strokeWidth="6" fill="none"/><path d="M30 60 C90 90 130 40 170 90 S200 40 240 70" stroke="#171513" strokeWidth="6" fill="none"/><path d="M250 60 H380 M250 120 H320 L350 150 H380 M250 180 H380" stroke="#171513" strokeWidth="6" fill="none"/><path d="M250 120 H320 L350 90 H380" stroke="#F04E18" strokeWidth="6" fill="none"/>{[[300,60],[320,120],[300,180]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="8" fill="#F8F0E7" stroke="#171513" strokeWidth="3"/>)}<path d="M238 120 H246" stroke="#171513" strokeWidth="3"/></svg>}
// Original, fictional recreation: NOT the London Underground map. Lines and stations are invented to show the technique.
function Compare(){const[mode,setMode]=useState<'geo'|'sch'|'both'>('both');const[call,setCall]=useState(true);
 const L=[['#F04E18','geo','M30 200 C70 170 60 110 110 100 S160 130 190 70 S230 40 260 60'],['#171513','geo','M20 70 C70 90 90 50 130 100 S180 170 230 150 S270 120 290 140'],['#2448C8','geo','M60 30 C70 70 120 80 140 110 S150 190 190 205']];
 const dots=[[110,100],[190,70],[130,100]];
 return <figure className="cs-cmp" aria-label="Geographic versus schematic comparison">
  <div className="cs-seg" role="group" aria-label="Show">{(['both','geo','sch'] as const).map(m=><button key={m} className="ed-chip" aria-pressed={mode===m} onClick={()=>setMode(m)}>{m==='both'?'Side by side':m==='geo'?'Geographic only':'Schematic only'}</button>)}<label className="cs-ck"><input type="checkbox" checked={call} onChange={e=>setCall(e.target.checked)}/> Show callouts</label></div>
  <div className="cs-pair" style={{gridTemplateColumns:mode==='both'?'1fr 1fr':'1fr'}}>
   {mode!=='sch'&&<div><svg viewBox="0 0 320 240" role="img" aria-label="Three lines drawn on uneven, curving geography with irregular station spacing"><rect width="320" height="240" fill="#F8F0E7"/><path d="M0 150 C60 130 100 160 160 150 S270 160 320 140" stroke="#BFB6AA" strokeWidth="14" fill="none" opacity=".5"/>{L.map(([c,,d])=><path key={d} d={d} stroke={c} strokeWidth="5" fill="none"/>)}{[[110,100],[190,70],[260,60],[130,100],[230,150],[140,110],[60,30],[190,205]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="4.5" fill="#F8F0E7" stroke="#171513" strokeWidth="2"/>)}
    {call&&<g fontFamily="IBM Plex Mono" fontSize="9" fill="#171513"><text x="150" y="230">Stations bunch in the centre</text><text x="8" y="18">Curves follow the ground</text></g>}</svg><figcaption className="ed-mono">Geographic · where things are</figcaption></div>}
   {mode!=='geo'&&<div><svg viewBox="0 0 320 240" role="img" aria-label="The same three lines redrawn as horizontal, vertical and 45 degree strokes with even station spacing"><rect width="320" height="240" fill="#F8F0E7"/>
    <path d="M30 60 H130 L190 120 H290" stroke="#F04E18" strokeWidth="6" fill="none"/><path d="M30 120 H130 L160 120" stroke="#171513" strokeWidth="6" fill="none"/><path d="M130 30 V210" stroke="#2448C8" strokeWidth="6" fill="none"/><path d="M130 120 H190 L230 160 H290" stroke="#171513" strokeWidth="6" fill="none"/>
    {[[50,60],[90,60],[130,60],[160,90],[190,120],[240,120],[290,120],[50,120],[90,120],[130,120],[130,160],[130,200],[130,30],[230,160],[290,160]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="4" fill="#F8F0E7" stroke="#171513" strokeWidth="2"/>)}<circle cx="130" cy="120" r="9" fill="#F8F0E7" stroke="#171513" strokeWidth="3"/><circle cx="130" cy="60" r="9" fill="#F8F0E7" stroke="#171513" strokeWidth="3"/>
    {call&&<g fontFamily="IBM Plex Mono" fontSize="9" fill="#171513"><text x="196" y="108">Interchange symbol (large dot)</text><text x="168" y="226">Even spacing</text><text x="8" y="18">Only 0°, 90°, 45°</text></g>}</svg><figcaption className="ed-mono">Schematic · how it connects</figcaption></div>}</div>
  <figcaption style={{fontSize:13,color:'var(--mut)',marginTop:10}}>An AMELIO original recreation to show the technique. It is a fictional network, not the London Underground map, and the callouts describe this recreation (analysis, not a sourced description of Beck’s map).</figcaption></figure>}
function Detail({id}:{id:string}){
 const c=CASES.find(x=>x.id===id)!;const s=STORY[id];const rel=CASES.filter(x=>x.id!==id).slice(0,3);
 const rules=c.rules.map(r=>RLESSONS.find(x=>x.id===r)?{to:'/rules/'+r,l:RLESSONS.find(x=>x.id===r)!.title}:LESSONS.find(x=>x.id===r)?{to:'/learn/'+r,l:LESSONS.find(x=>x.id===r)!.title}:null).filter(Boolean) as {to:string;l:string}[];
 useEffect(()=>{window.scrollTo(0,0)},[id]);
 if(!s)return <div className="ed"><a className="ed-chip" href="#/cases">← All case studies</a><h1 className="ed-h1">{c.title}<i>.</i></h1><p className="ed-lead">{c.blurb}</p></div>;
 return <article className="ed" style={{maxWidth:1180}}>
  <nav aria-label="Breadcrumb" className="ed-mono"><a href="#/learn" style={{color:'var(--mut)'}}>Learn</a> / <a href="#/cases" style={{color:'var(--mut)'}}>Case Studies</a> / {c.title}</nav>
  <p className="ed-eye" style={{marginTop:18}}>{c.cats.join(' · ')} · {c.year}</p><h1 className="ed-h1" style={{fontSize:'clamp(40px,5.6vw,84px)'}}>{c.title}<i>.</i></h1><p className="ed-lead">{s.one}</p><p className="ed-mono" style={{marginTop:12,color:'var(--mut)'}}>By {c.by}</p>
  <div style={{margin:'26px 0 6px',border:'1px solid var(--bd)'}}>{s.visual==='tube'?<TubeMini/>:<Art seed={c.id} ratio="16/6"/>}</div><p className="ed-mono" style={{color:'var(--mut)',textTransform:'none',letterSpacing:0}}>Original AMELIO illustration, not a photograph or reproduction of the project.</p>
  <div className="cs-two"><section><h2 className="ed-mono">In one minute</h2><p className="cs-min">{s.minute}</p></section>
   <section><h2 className="ed-mono">What you’ll understand</h2><ul className="rl-tk">{s.understand.map(u=><li key={u}>{u}</li>)}</ul></section></div>
  <section><h2 className="ed-mono">At a glance</h2><dl className="cs-glance">{s.glance.map(([k,v,t])=><div key={k}><dt>{k}</dt><dd>{v}</dd><Tag t={t}/></div>)}</dl></section>
  {s.visual==='tube'&&<section style={{margin:'34px 0'}}><h2 className="ed-mono">The main idea, side by side</h2><Compare/></section>}
  <section style={{margin:'34px 0'}}><h2 className="ed-mono">The story in four steps</h2><ol className="cs-steps">{s.story.map(([h,t,g],i)=><li key={h}><span className="ed-mono">0{i+1}</span><div><h3>{h} <Tag t={g}/></h3><p>{t}</p></div></li>)}</ol></section>
  <section><h2 className="ed-mono">Design decisions</h2><div className="ed-grid" style={{['--cols' as any]:s.decisions.length>2?3:2,marginTop:12}}>{s.decisions.map(([h,t,g])=><div key={h} className="ed-note"><b style={{font:"800 17px 'Archivo'"}}>{h}</b><p style={{margin:'6px 0 10px'}}>{t}</p><Tag t={g}/></div>)}</div></section>
  <div className="cs-two" style={{marginTop:34}}><section><h2 className="ed-mono">What designers can learn</h2><ul className="rl-tk">{s.learn.map(u=><li key={u}>{u}</li>)}</ul>
   {!!rules.length&&<p style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:14}}>{rules.map(r=><a key={r.to} className="ed-chip" href={'#'+r.to}>Rule: {r.l}</a>)}</p>}</section>
   <section className="ed-note"><h2>Try this in your work</h2><p>{s.tryThis}</p></section></div>
  <section style={{margin:'34px 0'}}><h2 className="ed-mono">Sources and further reading</h2><ul className="rl-tk">{c.sources.map(x=><li key={x.u}><a style={{textDecoration:'underline'}} href={x.u} target="_blank" rel="noopener noreferrer">{x.t}</a></li>)}</ul><p className="ed-mono" style={{textTransform:'none',letterSpacing:0,color:'var(--mut)'}}>Reviewed 2026-12-21. Details not covered by these sources are left out.</p></section>
  <h2 className="ed-mono">Related studies</h2><div className="ed-grid" style={{['--cols' as any]:3,marginTop:12}}>{rel.map(x=><article key={x.id} className="ed-card"><a className="cv" href={'#/cases/'+x.id} tabIndex={-1} aria-hidden="true"><Art seed={x.id} ratio="16/8"/></a><div className="bd"><span className="ed-mono" style={{color:'var(--mut)'}}>{x.cats[0]} · {x.year}</span><h3 className="sans"><a href={'#/cases/'+x.id}>{x.title}</a></h3></div></article>)}</div>
 </article>}
