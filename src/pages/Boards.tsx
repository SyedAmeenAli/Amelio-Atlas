import {useEffect,useMemo,useState} from 'react';
import {loadPages,Page,thumb} from '../lib/data';
import {CBOARDS,BMETA,BCATS,BREVIEWED,CBoard} from '../lib/curated';
import {LESSONS} from '../lib/lessons';
import {TRENDS} from '../lib/trends';
import {CASES} from '../lib/cases';
// Curated Boards: editor-selected visual essays from the AMELIO encyclopedia (own work). Read-only for visitors; "Copy to my Collections" duplicates references, never the board.
const FK='atlas.boardfav',BK='atlas.boards',PAGE=6;
const rd=<T,>(k:string,d:T):T=>{try{return JSON.parse(localStorage.getItem(k)||'')??d}catch{return d}};
function Cover({b,big}:{b:CBoard;big?:boolean}){const m=BMETA[b.id];const ps=[m.lead,...b.pages.filter(p=>p!==m.lead)];
 const I=(n:number,k:number)=><img key={k} src={thumb(n)} alt="" loading="lazy"/>;
 if(m.cover==='single')return <div className="bd-cv one">{I(ps[0],0)}</div>;
 if(m.cover==='lead')return <div className="bd-cv lead">{I(ps[0],0)}<div>{I(ps[1],1)}{I(ps[2],2)}</div></div>;
 if(m.cover==='grid')return <div className="bd-cv g4">{ps.slice(0,big?6:4).map(I)}</div>;
 return <div className="bd-cv strip">{ps.slice(0,big?5:3).map(I)}</div>}
export default function Boards({id}:{id?:string}){
 const[pages,setPages]=useState<Page[]>([]);const[fav,setFav]=useState<string[]>(()=>rd(FK,[]));const[cat,setCat]=useState('All boards');const[q,setQ]=useState('');const[sort,setSort]=useState('editor');const[n,setN]=useState(PAGE);const[msg,setMsg]=useState('');const[dest,setDest]=useState('');const[newName,setNewName]=useState('');
 useEffect(()=>{loadPages().then(setPages)},[]);useEffect(()=>{localStorage.setItem(FK,JSON.stringify(fav))},[fav]);
 const by=(p:number)=>pages.find(x=>x.pdfPage===p);const toggle=(i:string)=>setFav(f=>f.includes(i)?f.filter(x=>x!==i):[...f,i]);
 const b=CBOARDS.find(x=>x.id===id);
 const cols=Object.keys(rd<Record<string,any[]>>(BK,{}));
 const copy=(b:CBoard,target:string)=>{const name=target.trim()||b.title;const bs=rd<Record<string,any[]>>(BK,{});const cur=bs[name]||[];const ids=new Set(cur.map((x:any)=>x.id));
  const add=b.pages.filter(p=>!ids.has('bk:'+p)).map(p=>({id:'bk:'+p,kind:'AMELIO',title:by(p)?.title||'Page '+p,creator:'AMELIO Design Encyclopedia',license:'Own work',licenseUrl:'',source:'#/book/'+p,thumb:thumb(p),w:70,h:100,at:Date.now()}));
  bs[name]=[...cur,...add];localStorage.setItem(BK,JSON.stringify(bs));const skip=b.pages.length-add.length;
  setMsg(`Copied ${add.length} reference${add.length===1?'':'s'} into “${name}”${skip?` (${skip} already there, skipped)`:''}. The board itself is unchanged.`);setDest(name)};
 const saveOne=(p:number)=>{const bs=rd<Record<string,any[]>>(BK,{});const name='Moodboard';const cur=bs[name]||[];if(cur.some((x:any)=>x.id==='bk:'+p)){setMsg('Already in “Moodboard”.');return}
  bs[name]=[...cur,{id:'bk:'+p,kind:'AMELIO',title:by(p)?.title||'Page '+p,creator:'AMELIO Design Encyclopedia',license:'Own work',licenseUrl:'',source:'#/book/'+p,thumb:thumb(p),w:70,h:100,at:Date.now()}];localStorage.setItem(BK,JSON.stringify(bs));setMsg('Saved to “Moodboard”.')};
 const ql=q.trim().toLowerCase();
 const list=useMemo(()=>{let l=CBOARDS.filter(x=>cat==='All boards'||BMETA[x.id].cat===cat).filter(x=>!ql||(x.title+' '+x.blurb+' '+BMETA[x.id].intro+' '+BMETA[x.id].tags.join(' ')+' '+x.pages.map(p=>by(p)?.title||'').join(' ')).toLowerCase().includes(ql));
  if(sort==='az')l=[...l].sort((a,b)=>a.title.localeCompare(b.title));else if(sort==='refs')l=[...l].sort((a,b)=>b.pages.length-a.pages.length);return l},[cat,ql,sort,pages]);
 if(b){const m=BMETA[b.id];const lead=m.lead;const rest=b.pages.filter(p=>p!==lead);const rel=CBOARDS.filter(x=>x.id!==b.id&&(BMETA[x.id].cat===m.cat||BMETA[x.id].tags.some(t=>m.tags.includes(t)))).slice(0,3);
  const Ref=({p,big}:{p:number;big?:boolean})=>{const pg=by(p);return <figure className={'bd-ref'+(big?' big':'')}><a href={'#/book/'+p}><img src={thumb(p)} alt={pg?.title||'Encyclopedia page '+p} loading="lazy"/></a>
   <figcaption><b>{pg?.title||'Page '+p}</b><span className="ed-mono">PDF page {p}{pg?' · '+pg.section:''}</span><span>AMELIO Design Encyclopedia · Own work</span>
    <span style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:6}}><a className="ed-chip" href={'#/book/'+p}>Open page</a><button className="ed-chip" onClick={()=>saveOne(p)}>Save</button></span></figcaption></figure>};
  return <div className="ed">
  <a className="ed-chip" href="#/boards">← All boards</a>
  <div className="ed-top" style={{marginTop:20}}><div><p className="ed-eye">Curated board · {m.cat} · Board {String(CBOARDS.indexOf(b)+1).padStart(3,'0')}</p><h1 className="ed-h1 serif">{b.title}<i>.</i></h1><p className="ed-lead serif">{b.blurb}</p>
   <p className="ed-mono" style={{marginTop:14,color:'var(--mut)'}}>Curated by AMELIO editors · reviewed {BREVIEWED} · {b.pages.length} references</p></div>
   <aside className="ed-note"><h2>Actions</h2><div style={{display:'grid',gap:8}}>
    <button className="ed-btn" aria-pressed={fav.includes(b.id)} onClick={()=>toggle(b.id)}>{fav.includes(b.id)?'★ Favourited':'☆ Favourite this board'}</button>
    <label className="ed-mono" style={{textTransform:'none',letterSpacing:0}}>Copy into collection<select className="ed-sel" style={{width:'100%',marginTop:4}} value={dest} onChange={e=>setDest(e.target.value)} aria-label="Destination collection"><option value="">New collection “{b.title}”</option>{cols.map(c=><option key={c}>{c}</option>)}</select></label>
    {!dest&&<input className="ed-sel" value={newName} onChange={e=>setNewName(e.target.value)} placeholder={'Name (default: '+b.title+')'} aria-label="New collection name"/>}
    <button className="ed-btn or" onClick={()=>copy(b,dest||newName)}>Copy to my Collections</button>
    <a className="ed-chip" href="#/collections" style={{textAlign:'center'}}>Open my Collections</a></div></aside></div>
  <p className="ed-mono" role="status" aria-live="polite" style={{minHeight:18,textTransform:'none',letterSpacing:0}}>{msg}</p>
  <section className="ed-note" style={{margin:'10px 0 26px',background:'transparent',maxWidth:900}}><h2>Editorial introduction</h2><p style={{font:"400 21px/1.45 'DM Sans',system-ui,sans-serif"}}>{m.intro}</p><p style={{marginTop:10,color:'var(--mut)'}}><b>What to notice.</b> {m.notice}</p></section>
  <h2 className="ed-mono" style={{margin:'10px 0 14px'}}>Visual sequence</h2>
  <div className="bd-seq"><Ref p={lead} big/><div className="bd-side">{rest.slice(0,2).map(p=><Ref key={p} p={p}/>)}</div></div>
  {rest.length>2&&<div className="ed-grid" style={{['--cols' as any]:4,marginTop:22}}>{rest.slice(2).map(p=><Ref key={p} p={p}/>)}</div>}
  <hr className="ed-rule"/>
  <div className="ed-top" style={{gridTemplateColumns:'1fr 1fr'}}><section><h2 className="ed-mono">Connections</h2>
   <ul className="bd-links">{m.rules.map(r=>{const l=LESSONS.find(x=>x.id===r);return l&&<li key={r}><a href={'#/learn/'+r}>Design rule: {l.title}</a></li>})}{m.trends.map(r=>{const l=TRENDS.find(x=>x.id===r);return l&&<li key={r}><a href={'#/trends/'+r}>Trends &amp; Insights: {l.title}</a></li>})}{m.cases.map(r=>{const l=CASES.find(x=>x.id===r);return l&&<li key={r}><a href={'#/cases/'+r}>Case study: {l.title}</a></li>})}<li><a href={'#/search?q='+encodeURIComponent(b.title)}>Search the encyclopedia for “{b.title}”</a></li></ul></section>
   <section><h2 className="ed-mono">Sources and credits</h2><p style={{fontSize:14,color:'var(--mut)',margin:0}}>Every reference on this board is a page of the AMELIO Design Encyclopedia (own work, v2.1). The encyclopedia credits and links its own references on the pages concerned. No third-party images are used on this board. Reference count and review date come from the board data.</p></section></div>
  {!!rel.length&&<><h2 className="ed-mono" style={{margin:'26px 0 12px'}}>Related boards</h2><div className="ed-grid" style={{['--cols' as any]:3}}>{rel.map(x=><BoardCard key={x.id} x={x} fav={fav} toggle={toggle}/>)}</div></>}
  </div>}
 const feat=CBOARDS.reduce((a,x)=>x.pages.length>a.pages.length?x:a,CBOARDS[0]);const fm=BMETA[feat.id];
 return <div className="ed">
  <div className="ed-top"><div><p className="ed-eye">Discover / Editor picks</p><h1 className="ed-h1 serif">Curated Boards<i>.</i></h1><p className="ed-lead">Visual directions selected by the AMELIO editors: references, materials and ideas brought together with context.</p></div>
   <aside className="ed-note"><h2>Editor’s note</h2><p style={{font:"400 21px/1.3 'DM Sans',system-ui,sans-serif"}}>Each board is a point of view, not just a pile of images.</p><p style={{marginTop:8,color:'var(--mut)'}}>Boards are chosen by editors and don’t change. Collections are yours.</p></aside></div>
  <a className="bd-feat" href={'#/boards/'+feat.id}><Cover b={feat} big/><div><p className="ed-mono" style={{color:'var(--mut)'}}>Featured board · {String(CBOARDS.indexOf(feat)+1).padStart(2,'0')}</p><h2>{feat.title}</h2><p>{feat.blurb}</p><p className="ed-mono">{fm.tags.join(' · ')} · {feat.pages.length} references</p><span style={{color:'color-mix(in srgb,var(--ed-or) 72%,var(--fg))',fontWeight:700}}>Explore this board →</span></div></a>
  <div className="ed-bar" role="group" aria-label="Board filters"><div className="ed-links">{BCATS.map(c=><button key={c} aria-pressed={cat===c} onClick={()=>{setCat(c);setN(PAGE)}}>{c}</button>)}</div>
   <label className="ed-search"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.6"/></svg><input type="search" aria-label="Search boards" placeholder="Search boards…" value={q} onChange={e=>{setQ(e.target.value);setN(PAGE)}}/></label>
   <select className="ed-sel" aria-label="Sort boards" value={sort} onChange={e=>setSort(e.target.value)}><option value="editor">Editor’s selection</option><option value="az">A–Z</option><option value="refs">Most references</option></select>
   {(cat!=='All boards'||q)&&<button className="ed-chip" onClick={()=>{setCat('All boards');setQ('')}}>Reset filters</button>}</div>
  <div className="ed-grid" aria-live="polite">{list.slice(0,n).map(x=><BoardCard key={x.id} x={x} fav={fav} toggle={toggle}/>)}</div>
  {!list.length&&<p className="ed-empty">No board matches. Try another category or clear the search.</p>}
  <div className="ed-pager"><span className="ed-mono"><span style={{color:'var(--ed-or)'}}>✱</span> {list.length} board{list.length===1?'':'s'} · {new Set(CBOARDS.flatMap(x=>x.pages)).size} distinct encyclopedia pages · reviewed {BREVIEWED}</span>
   {n<list.length?<button className="ed-btn" onClick={()=>setN(n+PAGE)}>Load more boards</button>:<span className="ed-mono">That is every board.</span>}</div>
 </div>}
function BoardCard({x,fav,toggle}:{x:CBoard;fav:string[];toggle:(i:string)=>void}){const m=BMETA[x.id];return <article className="ed-card">
 <a href={'#/boards/'+x.id} className="cv" aria-label={'Open '+x.title}><Cover b={x}/></a>
 <button className="ed-fav" aria-pressed={fav.includes(x.id)} aria-label={(fav.includes(x.id)?'Remove from favourites: ':'Favourite ')+x.title} onClick={()=>toggle(x.id)}>{fav.includes(x.id)?'★':'☆'}</button>
 <div className="bd"><h3><a href={'#/boards/'+x.id}>{x.title}</a></h3><p>{x.blurb}</p><div className="ft"><span className="ed-mono" style={{color:'var(--mut)'}}>{m.cat} · Board {String(CBOARDS.indexOf(x)+1).padStart(3,'0')} · {x.pages.length} refs</span><span className="ed-go">Open board →</span></div></div></article>}
