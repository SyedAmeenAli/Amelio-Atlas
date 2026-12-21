import React,{useMemo,useState} from 'react';
import {TEMPLATES} from '../lib/posterTemplates';import {PALS} from '../lib/posterData';
import {TPLS} from '../lib/uiTemplates';import {comp} from '../lib/uiKit';
import {STARTERS} from '../lib/siteTemplates';
import {LOGO,BOARD,SHAPE} from '../lib/startConfigs';
import {setIntent,setOrigin} from '../lib/startIntent';
// Templates: every starting point the studios already ship, in one place. "Use" opens the studio with that template loaded, exactly like its own start screen.
type T={key:string;studio:string;route:string;id:string;name:string;note:string;tag:string;prev:()=>React.ReactElement|null};
const PAL=PALS[Object.keys(PALS)[0]];
function PosterPrev({id}:{id:string}){
 const page=useMemo(()=>TEMPLATES.find(t=>t.id===id)!.build(1080,1350,PAL)[0],[id]);const W=1080,H=1350;
 return <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Simplified preview of the layout" style={{width:'100%',display:'block',background:page.bg.c1}}>
  <rect width={W} height={H} fill={page.bg.c1}/>
  {page.objs.map(o=>{if(o.k==='rect')return <rect key={o.id} x={o.x} y={o.y} width={o.w} height={o.h} rx={o.r} fill={o.fill} opacity={o.op} stroke={o.stroke==='none'?undefined:o.stroke} strokeWidth={o.sw}/>;
   if(o.k==='ellipse')return <ellipse key={o.id} cx={o.x+o.w/2} cy={o.y+o.h/2} rx={o.w/2} ry={o.h/2} fill={o.fill} opacity={o.op}/>;
   if(o.k==='image')return <rect key={o.id} x={o.x} y={o.y} width={o.w} height={o.h} rx={o.r} fill="#9a948a" opacity={.55}/>;
   const lines=(o.up?o.t.toUpperCase():o.t).split('\n').slice(0,6);const ax=o.al==='center'?o.x+o.w/2:o.al==='right'?o.x+o.w:o.x;
   return <text key={o.id} x={ax} y={o.y} fill={o.fill} opacity={o.op} fontSize={o.fs} fontWeight={o.fw} textAnchor={o.al==='center'?'middle':o.al==='right'?'end':'start'} fontFamily="Geist,system-ui,sans-serif">{lines.map((l,i)=><tspan key={i} x={ax} dy={i===0?o.fs*.85:o.fs*o.lh}>{l.slice(0,40)}</tspan>)}</text>})}
 </svg>}
function StackPrev({names}:{names:string[]}){
 return <div className="tstack" role="img" aria-label={'Sections from top: '+names.join(', ')}>{names.slice(0,9).map((n,i)=><span key={i}>{n}</span>)}{names.length>9&&<span>+{names.length-9} more</span>}</div>}
const ALL:T[]=[
 ...TEMPLATES.map(t=>({key:'p:'+t.id,studio:'Poster',route:'/poster',id:t.id,name:t.name,note:t.desc,tag:t.id==='carousel'?'5 pages':'1 page',prev:()=><PosterPrev id={t.id}/>})),
 ...TPLS.map(t=>{const names=t.build().map(b=>comp(b.c)?.name||b.c);return{key:'u:'+t.id,studio:'UI / UX',route:'/uibuilder',id:t.id,name:t.name,note:t.note,tag:t.dark?'dark · '+t.vp:t.vp,prev:()=><StackPrev names={names}/>}}),
 ...STARTERS.filter(t=>t.id!=='blank').map(t=>{const s=t.build();const names=s.pages.map(p=>p.name);return{key:'w:'+t.id,studio:'Website',route:'/website',id:t.id,name:t.name,note:t.note,tag:s.pages.length+' pages',prev:()=><StackPrev names={names}/>}}),
 ...LOGO.samples.map(t=>({key:'l:'+t.id,studio:'Logo',route:'/logo',id:t.id,name:t.title,note:t.note,tag:t.tag||'',prev:()=>null})),
 ...BOARD.samples.map(t=>({key:'b:'+t.id,studio:'Whiteboard',route:'/board',id:t.id,name:t.title,note:t.note,tag:t.tag||'',prev:()=>null})),
 ...SHAPE.samples.map(t=>({key:'s:'+t.id,studio:'Shape',route:'/shape',id:t.id,name:t.title,note:t.note,tag:t.tag||'',prev:()=>null}))];
const STUDIOS=['All',...new Set(ALL.map(t=>t.studio))];
const hue=(s:string)=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%360;return h};
export default function Templates(){
 const[st,setSt]=useState('All');const[q,setQ]=useState('');
 const list=ALL.filter(t=>(st==='All'||t.studio===st)&&(!q.trim()||(t.name+' '+t.note+' '+t.studio).toLowerCase().includes(q.trim().toLowerCase())));
 const use=(t:T)=>{setIntent({kind:'sample',id:t.id});setOrigin({to:'/templates',label:'Templates'});location.hash='#'+t.route};
 const count=(s:string)=>ALL.filter(t=>t.studio===s).length;
 return <div className="wrap">
  <div className="eh"><div><div className="kicker">Create · starting points</div><h1 className="h-page">Studio <em>Templates.</em></h1><p className="lead">Every ready-made layout the studios ship, in one place. Pick one and the studio opens with it loaded, ready to edit.</p></div>
   <aside className="eh-side card"><b>How it works</b><p className="note" style={{margin:'6px 0 0'}}>These are the same starting points as each studio’s start screen. Nothing is uploaded; edits stay in your browser. “← Back to Templates” returns you here.</p></aside></div>
  <div className="row" style={{margin:'20px 0 8px'}}><label className="sr-only" htmlFor="tq">Search templates</label><input id="tq" type="search" value={q} placeholder="Search templates" onChange={e=>setQ(e.target.value)} style={{minWidth:220,flex:'0 1 320px',font:'500 14px var(--sans)',padding:'9px 12px',border:'1px solid var(--bd)',borderRadius:10,background:'var(--card)',color:'var(--fg)'}}/></div>
  <div className="row chips" role="group" aria-label="Filter by studio" style={{margin:'8px 0 18px'}}>{STUDIOS.map(s=><button key={s} className={'chip'+(st===s?' on':'')} aria-pressed={st===s} onClick={()=>setSt(s)}>{s}{s!=='All'&&<span className="note" style={{margin:'0 0 0 6px'}}>{count(s)}</span>}</button>)}</div>
  <p className="note" role="status" aria-live="polite">{list.length} of {ALL.length} templates</p>
  {list.length===0&&<div className="card" style={{maxWidth:520}}><b>No templates match “{q}”.</b><p className="note" style={{margin:'6px 0 0'}}>Try a studio name such as poster or website, or clear the search.</p><button className="chip" onClick={()=>{setQ('');setSt('All')}}>Clear filters</button></div>}
  <div className="tgrid">{list.map(t=><article key={t.key} className="tcard">
   <div className="tprev">{t.studio==='Poster'?t.prev():t.studio==='UI / UX'||t.studio==='Website'?<div className="tprev-s">{t.prev()}</div>:<div className="tprev-g" style={{background:`linear-gradient(135deg,hsl(${hue(t.id+t.studio)} 45% 70%),hsl(${(hue(t.id+t.studio)+40)%360} 50% 42%))`}} aria-hidden>{t.name.slice(0,2)}</div>}</div>
   <div className="tb"><span className="tag o">{t.studio}{t.tag?' · '+t.tag:''}</span><h3>{t.name}</h3><p className="note" style={{margin:'2px 0 10px'}}>{t.note}</p><button className="btn" onClick={()=>use(t)} aria-label={`Use the ${t.name} template in ${t.studio}`}>Use this template</button></div></article>)}</div>
  <p className="note" style={{marginTop:20}}>Poster previews are simplified drawings of the real layout. UI and website previews list the sections in order. Logo, whiteboard and shape starters have no preview here; they open straight into the editor.</p>
 </div>}
