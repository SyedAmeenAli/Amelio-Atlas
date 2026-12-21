import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import Icon from './Icons';
// A flat 2D infinite canvas for references. Everything is axis-aligned and unrotated (no perspective, no depth).
// Pan: drag anywhere / one-finger drag / arrow keys / scroll wheel. Zoom: Ctrl+wheel / pinch / + - keys / buttons.
// Arrange mode: dragging a card moves that card only (positions are remembered in this browser).
export type CItem={id:string;src:string;title:string;creator:string;license:string;thumb:string;ratio:number;cat?:string;topic?:string;meta?:string};
type Pl={x:number;y:number;w:number;h:number;cl:number};
// Layout: a Pinterest-style feed on a seamless, wrapping tile. References sit in tight rounded columns (no headings, no frames). The tile repeats
// in every direction, so dragging any way never reaches an edge. The camera is unbounded. Topics are interleaved so each screen mixes subjects.
const CW=200,G=12,PK='atlas.canvas.pos';
const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967296};
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));
const TOP:[string,string][]=[['type','Typography & lettering'],['brand','Branding & identity'],['poster','Posters & editorial'],['arch','Architecture & materials'],['ui','UI & digital'],['making','Image-making, pattern & texture'],['motion','Motion & 3D'],['principles','AMELIO design principles'],['review','Needs classification']];
const CK='atlas.canvas.cam3';
const rd=():Record<string,[number,number]>=>{try{return JSON.parse(localStorage.getItem(PK)||'{}')}catch{return{}}};
export type CanvasApi={zoomIn:()=>void;zoomOut:()=>void;fit:()=>void;reset:()=>void};
export default function GalleryCanvas({items,onOpen,onSave,onMore,onBad,busy,done,note,arrange,apiRef,onZoom,savedIds}:{items:CItem[];onBad?:(id:string)=>void;onOpen:(c:CItem)=>void;onSave:(c:CItem)=>void;onMore:()=>void;busy:boolean;done:boolean;note?:string;arrange:boolean;apiRef:{current:CanvasApi|null};onZoom:(pct:number)=>void;savedIds:Set<string>}){
 const box=useRef<HTMLDivElement>(null);const[size,setSize]=useState({w:900,h:560});const[v,setV]=useState({x:40,y:20,k:.8});const vr=useRef(v);vr.current=v;
 const[pos,setPos]=useState(rd);const fitted=useRef(false);const[mm,setMm]=useState(true);const[mmBig,setMmBig]=useState(false);
 const mini=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{localStorage.setItem(PK,JSON.stringify(pos))},[pos]);
 useEffect(()=>{const el=box.current;if(!el)return;const ro=new ResizeObserver(()=>setSize({w:el.clientWidth,h:el.clientHeight}));ro.observe(el);setSize({w:el.clientWidth,h:el.clientHeight});return()=>ro.disconnect()},[]);
  // Tile model. `tile` = {pl: position of each reference inside one tile, TW, TH}. Column heights are equalised by a small crop so the tile joins itself.
 const tile=useMemo(()=>{const groups=new Map<string,CItem[]>();for(const it of items){const k=it.topic||'review';(groups.get(k)||groups.set(k,[]).get(k)!).push(it)}
  const order=[...groups.keys()].sort((a,b)=>{const f=(k:string)=>{const i=TOP.findIndex(t=>t[0]===k);return i<0?99:i};return f(a)-f(b)});const mix:CItem[]=[];
  for(let i=0;mix.length<items.length;i++)for(const k of order){const it=groups.get(k)![i];if(it)mix.push(it)}
  const n=Math.max(3,Math.min(9,Math.round(Math.sqrt(mix.length)*.95)));const cols:CItem[][]=Array.from({length:n},()=>[]);const hs=new Array(n).fill(0);
  for(const it of mix){const h=CW/clamp(it.ratio,.5,1.9);let c=0;for(let q=1;q<n;q++)if(hs[q]<hs[c]-1)c=q;cols[c].push(it);hs[c]+=h+G}
  const TH=Math.max(...hs)*.5+Math.min(...hs)*.5;const m=new Map<string,Pl>();
  cols.forEach((col,c)=>{const raw=col.map(it=>CW/clamp(it.ratio,.5,1.9));const f=col.length?(TH-G*col.length)/raw.reduce((a,b)=>a+b,0):1;let y=0;col.forEach((it,i)=>{const h=raw[i]*f;const o=pos[it.id];m.set(it.id,{x:c*(CW+G)+(o?o[0]:0),y:y+(o?o[1]:0),w:CW,h,cl:c});y+=h+G})});
  return{pl:m,TW:n*(CW+G),TH}},[items,pos]);
 const pl=tile.pl;const TW=tile.TW,TH=tile.TH;
 const fit=useCallback(()=>{const k=clamp(size.w/TW,.15,1);setV({k,x:(size.w-TW*k)/2,y:12})},[TW,size]);
 // First camera: close to 100% so pins read clearly, starting just inside the tile.
 const initCam=useCallback(()=>({k:size.w<700?.62:.9,x:Math.round(size.w<700?10:20),y:16}),[size.w]);
 useEffect(()=>{if(!fitted.current&&items.length>=8&&size.w>100){fitted.current=true;let c=null as null|{x:number;y:number;k:number};try{c=JSON.parse(localStorage.getItem(CK)||'null')}catch{}const ok=c&&isFinite(c.x+c.y+c.k)&&c.k>=.15&&c.k<=4;setV(ok?c!:initCam())}},[items.length,size.w,initCam]);
 useEffect(()=>{const t=setTimeout(()=>{if(fitted.current)try{localStorage.setItem(CK,JSON.stringify(v))}catch{}},400);return()=>clearTimeout(t)},[v]);
 const zoomAt=useCallback((cx:number,cy:number,nk:number)=>setV(o=>{const k=clamp(nk,.15,4);const r=k/o.k;return{k,x:cx-(cx-o.x)*r,y:cy-(cy-o.y)*r}}),[]);
 const zoomC=(f:number)=>zoomAt(size.w/2,size.h/2,vr.current.k*f);
 apiRef.current={zoomIn:()=>zoomC(1.25),zoomOut:()=>zoomC(1/1.25),fit:()=>fit(),reset:()=>setV(initCam())};
 useEffect(()=>{onZoom(Math.round(v.k*100))},[v.k]);
 // wheel: Ctrl/Cmd (and trackpad pinch) zooms at the cursor; plain wheel / two-finger scroll pans
 useEffect(()=>{const el=box.current;if(!el)return;const f=(e:WheelEvent)=>{e.preventDefault();const r=el.getBoundingClientRect();if(e.ctrlKey||e.metaKey)zoomAt(e.clientX-r.left,e.clientY-r.top,vr.current.k*Math.exp(-e.deltaY*(e.deltaMode?0.05:0.0025)));else setV(o=>({...o,x:o.x-e.deltaX,y:o.y-e.deltaY}))};el.addEventListener('wheel',f,{passive:false});return()=>el.removeEventListener('wheel',f)},[zoomAt]);
 // pointers: 1 = pan (or drag a card in Arrange mode), 2 = pinch
 const P=useRef(new Map<number,{x:number;y:number}>());const g=useRef<any>(null);const moved=useRef(false);
 const down=(e:React.PointerEvent)=>{if(e.button>0)return;P.current.set(e.pointerId,{x:e.clientX,y:e.clientY});moved.current=false;
  if(P.current.size===1){const cardEl=(e.target as HTMLElement).closest('[data-card]') as HTMLElement|null;g.current={mode:arrange&&cardEl?'drag':'pan',id:cardEl?.dataset.card,sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,cap:false}}
  else if(P.current.size===2){const[a,b]=[...P.current.values()];g.current={mode:'pinch',d:Math.hypot(a.x-b.x,a.y-b.y)||1,v:{...vr.current},cx:(a.x+b.x)/2,cy:(a.y+b.y)/2}}};
 const move=(e:React.PointerEvent)=>{const s=g.current;if(!s||!P.current.has(e.pointerId))return;P.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const r=box.current!.getBoundingClientRect();
  if(s.mode==='pinch'&&P.current.size>=2){const[a,b]=[...P.current.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const k=clamp(s.v.k*d/s.d,.15,4);const cx=(a.x+b.x)/2-r.left,cy=(a.y+b.y)/2-r.top;const ox=s.cx-r.left,oy=s.cy-r.top;const q=k/s.v.k;moved.current=true;setV({k,x:cx-(ox-s.v.x)*q,y:cy-(oy-s.v.y)*q});return}
  if(P.current.size>1)return;const dx=e.clientX-s.lx,dy=e.clientY-s.ly;
  if(!s.cap&&Math.hypot(e.clientX-s.sx,e.clientY-s.sy)>5){s.cap=true;moved.current=true;try{box.current!.setPointerCapture(e.pointerId)}catch{}}
  if(!s.cap)return;s.lx=e.clientX;s.ly=e.clientY;
  if(s.mode==='drag'&&s.id){const k=vr.current.k;setPos(p=>{const o=p[s.id]||[0,0];return{...p,[s.id]:[o[0]+dx/k,o[1]+dy/k]}})}else setV(o=>({...o,x:o.x+dx,y:o.y+dy}))};
 const up=(e:React.PointerEvent)=>{P.current.delete(e.pointerId);if(P.current.size===0)g.current=null;else if(P.current.size===1){const[p]=[...P.current.values()];g.current={mode:'pan',sx:p.x,sy:p.y,lx:p.x,ly:p.y,cap:true}}};
 const key=(e:React.KeyboardEvent)=>{const s=80;if(e.target!==e.currentTarget)return;const m:Record<string,()=>void>={ArrowLeft:()=>setV(o=>({...o,x:o.x+s})),ArrowRight:()=>setV(o=>({...o,x:o.x-s})),ArrowUp:()=>setV(o=>({...o,y:o.y+s})),ArrowDown:()=>setV(o=>({...o,y:o.y-s})),'+':()=>zoomC(1.2),'=':()=>zoomC(1.2),'-':()=>zoomC(1/1.2),'0':fit};if(m[e.key]){e.preventDefault();m[e.key]()}};
 // keep loading until there are enough distinct references for a rich tile; after that the tile simply wraps
 useEffect(()=>{if(items.length&&items.length<110&&!busy&&!done)onMore()},[items.length,busy,done,onMore]);
 // visible set: every copy of the tile that touches the view
 const vis=useMemo(()=>{const x0=-v.x/v.k-300,y0=-v.y/v.k-300,x1=(-v.x+size.w)/v.k+300,y1=(-v.y+size.h)/v.k+300;const out:{it:CItem;p:Pl;ci:number;cj:number}[]=[];if(!TW||!TH)return out;
  for(let ci=Math.floor(x0/TW)-0;ci<=Math.floor(x1/TW);ci++)for(let cj=Math.floor(y0/TH);cj<=Math.floor(y1/TH);cj++)for(const it of items){const q=pl.get(it.id)!;const px=q.x+ci*TW,py=q.y+cj*TH;if(px<x1&&px+q.w>x0&&py<y1&&py+q.h>y0)out.push({it,p:{...q,x:px,y:py},ci,cj})}return out},[items,pl,v,size,TW,TH]);
 // minimap: a local window over the loaded references UNION the current viewport, so the view can leave the loaded content and the map re-centres. It draws no frame for a world edge.
 const mmWin=()=>{const vx0=-v.x/v.k,vy0=-v.y/v.k,vx1=vx0+size.w/v.k,vy1=vy0+size.h/v.k;const cx=(vx0+vx1)/2,cy=(vy0+vy1)/2,hw=(vx1-vx0)*1.4,hh=(vy1-vy0)*1.4;return{x0:cx-hw,y0:cy-hh,x1:cx+hw,y1:cy+hh,vx0,vy0,vx1,vy1}};
 useEffect(()=>{const c=mini.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;const W=c.width,H=c.height;ctx.clearRect(0,0,W,H);const w=mmWin();const ww=w.x1-w.x0,wh=w.y1-w.y0,s=Math.min(W/ww,H/wh);const ox=(W-ww*s)/2,oy=(H-wh*s)/2;
  ctx.fillStyle='#37332E';ctx.globalAlpha=.55;if(TW&&TH)for(let ci=Math.floor(w.x0/TW);ci<=Math.floor(w.x1/TW);ci++)for(let cj=Math.floor(w.y0/TH);cj<=Math.floor(w.y1/TH);cj++)pl.forEach(p=>ctx.fillRect(ox+(p.x+ci*TW-w.x0)*s,oy+(p.y+cj*TH-w.y0)*s,Math.max(1.5,p.w*s),Math.max(1.5,p.h*s)));ctx.globalAlpha=1;
  ctx.strokeStyle='#F04E18';ctx.lineWidth=1.5;ctx.strokeRect(ox+(w.vx0-w.x0)*s,oy+(w.vy0-w.y0)*s,Math.max(3,(w.vx1-w.vx0)*s),Math.max(3,(w.vy1-w.vy0)*s))},[pl,v,size,TW,TH,mm,mmBig]);
 const mmDrag=useRef(false);
 const jump=(e:React.PointerEvent<HTMLCanvasElement>)=>{const c=e.currentTarget,r=c.getBoundingClientRect();const W=c.width,H=c.height;const w=mmWin();const ww=w.x1-w.x0,wh=w.y1-w.y0,s=Math.min(W/ww,H/wh);const ox=(W-ww*s)/2,oy=(H-wh*s)/2;const mx=(e.clientX-r.left)*(W/r.width),my=(e.clientY-r.top)*(H/r.height);const wx=(mx-ox)/s+w.x0,wy=(my-oy)/s+w.y0;setV(o=>({...o,x:size.w/2-wx*o.k,y:size.h/2-wy*o.k}))};
 const lod=v.k<.4;const MW=mmBig?260:180,MH=mmBig?170:118;
 return <div className="gcv">
  <div ref={box} className={'gcv-v'+(arrange?' arr':'')+(lod?' lod':'')} tabIndex={0} role="application" aria-label="Inspiration canvas. Arrow keys pan, plus and minus zoom, zero fits all." onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
   <div className="gcv-w" style={{transform:`translate(${v.x}px,${v.y}px) scale(${v.k})`}}>
    {vis.map(({it,p,ci,cj})=>{const hi=v.k>1.3&&it.src==='book'?it.thumb.replace('./thumbs/','./pages/'):it.thumb;const sv=savedIds.has(it.id);return <figure key={it.id+'|'+ci+','+cj} data-card={it.id} className={'gcv-c'+(sv?' saved':'')} style={{left:p.x,top:p.y,width:p.w}}>
     <button className="gcv-i" style={{height:p.h}} onClick={()=>{if(!moved.current)onOpen(it)}} aria-label={'Open '+it.title}><img src={hi} alt="" loading="lazy" draggable={false} onError={()=>onBad?.(it.id)}/></button>
     <figcaption><b title={it.title}>{it.title}</b><span>{it.meta||it.creator+' · '+it.license}</span></figcaption>
     <button className="gcv-bm" onClick={e=>{e.stopPropagation();onSave(it)}} onPointerDown={e=>e.stopPropagation()} aria-pressed={sv} aria-label={(sv?'Saved: ':'Save ')+it.title} title={sv?'Saved to Moodboard':'Save to Moodboard'}><svg viewBox="0 0 14 18" aria-hidden="true"><path d="M2 1.5h10v15l-5-3.8-5 3.8z" fill={sv?'#F04E18':'none'} stroke={sv?'#F04E18':'currentColor'} strokeWidth="1.6" strokeLinejoin="round"/></svg></button></figure>})}
   </div>
   <div className={'gcv-mm'+(mm?'':' shut')}>{mm&&<canvas ref={mini} className="gcv-m" width={MW} height={MH} style={{width:MW,height:MH}} onPointerDown={e=>{mmDrag.current=true;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}jump(e)}} onPointerMove={e=>{if(mmDrag.current)jump(e)}} onPointerUp={()=>{mmDrag.current=false}} onPointerCancel={()=>{mmDrag.current=false}} aria-label="Minimap of loaded references: click or drag to move the view"/>}
    <div className="gcv-mb"><button className="gcv-mt" onClick={()=>setMm(m=>!m)} aria-expanded={mm} aria-label={mm?'Hide minimap':'Show minimap'} title={mm?'Hide minimap':'Show minimap'}>{mm?'Map −':'Map +'}</button>{mm&&<button className="gcv-mt" onClick={()=>setMmBig(b=>!b)} aria-label={mmBig?'Smaller minimap':'Larger minimap'} title={mmBig?'Smaller minimap':'Larger minimap'}>{mmBig?'↙':'↗'}</button>}</div></div>
   <p className="gcv-hint" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 11V5a1.5 1.5 0 013 0v5m0 0V4a1.5 1.5 0 013 0v7m0-3a1.5 1.5 0 013 0v6c0 4-2.5 6-6 6s-5-1.5-7-5l-1.5-3a1.5 1.5 0 012.4-1.6L9 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg><i>Drag in any direction</i></p>
   {!items.length&&<div className="gcv-e note">{busy?'Loading references…':note||'Nothing matched. Try another category or clear the filters.'}</div>}
   {busy&&items.length>0&&<div className="gcv-l note">Loading more…</div>}</div>
 </div>}
