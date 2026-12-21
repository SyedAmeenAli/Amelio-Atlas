import {useState} from 'react';import {A,col,thumb} from '../lib/data';
export default function Tasks(){const[q,setQ]=useState('');const[p,setP]=useState('');
 const L=A.tasks.filter(t=>(!p||t.part===p)&&t.task.toLowerCase().includes(q.toLowerCase()));const parts=[...new Set(A.tasks.map(t=>t.part))];
 return <div className="wrap"><div className="kicker">Task finder</div><h1 className="h-page">What are you trying to do?</h1><p className="lead">The book’s 63-job Task finder, now live. Each job opens the original page. Folios were mapped to physical PDF pages automatically; all 63 resolved.</p>
  <div className="row" style={{margin:'18px 0'}}><input className="in" style={{maxWidth:360}} placeholder="Filter tasks…" aria-label="Filter tasks" value={q} onChange={e=>setQ(e.target.value)}/>
   <button className={'chip'+(!p?' on':'')} onClick={()=>setP('')}>All</button>{parts.map(x=><button key={x} className={'chip'+(p===x?' on':'')} onClick={()=>setP(x)}>{x}</button>)}</div>
  <div className="grid g3">{L.map(t=><a key={t.task} className="card" href={`#/book/${t.pdfPage}`} style={{textDecoration:'none',display:'grid',gridTemplateColumns:'64px 1fr',gap:12,borderLeft:`5px solid ${col('Part '+t.part)}`}}>
   <img src={thumb(t.pdfPage)} alt="" loading="lazy" style={{width:64,borderRadius:4,border:'1px solid var(--bd)'}}/><div><b>{t.task}</b><div className="note">Part {t.part} · folio {t.folio} · PDF p.{t.pdfPage}</div></div></a>)}</div>
  {!L.length&&<p className="note">No matching task.</p>}</div>}
