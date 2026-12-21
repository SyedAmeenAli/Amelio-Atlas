import {useState} from 'react';
import {CATS,GOALS,PAGES,DIRS,PageKey,WIn,defaults,warnings,buildSite,REPLACE_LIST} from '../lib/siteWizard';
import {Site} from '../lib/siteTemplates';
const STEPS=['Category','Goal','Pages','Look','Review'];
export default function SiteWizard({onCreate}:{onCreate:(s:Site)=>void}){
 const[step,setStep]=useState(0);const[w,setW]=useState<WIn>(defaults('studio'));const[picked,setPicked]=useState(false);
 const cat=CATS.find(c=>c.k===w.cat)!;const warn=warnings(w);
 const toggle=(k:PageKey)=>{if(k==='home')return;setW(x=>({...x,pages:x.pages.includes(k)?x.pages.filter(p=>p!==k):[...x.pages,k]}))};
 const pickCat=(k:string)=>{setW(defaults(k));setPicked(true)};
 const order=PAGES.map(p=>p.k).filter(k=>k==='home'||w.pages.includes(k));
 return <div style={{display:'grid',gap:10}} data-site-wizard>
  <ol className="row" style={{gap:6,listStyle:'none',padding:0,margin:0,flexWrap:'wrap'}} aria-label="Wizard steps">{STEPS.map((s,i)=><li key={s}><button className={'chip'+(i===step?' on':'')} aria-current={i===step?'step':undefined} onClick={()=>setStep(i)}>{i+1}. {s}</button></li>)}</ol>
  {step===0&&<div style={{display:'grid',gap:6}}><b>What kind of site is it?</b><div className="lst" role="radiogroup" aria-label="Site category">{CATS.map(c=><button key={c.k} role="radio" aria-checked={w.cat===c.k&&picked} aria-pressed={w.cat===c.k&&picked} onClick={()=>pickCat(c.k)} style={{outline:w.cat===c.k&&picked?'2px solid var(--ac,#2448C8)':undefined}}><span>{c.name}</span><span className="note">{c.note}</span></button>)}</div></div>}
  {step===1&&<div style={{display:'grid',gap:6}}><b>What should a visitor do?</b><div className="note">Pick one main goal. Every page's main button will lead towards it.</div><div className="lst" role="radiogroup" aria-label="Business goal">{GOALS.map(g=><button key={g.k} role="radio" aria-checked={w.goal===g.k} aria-pressed={w.goal===g.k} onClick={()=>setW(x=>({...x,goal:g.k}))} style={{outline:w.goal===g.k?'2px solid var(--ac,#2448C8)':undefined}}><span>{g.name}{g.k===cat.goal?' (usual for '+cat.name+')':''}</span><span className="note">{g.note}</span></button>)}</div></div>}
  {step===2&&<div style={{display:'grid',gap:6}}><b>Which pages does it need?</b><div className="note">Not every site needs every page. Each page costs time to write and keep current, so start small.</div>
   {PAGES.map(p=><label key={p.k} className="row" style={{gap:8,alignItems:'flex-start',opacity:p.k==='home'?.7:1}}><input type="checkbox" aria-label={'Include '+p.name} checked={p.k==='home'||w.pages.includes(p.k)} disabled={p.k==='home'} onChange={()=>toggle(p.k)}/><span><b style={{fontSize:13}}>{p.name}</b><br/><span className="note">{p.why} {p.skip}</span></span></label>)}</div>}
  {step===3&&<div style={{display:'grid',gap:6}}><b>Choose a visual direction</b><div className="note">A starting point for type, colour, corners and the hero. You can change all of it in the Theme tab.</div><div className="lst" role="radiogroup" aria-label="Visual direction">{DIRS.map(d=><button key={d.k} role="radio" aria-checked={w.dir===d.k} aria-pressed={w.dir===d.k} onClick={()=>setW(x=>({...x,dir:d.k}))} style={{outline:w.dir===d.k?'2px solid var(--ac,#2448C8)':undefined}}><span style={{display:'flex',gap:8,alignItems:'center'}}><span aria-hidden style={{width:18,height:18,borderRadius:d.r>12?'50%':4,background:d.acc,border:'1px solid #0003',flex:'none'}}/>{d.name}</span><span className="note">{d.note}</span></button>)}</div></div>}
  {step===4&&<div style={{display:'grid',gap:8}}><b>Review</b>
   <label className="f">Site name<input className="in" aria-label="Wizard site name" value={w.name} onChange={e=>setW(x=>({...x,name:e.target.value}))}/></label>
   <div className="note"><b>{cat.name}</b> · goal: <b>{GOALS.find(g=>g.k===w.goal)!.name}</b> · look: <b>{DIRS.find(d=>d.k===w.dir)!.name}</b></div>
   <div className="note">Pages: {order.map(k=>PAGES.find(p=>p.k===k)!.name).join(', ')}</div>
   <div className="note" style={{margin:0}}><b>Sample copy for {cat.name}.</b> Written for this kind of site, but all of it is invented. Replace before publishing:<ul style={{margin:'4px 0 0',paddingLeft:18}}>{REPLACE_LIST.map(t=><li key={t}>{t}</li>)}</ul></div>
   {warn.map(t=><div key={t} className="note" role="status" style={{color:'#B42318'}}>⚠ {t}</div>)}
   <button className="btn" onClick={()=>onCreate(buildSite(w))}>Create this site</button>
   <div className="note">This replaces the current site (Ctrl+Z undoes it). Copy and sections are placeholders for you to edit.</div></div>}
  <div className="row" style={{gap:6}}><button className="chip" disabled={step===0} onClick={()=>setStep(step-1)}>Back</button><button className="chip" disabled={step===STEPS.length-1||(step===0&&!picked)} onClick={()=>setStep(step+1)}>Next</button></div>
 </div>}
