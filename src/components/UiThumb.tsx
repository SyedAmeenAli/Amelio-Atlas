import {memo,useEffect,useMemo,useRef,useState} from 'react';
import {Block,Theme,Al,VPS} from '../lib/uiKit';
import {htmlFor} from '../lib/uiRender';
import type {Cmp} from '../lib/uiProjects';
export const vpDims=(vp:string,cw?:number,ch?:number)=>vp==='custom'?{w:cw||480,h:ch||800}:(VPS.find(q=>q.id===vp)||VPS[0]);
type P={blocks:Block[];comps?:Cmp[];theme:Theme;al?:Al;vp:string;cw?:number;ch?:number;width:number;height?:number;label:string;lazy?:boolean};
const NONE:Cmp[]=[];
/** A small live preview of a screen: the same markup the editor renders, scaled down. It follows changes a moment later, so it never slows typing. */
export default memo(function UiThumb({blocks,comps=NONE,theme,al,vp,cw,ch,width,height,label,lazy=true}:P){
 const ref=useRef<HTMLDivElement>(null);const[on,setOn]=useState(!lazy);
 useEffect(()=>{if(on)return;const el=ref.current;if(!el)return;if(typeof IntersectionObserver==='undefined'){setOn(true);return}const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){setOn(true);io.disconnect()}},{rootMargin:'240px'});io.observe(el);return()=>io.disconnect()},[on]);
 const d=vpDims(vp,cw,ch);const k=width/d.w;const h=height??Math.round(d.h*k);
 const now=useMemo(()=>({blocks,comps,theme,al}),[blocks,comps,theme,al]);const[cur,setCur]=useState(now);
 useEffect(()=>{if(now===cur)return;const t=window.setTimeout(()=>setCur(now),350);return()=>window.clearTimeout(t)},[now,cur]);
 const src=useMemo(()=>on?htmlFor(cur.blocks,cur.comps,cur.theme,cur.al):'',[on,cur]);
 return <div ref={ref} className="uit" style={{width,height:h}} role="img" aria-label={label}>{on&&<iframe scrolling="no" title={label||'Screen preview'} tabIndex={-1} aria-hidden sandbox="allow-same-origin" srcDoc={src} style={{width:d.w,height:Math.max(d.h,Math.ceil(h/k)),transform:`scale(${k})`}}/>}</div>});
