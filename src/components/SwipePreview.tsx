import {ReactNode,useRef,useState} from 'react';
import {Page} from '../lib/posterTemplates';
export default function SwipePreview({pages,W,H,start,render}:{pages:Page[];W:number;H:number;start:number;render:(p:Page,i:number)=>ReactNode}){
 const[i,setI]=useState(Math.min(start,pages.length-1));const[dx,setDx]=useState(0);const d=useRef<{x:number;id:number}|null>(null);const dr=useRef(0);const setD=(v:number)=>{dr.current=v;setDx(v)};
 const fw=300,sw=Math.round(fw*.84),gap=Math.round(fw*.03),sh=Math.round(sw*H/W);const n=pages.length;const cur=Math.min(i,n-1);
 const go=(k:number)=>setI(Math.max(0,Math.min(n-1,k)));
 const off=(fw-sw)/2-cur*(sw+gap)+dx;
 return <div data-swipe style={{display:'grid',gap:6,justifyItems:'center'}}>
  <div tabIndex={0} role="group" aria-roledescription="carousel" aria-label={`Swipe preview, slide ${cur+1} of ${n}`} onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}}}
   style={{width:fw,height:sh+24,overflow:'hidden',border:'6px solid #1b1b1b',borderRadius:26,background:'#f4f4f4',position:'relative',touchAction:'pan-y',cursor:'grab',boxSizing:'content-box'}}
   onPointerDown={e=>{d.current={x:e.clientX,id:e.pointerId};(e.currentTarget as Element).setPointerCapture(e.pointerId)}}
   onPointerMove={e=>{if(d.current)setD(e.clientX-d.current.x)}}
   onPointerUp={()=>{if(d.current){const m=dr.current;d.current=null;setD(0);if(m<-sw*.2)go(cur+1);else if(m>sw*.2)go(cur-1)}}}
   onPointerCancel={()=>{d.current=null;setD(0)}}>
   <div data-swipe-track style={{display:'flex',gap,position:'absolute',left:0,top:12,transform:`translateX(${off}px)`,transition:d.current?'none':'transform .25s ease'}}>
    {pages.map((p,k)=><div key={p.id} aria-hidden={k!==cur} style={{width:sw,height:sh,flex:'none',boxShadow:'0 2px 10px rgba(0,0,0,.25)',borderRadius:4,overflow:'hidden',lineHeight:0}}>{render(p,k)}</div>)}
   </div></div>
  <div className="row" style={{gap:4,alignItems:'center'}}><button className="chip" aria-label="Previous slide" disabled={cur===0} onClick={()=>go(cur-1)}>←</button>
   {pages.map((p,k)=><button key={p.id} aria-label={`Go to slide ${k+1}`} aria-current={k===cur} onClick={()=>go(k)} style={{width:10,height:10,borderRadius:'50%',border:0,padding:0,background:k===cur?'#2448C8':'#bbb',cursor:'pointer'}}/>)}
   <button className="chip" aria-label="Next slide" disabled={cur===n-1} onClick={()=>go(cur+1)}>→</button></div>
  <div className="note" data-swipe-info>Slide {cur+1} of {n}{pages[cur].role?` · ${pages[cur].role}`:''}. Drag, use the arrows, or press ← → when the phone has focus. A preview of the feel only: each platform's swipe differs.</div></div>}
