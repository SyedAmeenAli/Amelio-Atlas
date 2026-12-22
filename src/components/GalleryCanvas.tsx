import {keep} from '../lib/ls';
import {useCallback,useEffect,useMemo,useReducer,useRef,useState} from 'react';
import {CG,CW,View,Wall,bounds,fill,full,gaps,inView,newWall} from '../lib/wall';
// A flat, endless wall of references. Pictures are placed once (see lib/wall.ts) and never repeat; new ones are fetched as the person moves.
// Pan: drag anywhere / one-finger drag / arrow keys / scroll wheel. Zoom: Ctrl+wheel / pinch / + - keys / buttons.
// Arrange mode: dragging a card moves that card only (positions are remembered in this browser).
export type CItem={id:string;src:string;title:string;creator:string;license:string;thumb:string;ratio:number;cat?:string;topic?:string;meta?:string;about?:string};
const PK='atlas.canvas.pos',LOW=.3,HIGH=4,AHEAD=26;
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));
const rd=():Record<string,[number,number]>=>{try{return JSON.parse(localStorage.getItem(PK)||'{}')}catch{return{}}};
const calm=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
export type CanvasApi={zoomIn:()=>void;zoomOut:()=>void;fit:()=>void;reset:()=>void};
type Cam={x:number;y:number;k:number};
type Store={key:string;wall:Wall<CItem>;taken:Set<string>;ready:{it:CItem;ratio:number;i:number}[];wait:number;cam:Cam|null};
const fresh=(key:string):Store=>({key,wall:newWall(),taken:new Set(),ready:[],wait:0,cam:null});
let last:Store|null=null;// kept while the app is open, so coming back from a page shows the same wall in the same place
export default function GalleryCanvas({items,wallKey,ranked,few,onOpen,onSave,onMore,onBad,busy,done,note,arrange,apiRef,onZoom,savedIds}:{items:CItem[];wallKey:string;ranked?:boolean;few?:React.ReactNode;onBad?:(id:string)=>void;onOpen:(c:CItem)=>void;onSave:(c:CItem)=>void;onMore:()=>void;busy:boolean;done:boolean;note?:string;arrange:boolean;apiRef:{current:CanvasApi|null};onZoom:(pct:number)=>void;savedIds:Set<string>}){
 const box=useRef<HTMLDivElement>(null);const[size,setSize]=useState({w:0,h:0});const[,tick]=useReducer((n:number)=>n+1,0);
 const st=useRef<Store>(null as unknown as Store);const start=useCallback((s:{w:number;h:number}):Cam=>({k:s.w<700?.62:.9,x:Math.round(s.w/2),y:Math.round(s.h/2)}),[]);
 const[v,setV]=useState<Cam>({x:0,y:0,k:.9});const vr=useRef(v);vr.current=v;
 if(!st.current||st.current.key!==wallKey){st.current=last&&last.key===wallKey?last:fresh(wallKey);last=st.current}
 const S=st.current;const placedCam=useRef('');
 useEffect(()=>{if(!size.w||placedCam.current===wallKey)return;placedCam.current=wallKey;setV(st.current.cam||{...start(size),k:vr.current.x?vr.current.k:start(size).k})},[wallKey,size,start]);
 const[pos,setPos]=useState(rd);const[mm,setMm]=useState(true);const[mmBig,setMmBig]=useState(false);const mini=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{keep(PK,pos)},[pos]);
 useEffect(()=>{const el=box.current;if(!el)return;const f=()=>setSize({w:el.clientWidth,h:el.clientHeight});const ro=new ResizeObserver(f);ro.observe(el);f();return()=>ro.disconnect()},[]);
 const on=size.w>0&&placedCam.current===wallKey;if(on)S.cam=v;
 const view=useMemo<View>(()=>({x0:-v.x/v.k,y0:-v.y/v.k,x1:(-v.x+size.w)/v.k,y1:(-v.y+size.h)/v.k}),[v,size]);
 const wide=useMemo<View>(()=>{const m=220/Math.max(v.k,.6);return{x0:view.x0-m,x1:view.x1+m,y0:view.y0-m,y1:view.y1+m}},[view,v.k]);
 // 1. pictures are loaded first and placed afterwards, at their true shape. One that cannot be loaded never gets a place.
 const raf=useRef(0);const soon=useCallback(()=>{if(!raf.current)raf.current=requestAnimationFrame(()=>{raf.current=0;tick()})},[]);
 useEffect(()=>()=>{if(raf.current)cancelAnimationFrame(raf.current);raf.current=0},[]);
 const left=items.filter(i=>!S.taken.has(i.id));
 useEffect(()=>{if(!on)return;const s=st.current;
  if(s.ready.length){const n=fill<CItem>(s.wall,wide,s.ready,(rs,near)=>{let b=0,bs=Infinity;for(let i=0;i<Math.min(rs.length,ranked?12:30);i++){const a=rs[i].it;let p=i*(ranked?.6:.07);for(const z of near){if(z.src==='book'&&a.src==='book')p+=5;if(z.creator===a.creator&&!/^unknown/i.test(a.creator))p+=2.5;if(!ranked){if(z.cat===a.cat)p+=1.6;if(a.about&&z.about===a.about)p+=4}}if(p<bs){bs=p;b=i}}return b});if(n)soon()}
  const room=!full(s.wall,wide);let k=(room?AHEAD*1.6:AHEAD)-s.ready.length-s.wait;
  for(const it of left){if(k--<=0)break;s.taken.add(it.id);s.wait++;const im=new Image();let over=false;const i=s.taken.size;
   const end=(ok:boolean)=>{if(over)return;over=true;clearTimeout(t);s.wait--;if(ok){s.ready.push({it,ratio:im.naturalWidth/im.naturalHeight||it.ratio,i});s.ready.sort((a,b)=>a.i-b.i)}else onBad?.(it.id);if(st.current===s)soon()};
   const t=setTimeout(()=>end(false),15000);im.onload=()=>end(im.naturalWidth>30);im.onerror=()=>end(false);im.src=it.thumb}
  if(left.length<AHEAD&&s.ready.length+s.wait<AHEAD&&!busy&&!done)onMore()});
 const over=done&&!left.length&&!S.ready.length&&!S.wait;
 const cells=on?inView(S.wall,wide):[];const holes=on&&!over?gaps(S.wall,view):[];const seen=on&&inView(S.wall,view).length>0;
 // camera
 const stopFling=useRef<()=>void>(()=>{});
 const zoomAt=useCallback((cx:number,cy:number,nk:number)=>setV(o=>{const k=clamp(nk,LOW,HIGH);const r=k/o.k;return{k,x:cx-(cx-o.x)*r,y:cy-(cy-o.y)*r}}),[]);
 const zoomC=(f:number)=>zoomAt(size.w/2,size.h/2,vr.current.k*f);
 const fit=()=>{const b=bounds(S.wall);if(!b)return;const k=clamp(Math.min(size.w/(b.x1-b.x0+40),size.h/(b.y1-b.y0+40)),LOW,1);setV({k,x:size.w/2-(b.x0+b.x1)/2*k,y:size.h/2-(b.y0+b.y1)/2*k})};
 const home=()=>setV(start(size));
 apiRef.current={zoomIn:()=>zoomC(1.25),zoomOut:()=>zoomC(1/1.25),fit,reset:home};
 useEffect(()=>{onZoom(Math.round(v.k*100))},[v.k,onZoom]);
 // wheel: Ctrl/Cmd (and trackpad pinch) zooms at the cursor; plain wheel / two-finger scroll pans
 useEffect(()=>{const el=box.current;if(!el)return;const f=(e:WheelEvent)=>{e.preventDefault();stopFling.current();const r=el.getBoundingClientRect();const m=e.deltaMode?24:1;if(e.ctrlKey||e.metaKey)zoomAt(e.clientX-r.left,e.clientY-r.top,vr.current.k*Math.exp(-e.deltaY*m*.0025));else{const dx=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX,dy=e.shiftKey&&!e.deltaX?0:e.deltaY;setV(o=>({...o,x:o.x-dx*m,y:o.y-dy*m}))}};el.addEventListener('wheel',f,{passive:false});return()=>el.removeEventListener('wheel',f)},[zoomAt]);
 // pointers: 1 = pan (or drag a card in Arrange mode), 2 = pinch. Letting go while moving lets the wall glide to a stop.
 const P=useRef(new Map<number,{x:number;y:number}>());const g=useRef<any>(null);const moved=useRef(false);
 useEffect(()=>()=>stopFling.current(),[]);
 const fling=(vx:number,vy:number)=>{if(calm()||Math.hypot(vx,vy)<.15)return;let id=0,t=performance.now();const f=(n:number)=>{const d=Math.min(40,n-t);t=n;const q=Math.pow(.9955,d);setV(o=>({...o,x:o.x+vx*d,y:o.y+vy*d}));vx*=q;vy*=q;if(Math.hypot(vx,vy)>.02)id=requestAnimationFrame(f)};id=requestAnimationFrame(f);stopFling.current=()=>{cancelAnimationFrame(id);stopFling.current=()=>{}}};
 const down=(e:React.PointerEvent)=>{if(e.button>0)return;stopFling.current();P.current.set(e.pointerId,{x:e.clientX,y:e.clientY});moved.current=false;
  if(P.current.size===1){const cardEl=(e.target as HTMLElement).closest('[data-card]') as HTMLElement|null;g.current={mode:arrange&&cardEl?'drag':'pan',id:cardEl?.dataset.card,sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,lt:e.timeStamp,vx:0,vy:0,cap:false}}
  else if(P.current.size===2){const[a,b]=[...P.current.values()];g.current={mode:'pinch',d:Math.hypot(a.x-b.x,a.y-b.y)||1,v:{...vr.current},cx:(a.x+b.x)/2,cy:(a.y+b.y)/2}}};
 const move=(e:React.PointerEvent)=>{const s=g.current;if(!s||!P.current.has(e.pointerId))return;P.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const r=box.current!.getBoundingClientRect();
  if(s.mode==='pinch'&&P.current.size>=2){const[a,b]=[...P.current.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const k=clamp(s.v.k*d/s.d,LOW,HIGH);const cx=(a.x+b.x)/2-r.left,cy=(a.y+b.y)/2-r.top;const ox=s.cx-r.left,oy=s.cy-r.top;const q=k/s.v.k;moved.current=true;setV({k,x:cx-(ox-s.v.x)*q,y:cy-(oy-s.v.y)*q});return}
  if(P.current.size>1)return;const dx=e.clientX-s.lx,dy=e.clientY-s.ly;
  if(!s.cap&&Math.hypot(e.clientX-s.sx,e.clientY-s.sy)>5){s.cap=true;moved.current=true;try{box.current!.setPointerCapture(e.pointerId)}catch{/* the pointer is already gone */}}
  if(!s.cap)return;const dt=Math.max(1,e.timeStamp-s.lt);s.vx=s.vx*.6+dx/dt*.4;s.vy=s.vy*.6+dy/dt*.4;s.lt=e.timeStamp;s.lx=e.clientX;s.ly=e.clientY;
  if(s.mode==='drag'&&s.id){const k=vr.current.k;setPos(p=>{const o=p[s.id]||[0,0];return{...p,[s.id]:[o[0]+dx/k,o[1]+dy/k]}})}else setV(o=>({...o,x:o.x+dx,y:o.y+dy}))};
 const up=(e:React.PointerEvent)=>{const s=g.current;P.current.delete(e.pointerId);if(P.current.size===0){g.current=null;if(s?.mode==='pan'&&s.cap&&e.type==='pointerup'&&e.timeStamp-s.lt<60)fling(clamp(s.vx,-4,4),clamp(s.vy,-4,4))}else if(P.current.size===1){const[p]=[...P.current.values()];g.current={mode:'pan',sx:p.x,sy:p.y,lx:p.x,ly:p.y,lt:e.timeStamp,vx:0,vy:0,cap:true}}};
 const key=(e:React.KeyboardEvent)=>{const s=80;if(e.target!==e.currentTarget)return;const m:Record<string,()=>void>={ArrowLeft:()=>setV(o=>({...o,x:o.x+s})),ArrowRight:()=>setV(o=>({...o,x:o.x-s})),ArrowUp:()=>setV(o=>({...o,y:o.y+s})),ArrowDown:()=>setV(o=>({...o,y:o.y-s})),'+':()=>zoomC(1.2),'=':()=>zoomC(1.2),'-':()=>zoomC(1/1.2),'0':fit,Home:home};if(m[e.key]){e.preventDefault();stopFling.current();m[e.key]()}};
 // minimap: the pictures around the view, with the view in the middle
 const mmWin=()=>{const cx=(view.x0+view.x1)/2,cy=(view.y0+view.y1)/2,hw=(view.x1-view.x0)*1.4,hh=(view.y1-view.y0)*1.4;return{x0:cx-hw,y0:cy-hh,x1:cx+hw,y1:cy+hh}};
 const scale=(c:HTMLCanvasElement)=>{const w=mmWin();const s=Math.min(c.width/(w.x1-w.x0),c.height/(w.y1-w.y0));return{w,s,ox:(c.width-(w.x1-w.x0)*s)/2,oy:(c.height-(w.y1-w.y0)*s)/2}};
 const nPl=S.wall.n;
 useEffect(()=>{const c=mini.current;const ctx=c?.getContext?.('2d');if(!c||!ctx||!on)return;ctx.clearRect(0,0,c.width,c.height);const{w,s,ox,oy}=scale(c);
  ctx.fillStyle='#7F735F';ctx.globalAlpha=.7;for(const p of inView(st.current.wall,w))ctx.fillRect(ox+(p.c*CG-w.x0)*s,oy+(p.y-w.y0)*s,Math.max(1.5,CW*s),Math.max(1.5,p.h*s));ctx.globalAlpha=1;
  ctx.strokeStyle='#F04E18';ctx.lineWidth=1.5;ctx.strokeRect(ox+(view.x0-w.x0)*s,oy+(view.y0-w.y0)*s,(view.x1-view.x0)*s,(view.y1-view.y0)*s)},[view,nPl,mm,mmBig,on]);// eslint-disable-line react-hooks/exhaustive-deps
 const mmDrag=useRef(false);
 const jump=(e:React.PointerEvent<HTMLCanvasElement>)=>{const c=e.currentTarget,r=c.getBoundingClientRect();const{w,s,ox,oy}=scale(c);const wx=((e.clientX-r.left)*(c.width/r.width)-ox)/s+w.x0,wy=((e.clientY-r.top)*(c.height/r.height)-oy)/s+w.y0;setV(o=>({...o,x:size.w/2-wx*o.k,y:size.h/2-wy*o.k}))};
 const lod=v.k<.4;const MW=mmBig?260:180,MH=mmBig?170:118;
 return <div className="gcv">
  <div ref={box} className={'gcv-v'+(arrange?' arr':'')+(lod?' lod':'')} data-placed={nPl} tabIndex={0} role="application" aria-label="Endless picture wall. Arrow keys move, plus and minus zoom, zero shows everything loaded, Home goes back to the start." onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
   <div className="gcv-w" style={{transform:`translate(${v.x}px,${v.y}px) scale(${v.k})`}}>
    {holes.map(h=><i key={h.c+'/'+Math.round(h.y/90)} className="gcv-sk" aria-hidden="true" style={{left:h.c*CG,top:h.y,width:CW,height:h.h}}/>)}
    {cells.map(({it,c,y,h})=>{const hi=v.k>1.3&&it.src==='book'?it.thumb.replace('./thumbs/','./pages/'):it.thumb;const sv=savedIds.has(it.id);const o=pos[it.id];return <figure key={it.id} data-card={it.id} className={'gcv-c'+(sv?' saved':'')} style={{left:c*CG+(o?o[0]:0),top:y+(o?o[1]:0),width:CW}}>
     <button className="gcv-i" style={{height:h}} onClick={()=>{if(!moved.current)onOpen(it)}} aria-label={'Open '+it.title} title={it.title}><img src={hi} alt="" decoding="async" draggable={false}/></button>
     <button className="gcv-bm" onClick={e=>{e.stopPropagation();onSave(it)}} onPointerDown={e=>e.stopPropagation()} aria-pressed={sv} aria-label={(sv?'Saved: ':'Save ')+it.title} title={sv?'Saved to Moodboard':'Save to Moodboard'}><svg viewBox="0 0 14 18" aria-hidden="true"><path d="M2 1.5h10v15l-5-3.8-5 3.8z" fill={sv?'#F04E18':'none'} stroke={sv?'#F04E18':'currentColor'} strokeWidth="1.6" strokeLinejoin="round"/></svg></button></figure>})}
   </div>
   <div className={'gcv-mm'+(mm?'':' shut')} onPointerDown={e=>e.stopPropagation()}>{mm&&<canvas ref={mini} className="gcv-m" width={MW} height={MH} style={{width:MW,height:MH}} onPointerDown={e=>{mmDrag.current=true;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{/* the pointer is already gone */}jump(e)}} onPointerMove={e=>{if(mmDrag.current)jump(e)}} onPointerUp={()=>{mmDrag.current=false}} onPointerCancel={()=>{mmDrag.current=false}} aria-label="Small map of the wall: click or drag to move"/>}
    <div className="gcv-mb"><button className="gcv-mt" onClick={()=>setMm(m=>!m)} aria-expanded={mm} aria-label={mm?'Hide minimap':'Show minimap'} title={mm?'Hide minimap':'Show minimap'}>{mm?'Map −':'Map +'}</button>{mm&&<button className="gcv-mt" onClick={()=>setMmBig(b=>!b)} aria-label={mmBig?'Smaller minimap':'Larger minimap'} title={mmBig?'Smaller minimap':'Larger minimap'}>{mmBig?'↙':'↗'}</button>}</div></div>
   {over&&few&&<div className="gcv-few" role="status" onPointerDown={e=>e.stopPropagation()}>{few}</div>}
   {!nPl&&over&&!few&&<div className="gcv-e note">{note||'Nothing matched. Try another word or clear the filters.'}</div>}
   {nPl>0&&over&&!seen&&<button className="gcv-back" onPointerDown={e=>e.stopPropagation()} onClick={fit}>Back to the pictures</button>}</div>
 </div>}
