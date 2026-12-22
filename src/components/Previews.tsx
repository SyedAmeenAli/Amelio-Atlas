import {useEffect,useMemo,useRef,useState} from 'react';
import type {Page} from '../lib/posterTemplates';
import type {Doc,O as BO} from '../pages/Whiteboard';
import {edgePt} from '../pages/Whiteboard';
import {thumbSvg,dataUrl} from '../lib/shapeProjects';
import type {SDoc} from '../lib/shapeProjects';
// Real previews drawn from the documents themselves (never stock images, never initials on a gradient).
/** Mounts children only after the element is near the viewport, so a page of thumbnails stays light. */
export function Lazy({children,h,className,style}:{children:()=>React.ReactNode;h?:number;className?:string;style?:React.CSSProperties}){
 const ref=useRef<HTMLDivElement>(null);const[on,set]=useState(false);
 useEffect(()=>{const el=ref.current;if(!el)return;if(typeof IntersectionObserver==='undefined'){set(true);return}const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){set(true);io.disconnect()}},{rootMargin:'300px'});io.observe(el);return()=>io.disconnect()},[]);
 return <div ref={ref} className={className} style={{minHeight:on?undefined:h,...style}}>{on?children():<div className="n9-skel" style={{width:'100%',height:h||120}}/>}</div>}
export function PosterPage({page,W,H,label}:{page:Page;W:number;H:number;label:string}){
 return <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} style={{width:'100%',height:'100%',display:'block',background:page.bg.c1}} preserveAspectRatio="xMidYMid meet">
  <rect width={W} height={H} fill={page.bg.c1}/>
  {page.objs.map(o=>{if(o.k==='rect')return <rect key={o.id} x={o.x} y={o.y} width={o.w} height={o.h} rx={o.r} fill={o.fill} opacity={o.op} stroke={o.stroke==='none'?undefined:o.stroke} strokeWidth={o.sw}/>;
   if(o.k==='ellipse')return <ellipse key={o.id} cx={o.x+o.w/2} cy={o.y+o.h/2} rx={o.w/2} ry={o.h/2} fill={o.fill} opacity={o.op}/>;
   if(o.k==='image'&&o.src&&o.src.length<2e6)return <image key={o.id} href={o.src} x={o.x} y={o.y} width={o.w} height={o.h} opacity={o.op} preserveAspectRatio={o.fit==='contain'?'xMidYMid meet':'xMidYMid slice'}/>;
   if(o.k==='image')return <rect key={o.id} x={o.x} y={o.y} width={o.w} height={o.h} rx={o.r} fill="#9a948a" opacity={.55}/>;
   if(o.k==='poly')return null;
   const lines=(o.up?o.t.toUpperCase():o.t).split('\n').slice(0,6);const ax=o.al==='center'?o.x+o.w/2:o.al==='right'?o.x+o.w:o.x;
   return <text key={o.id} x={ax} y={o.y} fill={o.fill} opacity={o.op} fontSize={o.fs} fontWeight={o.fw} textAnchor={o.al==='center'?'middle':o.al==='right'?'end':'start'} fontFamily="Archivo,system-ui,sans-serif">{lines.map((l,i)=><tspan key={i} x={ax} dy={i===0?o.fs*.85:o.fs*o.lh}>{l.slice(0,44)}</tspan>)}</text>})}
 </svg>}
const wrapT=(t:string,w:number,fs:number)=>{const per=Math.max(3,Math.floor(w/(fs*.55)));const out:string[]=[];for(const para of (t||'').split('\n')){let line='';for(const word of para.split(' ')){if((line+' '+word).trim().length>per&&line){out.push(line);line=word}else line=(line+' '+word).trim()}out.push(line)}return out};
const INK='#1c1b19';
export function BoardPreview({doc,label,pad=40}:{doc:Doc;label:string;pad?:number}){
 const b=useMemo(()=>{if(!doc.objs.length)return{x:0,y:0,w:400,h:300};let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const o of doc.objs){x0=Math.min(x0,o.x);y0=Math.min(y0,o.y);x1=Math.max(x1,o.x+o.w);y1=Math.max(y1,o.y+o.h)}return{x:x0-pad,y:y0-pad,w:x1-x0+pad*2,h:y1-y0+pad*2}},[doc,pad]);
 const byId=new Map(doc.objs.map(o=>[o.id,o]));const mid=(o:BO)=>[o.x+o.w/2,o.y+o.h/2] as [number,number];
 const body=(o:BO)=>{const fs=o.k==='text'?22:o.k==='frame'?16:o.k==='diamond'?14:15;const lines=wrapT(o.t,o.w-16,fs).slice(0,o.k==='sticky'?5:4);
  const top=o.k==='frame'||o.k==='sticky';const y0=top?o.y+fs+8:o.y+o.h/2-(lines.length-1)*fs*.6+fs*.35;
  return <text x={top?o.x+10:o.x+o.w/2} y={y0} fontSize={fs} fontWeight={o.k==='frame'?700:500} fill={INK} textAnchor={top?'start':'middle'} fontFamily="DM Sans,system-ui,sans-serif">{lines.map((l,i)=><tspan key={i} x={top?o.x+10:o.x+o.w/2} dy={i?fs*1.2:0}>{l}</tspan>)}</text>};
 return <svg viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} role="img" aria-label={label} style={{width:'100%',height:'100%',display:'block',background:'#fbf8f2'}} preserveAspectRatio="xMidYMid meet">
  <defs><marker id="bpv-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill={INK}/></marker></defs>
  {doc.objs.filter(o=>o.k==='frame').map(o=><g key={o.id}><rect x={o.x} y={o.y} width={o.w} height={o.h} rx={10} fill={o.c} stroke="#b9b3a7" strokeWidth={2}/>{body(o)}</g>)}
  {doc.conns.map(c=>{const a=byId.get(c.a),d=byId.get(c.b);if(!a||!d)return null;const p=edgePt(a,...mid(d)),q=edgePt(d,...mid(a));return <g key={c.id}><line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={INK} strokeWidth={2.5} markerEnd="url(#bpv-a)"/>{c.t&&<text x={(p[0]+q[0])/2} y={(p[1]+q[1])/2-6} fontSize={13} textAnchor="middle" fill={INK} fontFamily="DM Sans,sans-serif">{c.t}</text>}</g>})}
  {doc.objs.filter(o=>o.k!=='frame'&&o.k!=='pen').map(o=><g key={o.id}>
   {o.k==='sticky'&&<rect x={o.x} y={o.y} width={o.w} height={o.h} rx={4} fill={o.c} stroke="rgba(0,0,0,.12)"/>}
   {o.k==='rect'&&<rect x={o.x} y={o.y} width={o.w} height={o.h} rx={8} fill={o.c} stroke={INK} strokeWidth={2}/>}
   {o.k==='ellipse'&&<ellipse cx={o.x+o.w/2} cy={o.y+o.h/2} rx={o.w/2} ry={o.h/2} fill={o.c} stroke={INK} strokeWidth={2}/>}
   {o.k==='diamond'&&<polygon points={`${o.x+o.w/2},${o.y} ${o.x+o.w},${o.y+o.h/2} ${o.x+o.w/2},${o.y+o.h} ${o.x},${o.y+o.h/2}`} fill={o.c} stroke={INK} strokeWidth={2}/>}
   {body(o)}</g>)}</svg>}
export function ShapePreview({doc,px=220,label}:{doc:SDoc;px?:number;label:string}){const src=useMemo(()=>dataUrl(thumbSvg(doc,px)),[doc,px]);return <img src={src} alt={label} style={{width:'100%',height:'100%',objectFit:'contain',display:'block'}}/>}
