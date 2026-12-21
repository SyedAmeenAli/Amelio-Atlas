import {useEffect,useMemo,useRef,useState} from 'react';
import {comp,pageHtml,Theme,Block} from '../lib/uiKit';
import {SECTION_IDS,blankProps} from '../lib/siteKit';
import {SECINFO} from '../lib/sectionInfo';
const HEROES=['split','full','minimal','typographic','wordmark','editorial','circular','orbit','gallery','collage'];
const GROUPS:[string,string[]][]=[['Navigation',['announcement','nav','megamenu']],['Opening',['hero']],['Explain',['about','features','showcase','process']],['Proof',['logos','stats','testimonials','work','case','team']],['Decide',['pricing','compare','faq']],['Act and close',['cta','contact','footer']]];
const blk=(c:string,p:Record<string,any>):Block=>({id:1,c,p,pad:'md',bg:'none'});
function Fit({label,w,h,title,doc}:{label:string;w:number;h:number;title:string;doc:string}){const r=useRef<HTMLDivElement>(null);const[k,setK]=useState(.4);useEffect(()=>{const f=()=>{if(r.current)setK(Math.min(1,r.current.clientWidth/w))};f();const o=new ResizeObserver(f);if(r.current)o.observe(r.current);return()=>o.disconnect()},[w]);
 return <div><div className="note" style={{fontWeight:700}}>{label}</div><div ref={r} style={{width:w<500?Math.min(280,w):'100%',height:h*k,overflow:'hidden',border:'1px solid var(--bd)',borderRadius:8,background:'#fff',position:'relative'}}><iframe title={title} sandbox="allow-same-origin" style={{position:'absolute',left:0,top:0,width:w,height:h,border:0,transform:`scale(${w<500?Math.min(280,w)/w:k})`,transformOrigin:'0 0'}} srcDoc={doc}/></div></div>}
export default function SectionLibrary({th,onAdd}:{th:Theme;onAdd:(c:string,mode:'example'|'blank',extra?:object)=>void}){
 const[q,setQ]=useState('');const[g,setG]=useState('All');const[cur,setCur]=useState('hero');const[hl,setHl]=useState('split');
 const ids=useMemo(()=>SECTION_IDS.filter(i=>SECINFO[i]&&comp(i)),[]);
 const list=ids.filter(i=>(g==='All'||GROUPS.find(([n])=>n===g)?.[1].includes(i))&&(!q||(comp(i).name+' '+SECINFO[i].purpose).toLowerCase().includes(q.toLowerCase())));
 const c=comp(cur),info=SECINFO[cur];const ex=cur==='hero'?{...c.def,layout:hl,cta:'Start',cta2:'',level:'h2'}:c.def;
 const bl={...blankProps(c),...(cur==='hero'?{layout:hl}:{})};
 const view=(label:string,w:number,b:Block,wire:boolean)=><Fit key={label} label={label} w={w} h={w<500?560:460} title={cur+' '+label} doc={pageHtml([b],th,false,'',{wire})}/>;
 const rows:[string,string][]=[['Purpose',info.purpose],['Copy',info.copy],['Hierarchy',info.hierarchy],['Type',info.type],['Grid and spacing',info.grid],['Image direction',info.image],['Interaction',info.interaction],['On a phone',info.mobile]];
 return <div style={{display:'grid',gap:8}} data-section-library>
  <input className="in" aria-label="Search sections" placeholder="Search sections" value={q} onChange={e=>setQ(e.target.value)}/>
  <div className="row" style={{gap:4,flexWrap:'wrap'}} role="group" aria-label="Section groups">{['All',...GROUPS.map(([n])=>n)].map(n=><button key={n} className={'chip'+(g===n?' on':'')} aria-pressed={g===n} onClick={()=>setG(n)}>{n}</button>)}</div>
  <div className="lst" aria-label="Sections">{list.map(i=><button key={i} aria-pressed={cur===i} onClick={()=>setCur(i)} style={{outline:cur===i?'2px solid var(--ac,#2448C8)':undefined}}><span>{comp(i).name}</span></button>)}{!list.length&&<div className="note">No section matches.</div>}</div>
  <div style={{display:'grid',gap:8,borderTop:'1px solid var(--bd)',paddingTop:8}}>
   <b>{c.name}</b>
   {cur==='hero'&&<div className="row" style={{gap:4,flexWrap:'wrap'}} role="group" aria-label="Hero compositions">{HEROES.map(h=><button key={h} className={'chip'+(hl===h?' on':'')} aria-pressed={hl===h} onClick={()=>setHl(h)}>{h}</button>)}</div>}
   <div className="row" style={{gap:6}}><button className="chip" onClick={()=>onAdd(cur,'example',cur==='hero'?{layout:hl,title:'A clear headline for this page.',cta:'@primary',cta2:'@secondary'}:undefined)}>Add filled example</button><button className="chip" onClick={()=>onAdd(cur,'blank',cur==='hero'?{layout:hl}:undefined)}>Add blank</button></div>
   {view('Wireframe (blank)',1100,blk(cur,bl),true)}{view('Filled example',1100,blk(cur,ex),false)}{view('Phone (393 px)',393,blk(cur,ex),false)}
   <dl style={{margin:0,display:'grid',gap:6}}>{rows.map(([k,v])=><div key={k}><dt style={{font:'700 12px var(--body)'}}>{k}</dt><dd style={{margin:0,font:'13px var(--body)'}}>{v}</dd></div>)}<div><dt style={{font:'700 12px var(--body)'}}>Why it works</dt><dd style={{margin:0,font:'13px var(--body)'}}>{c.why}</dd></div><div><dt style={{font:'700 12px var(--body)'}}>Accessibility</dt><dd style={{margin:0,font:'13px var(--body)'}}>{c.a11y}</dd></div></dl>
  </div></div>}
