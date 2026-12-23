// The Bookshelf. Pull a book from the shelf, look at its cover and what it teaches, then read all of it.
import {useEffect,useMemo,useRef,useState} from 'react';
import '../library.css';
import StudioTop from '../components/StudioTop';
import Icon from '../components/Icons';
import BookReader from '../components/BookReader';
import {archiveUrl,Book,BUY,bookOf,factsOf,findUrl,pageUrl,places,SHELF,SHELVES,stripUrl} from '../lib/books';
import {ruleOf} from '../lib/rulebook';import {lookOf} from '../lib/looks';
/** The little pattern printed on a spine. */
function Pat({k,c}:{k:Book['pat'];c:string}){const s={fill:'none',stroke:c,strokeWidth:2.2} as const;const y=[0,1,2,3];
 return <svg viewBox="0 0 40 60" aria-hidden="true">{k==='waves'?y.map(i=><path key={i} {...s} d={`M0 ${12+i*13}q10-13 20 0t20 0`}/>):k==='dots'?y.flatMap(i=>[0,1,2].map(j=><circle key={i+'-'+j} cx={8+j*12} cy={10+i*13} r={2.6} fill={c}/>)):k==='rings'?[18,12,6].map(r=><circle key={r} {...s} cx={20} cy={30} r={r}/>):k==='bars'?y.map(i=><rect key={i} x={6} y={6+i*13} width={28-i*6} height={7} fill={c}/>):k==='leaf'?<path {...s} d="M20 56V8M20 20Q32 18 33 6Q21 8 20 20M20 34Q8 32 7 20Q19 22 20 34M20 48Q32 46 33 34Q21 36 20 48"/>:k==='tri'?y.slice(0,3).map(i=><path key={i} d={`M20 ${4+i*18}L34 ${20+i*18}H6Z`} fill={i%2?'none':c} stroke={c} strokeWidth={2}/>):k==='lines'?<path {...s} d="M8 14H32M8 22H32M8 30H32M8 38H32M8 46H22"/>:<rect {...s} x={8} y={10} width={24} height={40}/>}</svg>}
const hue=(b:Book)=>({['--c' as string]:b.col,['--i' as string]:b.ink});
export function Cover({b,cls=''}:{b:Book;cls?:string}){const f=factsOf(b.id);return <span className={'lb-cover '+cls} style={{...hue(b),aspectRatio:`${f.w}/${f.h}`}} aria-hidden="true"><img src={pageUrl(b.id,b.face||1)} alt="" loading="lazy" decoding="async"/></span>}
/** One page as a small picture, cut from the strip of all pages. */
export function Mini({b,n,w=96}:{b:Book;n:number;w?:number}){const f=factsOf(b.id);const k=w/96;const rows=Math.ceil(f.n/10);return <span className="lb-mini" aria-hidden="true" style={{width:w,height:f.th*k,backgroundImage:`url(${stripUrl(b.id)})`,backgroundSize:`${960*k}px ${rows*f.th*k}px`,backgroundPosition:`${-((n-1)%10)*w}px ${-Math.floor((n-1)/10)*f.th*k}px`}}/>}
export default function Books({id,page}:{id?:string;page?:string}){const b=bookOf(id);return b?<BookReader key={b.id} b={b} page={page?+page:undefined}/>:<Shelf missing={id}/>}
function Shelf({missing}:{missing?:string}){
 const[pick,setPick]=useState(()=>{const p=places();const last=SHELF.find(b=>p[b.id]);return (last||SHELF[0])?.id});const[q,setQ]=useState('');const[pl]=useState(places);const det=useRef<HTMLElement>(null);
 const b=bookOf(pick)||SHELF[0];const w=q.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const hit=(x:Book)=>w.every(k=>(x.title+' '+(x.orig||'')+' '+x.by+' '+x.year+' '+x.group+' '+x.about+' '+x.learn.join(' ')+' '+SHELVES.find(s=>s.id===x.group)?.name).toLowerCase().includes(k));
 const shown=useMemo(()=>SHELF.filter(hit),[q]);useEffect(()=>{if(w.length&&shown.length&&!shown.some(x=>x.id===pick))setPick(shown[0].id)},[shown]);
 const total=SHELF.reduce((n,x)=>n+factsOf(x.id).n,0);
 const take=(x:Book)=>{setPick(x.id);if(matchMedia('(max-width:900px)').matches)requestAnimationFrame(()=>det.current?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}))};
 return <div className="bkp">
  <StudioTop name="Books" lead={`${SHELF.length} whole design books, ${total.toLocaleString('en-IN')} pages, free to read here. Pull one from the shelf.`}/>
  {missing&&<p className="lb-note" role="status">That book is not on the shelf. Here is everything that is.</p>}
  <label className="lb-find"><Icon n="search" s={18}/><input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Find a book: waves, letters, colour…" aria-label="Find a book"/></label>
  {!shown.length&&<p className="lb-note" role="status">No book matches “{q}”. <button className="st-link" onClick={()=>setQ('')}>Show all books</button></p>}
  <div className="lb-room">
   <div className="lb-shelves">{SHELVES.map(s=>{const L=shown.filter(x=>x.group===s.id);return L.length?<section key={s.id} aria-label={s.name}><div className="lb-sh"><h2>{s.name}</h2><p>{s.line}</p></div>
     <div className="lb-shelf">{L.map((x,i)=>{const n=factsOf(x.id).n;return <button type="button" key={x.id} className="lb-spine" aria-pressed={x.id===b?.id} onClick={()=>take(x)} style={{...hue(x),['--w' as string]:Math.round(46+Math.min(30,n/14))+'px',['--h' as string]:[232,214,244,206,226,218][i%6]+'px'}} aria-label={`${x.title}, ${x.by}`}><Pat k={x.pat} c={x.ink}/><b>{x.title}</b>{pl[x.id]>1&&<i title="You are reading this"/>}</button>})}</div></section>:null})}</div>
   {b&&shown.length>0&&<aside className="lb-pick" ref={det} aria-label="The book you picked" key={b.id}>
    <a href={'#/books/'+b.id+(pl[b.id]>1?'/'+pl[b.id]:'')} className="lb-face" aria-label={'Read '+b.title}><Cover b={b}/></a>
    <div className="lb-info"><h2>{b.title}{b.orig&&<span lang={b.group==='japan'?'ja':undefined}>{b.orig}</span>}</h2><p className="lb-by">{b.by} · {b.year}</p><p>{b.about}</p>
     <h3>What you can learn</h3><ul>{b.learn.map(x=><li key={x}>{x}</li>)}</ul>
     <p className="lb-facts">{factsOf(b.id).n} pages · {b.lang}{b.rtl?' · reads right to left':''}</p>
     <div className="lb-acts"><a className="lb-go" href={'#/books/'+b.id+(pl[b.id]>1?'/'+pl[b.id]:'')}>{pl[b.id]>1?`Carry on at page ${pl[b.id]}`:'Open the book'}</a>{pl[b.id]>1&&<a className="lb-b" href={'#/books/'+b.id+'/1'}>From the start</a>}</div>
     {b.marks.length>0&&<><h3>Open it at</h3><div className="lb-marks">{b.marks.slice(0,5).map(([n,t])=><a key={n} href={`#/books/${b.id}/${n}`}><Mini b={b} n={n}/><small>{t}</small></a>)}</div></>}
     <p className="lb-rel">{ruleOf(b.rule)&&<>Try the rule: <a href={'#/rulebook/'+b.rule}>{ruleOf(b.rule)!.name}</a>. </>}{lookOf(b.look)&&<>See the style: <a href={'#/looks/'+b.look}>{lookOf(b.look)!.name}</a>.</>}</p>
    </div></aside>}
  </div>
  <section className="lb-sec"><div className="lb-sh"><h2>AMELIO’s own books</h2><p>Made for this Atlas.</p></div><div className="lb-own"><a href="#/rulebook"><b>The Rule Book</b><span>50 design rules, each drawn twice: without it and with it.</span></a><a href="#/looks"><b>Choose a Look</b><span>Your words in 16 design styles, side by side.</span></a><a href="#/book"><b>AMELIO Design Encyclopedia</b><span>The full 405-page book.</span></a></div></section>
  <section className="lb-sec"><div className="lb-sh"><h2>Worth buying or borrowing</h2><p>Publishers still sell these, so their pages are not shown here. The links open Open Library, where you can look for a copy.</p></div><ul className="lb-buy">{BUY.map(x=><li key={x.t}><a href={findUrl(x.t,x.by)} target="_blank" rel="noreferrer"><b>{x.t}</b><span>{x.by}</span><p>{x.why}</p><small>{x.tag}</small></a>{x.go&&<a className="lb-b" href={x.go}>See all its colour sets here</a>}</li>)}</ul></section>
  <p className="lb-src">All the books on the shelf are out of copyright. The scans come from libraries around the world, through the <a href="https://archive.org" target="_blank" rel="noreferrer">Internet Archive</a>. Empty pages were left out where a book has only pictures.{b&&<> See the original scan of <a href={archiveUrl(b)} target="_blank" rel="noreferrer">{b.title}</a>.</>}</p>
 </div>}
