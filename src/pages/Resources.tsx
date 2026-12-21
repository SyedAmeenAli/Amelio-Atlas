import {useEffect,useState} from 'react';import {A,setStore} from '../lib/data';import {useStore} from '../lib/useStore';
export default function Resources({q:q0}:{q:string}){
 const[q,setQ]=useState(q0);const[t,setT]=useState('');const[s,setS]=useState('');const st=useStore();useEffect(()=>setQ(q0),[q0]);
 const types=[...new Set(A.resources.map(r=>r.type))];
 const L=A.resources.filter(r=>(!t||r.type===t)&&(!s||(s==='ok'?r.status.startsWith('reach')||r.status.startsWith('checked'):r.status.startsWith('unver')||r.status.startsWith('unreach')))&&(r.name+r.description+r.category+r.study).toLowerCase().includes(q.toLowerCase()));
 return <div className="wrap"><div className="kicker">Resources</div><h1 className="h-page">Websites, repositories and references</h1>
  <p className="lead">{A.resources.length} records imported from Appendix A, Appendix C and the Appendix F research library. Status shows what was actually checked; “unverified” means the entry came from your brief and no official source was confirmed.</p>
  <div className="row" style={{margin:'18px 0'}}><input className="in" style={{maxWidth:340}} placeholder="Filter…" aria-label="Filter resources" value={q} onChange={e=>setQ(e.target.value)}/>
   <button className={'chip'+(!t?' on':'')} onClick={()=>setT('')}>All types</button>{types.map(x=><button key={x} className={'chip'+(t===x?' on':'')} onClick={()=>setT(x)}>{x}</button>)}
   <span className="note">status:</span><button className={'chip'+(s===''?' on':'')} onClick={()=>setS('')}>any</button><button className={'chip'+(s==='ok'?' on':'')} onClick={()=>setS('ok')}>reachable / checked</button><button className={'chip'+(s==='no'?' on':'')} onClick={()=>setS('no')}>unverified / unreachable</button></div>
  <p className="note">{L.length} shown</p>
  <div className="grid g3">{L.map(r=>{const bm=st.resBookmarks.includes(r.id);return <article key={r.id} className="card" style={{display:'flex',flexDirection:'column',gap:6}}>
   <div className="row" style={{justifyContent:'space-between'}}><span className="tag" style={{['--tc' as any]:r.type==='repository'?'#1F9D63':r.type==='website'?'#2448C8':'#874332'}}>{r.type}</span><button className="chip" aria-pressed={bm} onClick={()=>setStore({resBookmarks:bm?st.resBookmarks.filter(x=>x!==r.id):[...st.resBookmarks,r.id]})}>{bm?'★':'☆'}</button></div>
   <h3 style={{fontSize:19}}>{r.name}</h3><div className="note">{r.category}</div><p style={{margin:0,fontSize:13.5,flex:1}}>{r.description}</p>
   {r.study&&r.study!==r.description&&<p className="note" style={{margin:0}}>Study: {r.study}</p>}
   <div className="note">Status: {r.status}{r.checked?` · ${r.checked}`:''}</div>
   <div className="row">{r.url?<a className="btn ghost" href={r.url} target="_blank" rel="noreferrer noopener">Open source ↗</a>:<span className="note">No URL supplied</span>}{r.pdfPage&&<a className="chip" style={{textDecoration:'none'}} href={`#/book/${r.pdfPage}`}>Book p.{r.pdfPage}</a>}</div></article>})}</div></div>}
