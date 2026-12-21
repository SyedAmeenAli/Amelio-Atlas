import {useMemo,useRef} from 'react';
import type {Theme} from '../lib/uiKit';
import type {Cmp,FrameD} from '../lib/uiProjects';
import {blockName} from '../lib/uiRender';
import UiThumb,{vpDims} from './UiThumb';
type Pos=Record<number,{x:number;y:number}>;
type P={frames:FrameD[];comps:Cmp[];theme:Theme;startId:number;activeId:number;pos:Pos;setPos:(p:Pos)=>void;onOpen:(id:number)=>void;onStart:(id:number)=>void};
const NW=200,TH=190,CW=290,RH=290;
/** The flow map: one node per screen, one arrow per prototype link. Drag a node to move it. */
export default function UiFlow({frames,comps,theme,startId,activeId,pos,setPos,onOpen,onStart}:P){
 const drag=useRef<{id:number;sx:number;sy:number;ox:number;oy:number}|null>(null);
 const{depth,reach}=useMemo(()=>{const d=new Map<number,number>([[startId,0]]);const q=[startId];const ids=new Set(frames.map(f=>f.id));while(q.length){const c=q.shift()!;const f=frames.find(x=>x.id===c);f?.blocks.forEach(b=>{if(b.go&&ids.has(b.go)&&!d.has(b.go)){d.set(b.go,d.get(c)!+1);q.push(b.go)}})}return{depth:d,reach:new Set(d.keys())}},[frames,startId]);
 const auto=useMemo(()=>{const o:Pos={};const rows=new Map<number,number>();let lost=0;frames.forEach(f=>{if(reach.has(f.id)){const c=depth.get(f.id)!;const r=rows.get(c)||0;rows.set(c,r+1);o[f.id]={x:30+c*CW,y:30+r*RH}}else{o[f.id]={x:30+(lost++)*CW,y:30+(Math.max(0,...rows.values())+0)*RH+RH*0.2}}});return o},[frames,depth,reach]);
 const at=(id:number)=>pos[id]||auto[id]||{x:30,y:30};
 const size=(f:FrameD)=>{const d=vpDims(f.vp,f.cw,f.ch);const w=Math.min(NW,Math.round(TH*d.w/d.h));return{w,h:TH}};
 const W=Math.max(600,...frames.map(f=>at(f.id).x+NW+60)),H=Math.max(360,...frames.map(f=>at(f.id).y+TH+80));
 const edges=frames.flatMap(f=>f.blocks.filter(b=>b.go&&frames.some(t=>t.id===b.go)).map(b=>({k:f.id+'-'+b.id,from:f.id,to:b.go!,label:blockName(b)})));
 const down=(e:React.PointerEvent,id:number)=>{if((e.target as HTMLElement).closest('button'))return;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);const p=at(id);drag.current={id,sx:e.clientX,sy:e.clientY,ox:p.x,oy:p.y}};
 const move=(e:React.PointerEvent)=>{const d=drag.current;if(!d)return;setPos({...pos,...Object.fromEntries(frames.filter(f=>!pos[f.id]).map(f=>[f.id,auto[f.id]])),[d.id]:{x:Math.max(0,d.ox+e.clientX-d.sx),y:Math.max(0,d.oy+e.clientY-d.sy)}})};
 const up=()=>{drag.current=null};
 return <div className="uis-flow" role="region" aria-label="Flow map">
  <div className="uis-flow-in" style={{width:W,height:H}}>
   <svg width={W} height={H} aria-hidden><defs><marker id="uf-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>
    {edges.map(e=>{const a=frames.find(f=>f.id===e.from)!,b=frames.find(f=>f.id===e.to)!;const pa=at(a.id),pb=at(b.id),sa=size(a),sb=size(b);const x1=pa.x+sa.w,y1=pa.y+44+sa.h/2,x2=pb.x,y2=pb.y+44+sb.h/2;const fwd=x2>x1+20;const c=fwd?60:90;const d=fwd?`M${x1} ${y1}C${x1+c} ${y1},${x2-c} ${y2},${x2} ${y2}`:`M${x1} ${y1}C${x1+c} ${y1-70},${x2-c} ${y2-70},${x2} ${y2}`;return <g key={e.k}><path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" markerEnd="url(#uf-ar)"/><text x={(x1+x2)/2} y={(y1+y2)/2-(fwd?6:44)} textAnchor="middle" className="uis-fl">{e.label}</text></g>})}
   </svg>
   {frames.map((f,i)=>{const p=at(f.id);const s=size(f);const out=f.blocks.filter(b=>b.go).length;const lost=!reach.has(f.id);const dead=!out&&frames.length>1;return <div key={f.id} className={'uis-node'+(f.id===activeId?' on':'')+(lost?' lost':'')} style={{left:p.x,top:p.y,width:Math.max(s.w,150)}} onPointerDown={e=>down(e,f.id)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
    <div className="uis-nh"><b>{i+1}. {f.name}</b>{f.id===startId&&<em className="st">Start</em>}</div>
    <div className="uis-nt"><UiThumb lazy={false} blocks={f.blocks} comps={comps} theme={theme} al={f.al} vp={f.vp} cw={f.cw} ch={f.ch} width={s.w} height={s.h} label={'Preview of '+f.name}/></div>
    <div className="uis-nf"><small>{lost?'Cannot be reached from start':dead?'Dead end: no links out':out+' link'+(out===1?'':'s')+' out'}</small><span><button className="tv-b sm" onClick={()=>onOpen(f.id)}>Open</button>{f.id!==startId&&<button className="tv-b sm" onClick={()=>onStart(f.id)}>Set as start</button>}</span></div></div>})}
  </div></div>}
