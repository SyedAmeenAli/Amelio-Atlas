import {useEffect,useMemo,useState} from 'react';
import {col,loadPages,Page,thumb} from '../lib/data';
import Icon from '../components/Icons';
// Encyclopedia: every section of the 405-page book, built from data/pages.json. Physical PDF pages and printed folios are shown separately.
const ORDER=['Front matter','Appendix E','Part I','Part II','Part III','Part IV','Part V','Part VI','Part VII','Part VIII','Part IX','Part X','Part XI','Part XII','Appendix F','Appendices','Appendix A','Appendix B','Appendix C','Appendix D','End matter'];
const GROUPS:{id:string;label:string;has:(s:string)=>boolean}[]=[
 {id:'all',label:'All sections',has:()=>true},
 {id:'front',label:'Front matter',has:s=>s==='Front matter'},
 {id:'parts',label:'Parts I–XII',has:s=>s.startsWith('Part ')},
 {id:'client',label:'Client playbook',has:s=>s==='Appendix E'},
 {id:'app',label:'Appendices',has:s=>s.startsWith('Appendix ')&&s!=='Appendix E'||s==='Appendices'},
 {id:'end',label:'End matter',has:s=>s==='End matter'}];
const toRoute=(s:string)=>s.startsWith('Part ')?s.replace('Part ',''):s.replace(' ','-');
const toSec=(r:string)=>ORDER.includes('Part '+r)?'Part '+r:r.replace('-',' ');
// contiguous runs of physical pages, e.g. [[135,160],[181,181]]: some parts are interleaved in the PDF, so one "first–last" range would be wrong
function runs(L:Page[]){const o:number[][]=[];for(const p of L){const l=o[o.length-1];if(l&&p.pdfPage===l[1]+1)l[1]=p.pdfPage;else o.push([p.pdfPage,p.pdfPage])}return o}
const runText=(L:Page[])=>'PDF '+runs(L).map(r=>r[0]===r[1]?r[0]:r[0]+'–'+r[1]).join(', ');
const folios=(L:Page[])=>{const f=L.map(p=>p.printedFolio).filter(x=>x&&!['divider','back','cover'].includes(x));return f.length?f[0]+' to '+f[f.length-1]:'no printed folios'};
export default function Explore({part}:{part?:string}){
 const[pages,setPages]=useState<Page[]>([]);const[err,setErr]=useState(false);const[q,setQ]=useState('');const[grp,setGrp]=useState('all');
 useEffect(()=>{loadPages().then(setPages).catch(()=>setErr(true))},[]);
 const by=useMemo(()=>{const m=new Map<string,Page[]>();for(const p of pages){(m.get(p.section)||m.set(p.section,[]).get(p.section)!).push(p)}return m},[pages]);
 const sec=part?toSec(part):undefined;
 const ql=q.trim().toLowerCase();
 if(err)return <div className="wrap n9"><div className="n9-err" role="alert">The page list could not be loaded. Check your connection and <button className="n9-btn n9-sm" onClick={()=>location.reload()}>reload</button>.</div></div>;
 if(sec){const L0=by.get(sec)||[];const L=L0.filter(p=>!ql||(p.title+' '+p.printedFolio+' '+p.pdfPage).toLowerCase().includes(ql));
  if(pages.length&&!L0.length)return <div className="wrap n9"><a className="n9-note" href="#/explore">← Encyclopedia</a><div className="n9-empty"><b>That section does not exist.</b><p>Choose one from the Encyclopedia.</p><a className="n9-btn n9-pri" href="#/explore">Back to Encyclopedia</a></div></div>;
  const i=ORDER.indexOf(sec),prev=ORDER.slice(0,i).reverse().find(s=>by.has(s)),next=ORDER.slice(i+1).find(s=>by.has(s));
  return <div className="wrap n9 en"><a className="n9-note" href="#/explore">← Encyclopedia</a>
   <header className="n9-head" style={{marginTop:10}}><div><p className="n9-eye" style={{color:col(sec)}}>{sec}</p><h1 className="n9-h1">{L0[0]?.partName||sec}</h1>
    <p className="n9-lead">{L0.length} physical PDF page{L0.length===1?'':'s'} ({runText(L0)}). Printed folios: {folios(L0)}. The PDF page number is where the page sits in the file; the folio is the number printed on it.</p></div>
    <div className="en-nav">{prev&&<a className="n9-btn n9-sm" href={'#/explore/'+toRoute(prev)}>← {prev}</a>}{next&&<a className="n9-btn n9-sm" href={'#/explore/'+toRoute(next)}>{next} →</a>}</div></header>
   <div className="n9-bar"><div className="n9-search"><Icon n="search" s={16}/><input className="n9-in" type="search" aria-label={'Search pages in '+sec} placeholder="Search page titles or numbers" value={q} onChange={e=>setQ(e.target.value)}/></div><span className="n9-note" role="status">{L.length} of {L0.length} pages</span></div>
   {!pages.length?<div className="n9-grid en-pg">{Array.from({length:12}).map((_,i)=><div key={i} className="n9-skel" style={{aspectRatio:'210/297'}}/>)}</div>
   :!L.length?<div className="n9-empty"><b>No page matches “{q}”.</b><button className="n9-btn" onClick={()=>setQ('')}>Clear search</button></div>
   :<div className="en-pg">{L.map(p=><a key={p.pdfPage} className="en-p" href={`#/book/${p.pdfPage}?folio=${encodeURIComponent(p.printedFolio)}`}><img src={thumb(p.pdfPage)} alt={`Page preview: ${p.title}`} loading="lazy"/><b>{p.title}</b><small>PDF {p.pdfPage} · folio {p.printedFolio}</small></a>)}</div>}
  </div>}
 // overview
 const grp0=GROUPS.find(g=>g.id===grp)!;
 const secs=ORDER.filter(s=>by.has(s)&&grp0.has(s));
 const hits=ql?pages.filter(p=>(p.title+' '+p.excerpt).toLowerCase().includes(ql)):[];
 return <div className="wrap n9 en"><header className="n9-head"><div><p className="n9-eye">Archive / The book</p><h1 className="n9-h1">The whole <em>encyclopedia.</em></h1>
  <p className="n9-lead">Twelve parts, six appendices, the client playbook and the front and end matter. Counts are physical PDF pages: part openers and interludes are included, so they are higher than the printed folios.</p></div>
  <aside className="n9-card en-stat"><b className="n9-mono">The book</b><p><strong>{pages.length||405}</strong> PDF pages · <strong>{pages.length?ORDER.filter(s=>by.has(s)).length:21}</strong> sections</p><a className="n9-btn n9-sm" href="#/book/1">Open the reader</a></aside></header>
  <div className="n9-bar"><div className="n9-search"><Icon n="search" s={16}/><input className="n9-in" type="search" aria-label="Search the book" placeholder="Search page titles and excerpts" value={q} onChange={e=>setQ(e.target.value)}/>{q&&<button className="n9-icon" aria-label="Clear search" onClick={()=>setQ('')}><Icon n="close" s={14}/></button>}</div></div>
  {ql?<section aria-live="polite"><p className="n9-note" role="status">{hits.length} page{hits.length===1?'':'s'} match “{q}”{hits.length>60?' (showing the first 60)':''}</p>
   {!hits.length?<div className="n9-empty"><b>Nothing in the book matches that.</b><p>Try a shorter word, or browse by section.</p><button className="n9-btn" onClick={()=>setQ('')}>Browse sections</button></div>
   :<div className="en-pg">{hits.slice(0,60).map(p=><a key={p.pdfPage} className="en-p" href={`#/book/${p.pdfPage}?folio=${encodeURIComponent(p.printedFolio)}`}><img src={thumb(p.pdfPage)} alt={`Page preview: ${p.title}`} loading="lazy"/><b>{p.title}</b><small>{p.section} · PDF {p.pdfPage} · folio {p.printedFolio}</small></a>)}</div>}</section>
  :<>
  <div className="n9-chips" role="group" aria-label="Section groups">{GROUPS.map(g=>{const n=ORDER.filter(s=>by.has(s)&&g.has(s)).length;return <button key={g.id} className="n9-chip" aria-pressed={grp===g.id} onClick={()=>setGrp(g.id)}>{g.label} <span className="n9-mono">{pages.length?n:''}</span></button>})}</div>
  {!pages.length?<div className="n9-grid">{Array.from({length:6}).map((_,i)=><div key={i} className="n9-skel" style={{height:230}}/>)}</div>
  :<div className="en-grid">{secs.map(s=>{const L=by.get(s)!;const c=L.filter(p=>p.kind==='content');const pick=(c.length?c:L);const th=[pick[0],pick[Math.floor(pick.length/2)],pick[pick.length-1]].filter((p,i,a)=>a.findIndex(x=>x.pdfPage===p.pdfPage)===i);
   return <a key={s} className="n9-card en-sec" href={'#/explore/'+toRoute(s)} style={{['--tc' as any]:col(s)}}>
    <div className="en-col" aria-hidden="true">{th.map((p,i)=><img key={p.pdfPage} src={thumb(p.pdfPage)} alt="" loading="lazy" style={{transform:`translateX(${i*22}px) rotate(${(i-1)*3}deg)`,zIndex:i}}/>)}</div>
    <div className="en-body"><span className="n9-tag" style={{color:`color-mix(in srgb,${col(s)} 45%,var(--text-primary))`}}>{s}</span><h3>{L[0].partName||s}</h3><p className="n9-mono">{L.length} page{L.length===1?'':'s'} · {runText(L)}</p><p className="n9-note">Printed {folios(L)}</p></div></a>})}</div>}
  </>}
 </div>}
