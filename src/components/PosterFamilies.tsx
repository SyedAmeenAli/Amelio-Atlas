import {ReactNode,useEffect,useMemo,useState} from 'react';import {loadFont} from '../lib/pack';
import {FAMILIES,FAMILY_GROUPS,buildFamily} from '../lib/posterFamilies';
import {Page} from '../lib/posterTemplates';
export default function PosterFamilies({W,H,onApply,thumb}:{W:number;H:number;onApply:(id:string,filled:boolean)=>void;thumb:(p:Page,label:string)=>ReactNode}){
 const[g,setG]=useState<string>('All');const[q,setQ]=useState('');const[cur,setCur]=useState('swiss');
 const list=FAMILIES.filter(f=>(g==='All'||f.group===g)&&(!q||(f.name+' '+f.purpose+' '+f.audience).toLowerCase().includes(q.toLowerCase())));
 const f=FAMILIES.find(x=>x.id===cur)!;
 const filled=useMemo(()=>buildFamily(f,W,H,true)[0],[f,W,H]);const blank=useMemo(()=>buildFamily(f,W,H,false)[0],[f,W,H]);
 const[,setV]=useState(0);useEffect(()=>{let on=true;const fs=[...new Set([...filled.objs,...blank.objs].filter(o=>o.k==='text').map(o=>o.font))];Promise.all(fs.map(loadFont)).then(()=>on&&setV(v=>v+1));return()=>{on=false}},[filled,blank]);
 const rows:[string,string][]=[['Purpose',f.purpose],['Audience',f.audience],['Type hierarchy',f.hierarchy],['Grid and margins',f.grid],['Font pairing',f.pairing],['Palette',f.palette],['Image direction',f.image],['Composition',f.composition],['Print and digital',f.print],['Common mistakes',f.mistakes],['Alternatives',f.alternatives]];
 return <div style={{display:'grid',gap:8}} data-poster-families>
  <div className="note">Original layouts inspired by design traditions. Nothing is copied from an existing poster. Applying one replaces the pages (Ctrl+Z undoes it).</div>
  <input className="in" aria-label="Search families" placeholder="Search families" value={q} onChange={e=>setQ(e.target.value)}/>
  <div className="row" style={{flexWrap:'wrap',gap:4}}>{['All',...FAMILY_GROUPS].map(x=><button key={x} className={'chip'+(g===x?' on':'')} aria-pressed={g===x} onClick={()=>setG(x)}>{x}</button>)}</div>
  <div className="lst" aria-label="Poster families">{list.map(x=><button key={x.id} aria-pressed={cur===x.id} onClick={()=>setCur(x.id)}><span>{x.name}</span></button>)}{!list.length&&<div className="note">No family matches.</div>}</div>
  <div style={{display:'grid',gap:8,borderTop:'1px solid var(--bd)',paddingTop:8}}><b>{f.name}</b>
   <div className="row" style={{alignItems:'flex-start',gap:8}}><div>{thumb(blank,'Blank grid')}</div><div>{thumb(filled,'Filled example')}</div></div>
   <div className="row"><button className="chip" onClick={()=>onApply(f.id,true)}>Use filled example</button><button className="chip" onClick={()=>onApply(f.id,false)}>Use blank grid</button></div>
   <dl style={{margin:0,display:'grid',gap:5}}>{rows.map(([k,v])=><div key={k}><dt style={{font:'700 12px var(--body)'}}>{k}</dt><dd style={{margin:0,font:'13px var(--body)'}}>{v}</dd></div>)}</dl></div></div>}
