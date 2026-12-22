import {keep} from '../lib/ls';
import {useEffect,useMemo,useState} from 'react';
import {TRENDS,REVIEWED} from '../lib/trends';
import {TMETA} from '../lib/trends2';
import Art from '../components/Art';
// Trends & Insights: documented movements and styles. Observed / Interpretation are kept apart; there are no predictions, rankings or percentages.
// The count shown is TRENDS.length, nothing else. Capacity for 1,000+ entries comes from paging, search and the data-driven views, not from placeholder entries.
const PER=8,VIEWS=['grid','list','timeline'] as const;type V=typeof VIEWS[number];
const RK='atlas.trends.view';
const yr=(id:string)=>TMETA[id]?.y??0;
const tags:Record<string,string>={Historical:'#874332',Established:'#17493D','Contemporary observation':'#2448C8'};
export default function Trends({id}:{id?:string}){
 const[cat,setCat]=useState('All');const[q,setQ]=useState('');const[sort,setSort]=useState('az');const[st,setSt]=useState('All');const[pg,setPg]=useState(1);const[adv,setAdv]=useState(false);
 const[view,setView]=useState<V>(()=>{const v=localStorage.getItem(RK);return (VIEWS as readonly string[]).includes(v||'')?v as V:'grid'});
 useEffect(()=>{keep(RK,view)},[view]);useEffect(()=>{setPg(1)},[cat,q,sort,st,view]);
 const t=TRENDS.find(x=>x.id===id);
 const cats=useMemo(()=>['All',...Array.from(new Set(TRENDS.map(x=>x.cat)))],[]);
 const list=useMemo(()=>{const ql=q.trim().toLowerCase();let l=TRENDS.filter(x=>(cat==='All'||x.cat===cat)&&(st==='All'||TMETA[x.id]?.st===st)&&(!ql||(x.title+' '+x.blurb+' '+x.cat+' '+x.period+' '+x.observed.join(' ')).toLowerCase().includes(ql)));
  if(sort==='az')l=[...l].sort((a,b)=>a.title.localeCompare(b.title));else if(sort==='old')l=[...l].sort((a,b)=>yr(a.id)-yr(b.id));else if(sort==='new')l=[...l].sort((a,b)=>yr(b.id)-yr(a.id));else if(sort==='src')l=[...l].sort((a,b)=>b.sources.length-a.sources.length);
  if(view==='timeline')l=[...l].sort((a,b)=>yr(a.id)-yr(b.id));return l},[cat,q,sort,st,view]);
 if(t){const m=TMETA[t.id];const rel=TRENDS.filter(x=>x.id!==t.id&&x.cat===t.cat).slice(0,4);
  return <article className="ed" style={{maxWidth:1100}}>
  <a className="ed-chip" href="#/trends">← All entries</a>
  <p className="ed-eye" style={{marginTop:20}}>Trends &amp; Insights / {t.cat} / {t.period}</p>
  <h1 className="ed-h1" style={{fontSize:'clamp(38px,5vw,72px)'}}>{t.title}<i>.</i></h1>
  <p className="ed-lead">{t.blurb}</p>
  <p className="ed-mono" style={{marginTop:14,color:'var(--mut)'}}>{m?.st} · {t.sources.length} source{t.sources.length===1?'':'s'} · reviewed {REVIEWED}</p>
  <div style={{margin:'24px 0',border:'1px solid var(--bd)'}}><Art seed={t.id} ratio="16/6" label={'Original AMELIO illustration for '+t.title}/></div>
  <p className="ed-mono" style={{color:'var(--mut)',marginTop:-16,textTransform:'none',letterSpacing:0}}>Illustration: original AMELIO artwork generated for this entry, not a photograph of the subject.</p>
  <section className="tr-sec"><h2><span className="ed-mono" style={{color:tags.Established}}>Observed</span> What the sources say</h2><ul>{t.observed.map((o,i)=><li key={i}>{o}</li>)}</ul></section>
  <section className="tr-sec"><h2><span className="ed-mono" style={{color:'#6D5FD6'}}>Interpretation</span> AMELIO’s reading</h2><ul>{t.interp.map((o,i)=><li key={i}>{o}</li>)}</ul></section>
  <section className="tr-sec"><h2><span className="ed-mono" style={{color:'var(--ed-or)'}}>Prediction</span> Looking ahead</h2><p>None. AMELIO does not publish forecasts, popularity rankings or percentages, because nothing on this page was measured.</p></section>
  <section className="tr-sec"><h2>Apply it</h2><div style={{display:'flex',gap:10,flexWrap:'wrap'}}>{t.try.map(([to,l])=><a key={to} className="ed-btn" href={'#'+to}>{l}</a>)}<a className="ed-chip" href="#/discover">Find references in the gallery</a></div></section>
  {!!rel.length&&<section className="tr-sec"><h2>Related entries</h2><div className="ed-grid" style={{['--cols' as any]:4}}>{rel.map(r=><Card key={r.id} x={r}/>)}</div></section>}
  <section className="tr-sec"><h2>Sources</h2><ul>{t.sources.map(s=><li key={s.u}><a style={{textDecoration:'underline'}} href={s.u} target="_blank" rel="noopener noreferrer">{s.t}</a></li>)}</ul>
   <p className="ed-mono" style={{color:'var(--mut)',textTransform:'none',letterSpacing:0}}>Examples and common mistakes appear on an entry only when a listed source supports them; this entry has none recorded yet.</p></section></article>}
 const pages=Math.max(1,Math.ceil(list.length/PER));const cur=Math.min(pg,pages);const slice=list.slice((cur-1)*PER,cur*PER);
 const feat=TRENDS.find(x=>x.id==='swiss')||TRENDS[0];
 return <div className="ed">
  <div className="ed-top" style={{gridTemplateColumns:'minmax(0,1.1fr) minmax(0,.9fr)'}}><div><p className="ed-eye">Discover / Research</p><h1 className="ed-h1">TRENDS &amp; INSIGHTS<i>.</i></h1>
   <p className="ed-lead">Design movements, visual systems and emerging ideas — documented through real examples, source material and critical analysis.</p>
   <aside className="ed-note" style={{marginTop:22,maxWidth:560}} aria-label="How to read an entry"><h2>How to read an entry</h2><dl className="tr-dl"><dt>Observed</dt><dd>Stated in a listed source.</dd><dt>Interpretation</dt><dd>Our reading of it.</dd><dt>Prediction</dt><dd>None; we don’t forecast.</dd></dl></aside></div>
   <div className="tr-hero"><span/><img src="./img/arch-intro.webp" alt="Layered pointed arches inside the Qutb Shahi mosque, Hyderabad" loading="eager"/></div></div>
  <div className="ed-bar" style={{marginBottom:12}}><div className="ed-links" role="group" aria-label="Categories">{cats.map(c=><button key={c} aria-pressed={cat===c} onClick={()=>setCat(c)}>{c}</button>)}</div>
   <span className="ed-mono" style={{marginLeft:'auto'}}>{list.length} {list.length===1?'entry':'entries'}</span>
   <div role="group" aria-label="View" style={{display:'flex',gap:4}}>{VIEWS.map(v=><button key={v} className="ed-chip" aria-pressed={view===v} onClick={()=>setView(v)}>{v[0].toUpperCase()+v.slice(1)}</button>)}</div></div>
  <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'center',marginBottom:22}}>
   <label className="ed-search" style={{marginLeft:0,minWidth:280}}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.6"/></svg><input type="search" aria-label="Search entries" placeholder="Search trends, movements, ideas…" value={q} onChange={e=>setQ(e.target.value)}/></label>
   <button className="ed-chip" aria-expanded={adv} onClick={()=>setAdv(!adv)}>Filters {adv?'−':'+'}</button>
   <select className="ed-sel" aria-label="Sort" value={sort} onChange={e=>setSort(e.target.value)}><option value="az">A–Z</option><option value="old">Oldest first</option><option value="new">Newest first</option><option value="src">Most sources</option></select>
   {(cat!=='All'||q||st!=='All')&&<button className="ed-chip" onClick={()=>{setCat('All');setQ('');setSt('All')}}>Reset</button>}
   {adv&&<div style={{display:'flex',gap:8,flexBasis:'100%',alignItems:'center',flexWrap:'wrap'}}><span className="ed-mono">Status</span>{['All','Historical','Established','Contemporary observation'].map(s=><button key={s} className="ed-chip" aria-pressed={st===s} onClick={()=>setSt(s)}>{s}</button>)}</div>}</div>
  {cat==='All'&&!q&&st==='All'&&cur===1&&view==='grid'&&feat&&<a className="tr-feat" href={'#/trends/'+feat.id}><div className="cv"><Art seed={feat.id} ratio="4/3" label=""/></div><div><p className="ed-mono" style={{color:'var(--mut)'}}>Featured entry · {feat.cat} · {feat.period}</p><h2>{feat.title}</h2><p>{feat.blurb}</p><p className="ed-mono">{TMETA[feat.id]?.st} · {feat.sources.length} source{feat.sources.length===1?'':'s'}</p><span className="ed-go" style={{color:'var(--ed-or)'}}>Read the entry →</span></div></a>}
  {!list.length&&<p className="ed-empty">No entry matches. Try another category or clear the search. There are {TRENDS.length} entries in total.</p>}
  {view==='grid'&&<div className="ed-grid" style={{['--cols' as any]:4}}>{slice.map(x=><Card key={x.id} x={x}/>)}</div>}
  {view==='list'&&<ul className="tr-list">{slice.map(x=><li key={x.id}><a href={'#/trends/'+x.id}><span className="ed-mono" style={{color:'var(--mut)',minWidth:170}}>{x.cat} · {x.period}</span><b>{x.title}</b><span className="tr-s">{x.blurb}</span><span className="ed-mono">{x.sources.length} src</span></a></li>)}</ul>}
  {view==='timeline'&&<ol className="tr-time">{slice.map(x=><li key={x.id}><span className="ed-mono tr-y">{x.period}</span><a href={'#/trends/'+x.id}><b>{x.title}</b><span>{x.blurb}</span><em className="ed-mono">{x.cat} · {TMETA[x.id]?.st}</em></a></li>)}</ol>}
  <div className="ed-pager"><span className="ed-mono">{list.length?`Showing ${(cur-1)*PER+1}–${Math.min(cur*PER,list.length)} of ${list.length}`:'No entries'} · {TRENDS.length} in the archive · reviewed {REVIEWED}</span>
   {pages>1&&<nav aria-label="Pagination"><button className="ed-pg" disabled={cur===1} onClick={()=>setPg(cur-1)} aria-label="Previous page">‹</button>{Array.from({length:pages},(_,i)=><button key={i} className="ed-pg" aria-current={cur===i+1?'page':undefined} onClick={()=>setPg(i+1)}>{i+1}</button>)}<button className="ed-pg" disabled={cur===pages} onClick={()=>setPg(cur+1)} aria-label="Next page">›</button></nav>}</div>
 </div>}
function Card({x}:{x:typeof TRENDS[number]}){return <article className="ed-card"><a className="cv" href={'#/trends/'+x.id} tabIndex={-1} aria-hidden="true"><Art seed={x.id} ratio="4/3"/></a>
 <div className="bd"><span className="ed-mono" style={{color:'var(--mut)'}}>{x.cat} · {x.period}</span><h3 className="sans"><a href={'#/trends/'+x.id}>{x.title}</a></h3><p>{x.blurb}</p><div className="ft"><span className="ed-go">Read →</span><span className="ed-mono" style={{color:'var(--mut)'}}>{x.sources.length} source{x.sources.length===1?'':'s'}</span></div></div></article>}
