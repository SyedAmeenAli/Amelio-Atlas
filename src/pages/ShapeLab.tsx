import {keep} from '../lib/ls';
import Detail from '../components/Detail';
import {settled,useAutosave} from '../lib/autosave';
import type React from 'react';
import {confirmDialog} from '../lib/feedback';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import '../trace.css';import '../imagestudio.css';import '../uistudio.css';import '../shapelab.css';
import {A} from '../lib/data';
import {download,svgToPng} from '../lib/io';
import {Nd,node,pathD,insertAt,nearest,pathBox} from '../lib/pathTool';
import {boolOp,BOp} from '../lib/booleanOps';
import {G,Sym,SYMS,PRESET_NAMES,makePreset,flipH,flipV,rot90,invert,crop,fitToGrid,resizeGrid,flood,symPoints,line,blank,dims,count,PatMode,PAT_MODES,makePattern,MODULES,xform,stamp,bounds,place} from '../lib/shapePresets';
import {SDoc,VS,O3,MATS,LIGHTS,Mode,loadShape,saveShape,blankDoc,gridPaths,gridSvg,vecSvg,docSvg,gridToVector,vectorToGrid,mkShape,ellipseNodes,polyNodes,rectNodes,shapeD,translateNodes,scaleNodes,applyMat,svgToVec,vid,ART,cloneShape,followSrc,screenSrc,D3} from '../lib/shapeProjects';
import ShapeStage,{StageApi} from '../components/ShapeStage';
import SendTo from '../components/SendTo';
import {renderWork,sendLive,useWorkOut} from '../lib/sendWork';
import {prepare,Prepared} from '../lib/vector3d';
import {svgToShapes} from '../lib/vectorPdf';
const IP:Record<string,string>={back:'M15 5l-7 7 7 7',undo:'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3',redo:'M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3',more:'M5 12h.01M12 12h.01M19 12h.01',panel:'M4 5h16v14H4zM15 5v14',brush:'M4 20c3 0 4-1 4-3l9-9-3-3-9 9c-1 1-1 4-1 6zM14 6l3 3',erase:'M4 15l9-9 7 7-5 5H8zM9 20h11',fill:'M5 11l7-7 7 7-7 7zM20 15c0 2-1 3-1 3s-1-1-1-3 1-3 1-3 1 1 1 3z',pick:'M14 4l6 6-9 9H5v-6zM12 6l6 6',hand:'M8 12V6a1.5 1.5 0 013 0v5M11 11V4.5a1.5 1.5 0 013 0V11M14 11V6a1.5 1.5 0 013 0v7c0 4-2 7-6 7s-5-3-6-5l-1-3a1.5 1.5 0 013-1',stamp:'M4 4h7v7H4zM13 13h7v7h-7z',rect:'M4 5h16v14H4z',oval:'M12 4a8 8 0 100 16 8 8 0 000-16z',lineT:'M4 20L20 4',sel:'M5 3l14 8-6 2-2 6z',pen:'M4 20l4-1 11-11-3-3L5 16zM14 6l4 4',node:'M6 18L12 5l6 13M6 18h.01M12 5h.01M18 18h.01',poly:'M12 3l8 6-3 11H7L4 9z',star:'M12 3l2.5 6 6.5.5-5 4.5 1.5 6.5-5.5-3.5L6.5 20.5 8 14 3 9.5 9.5 9z',pencil:'M4 20l1-4 11-11 3 3L8 19zM13 7l3 3',grid:'M4 4h16v16H4zM4 12h16M12 4v16M8 4v16M16 4v16M4 8h16M4 16h16',fit:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',text:'M5 6V4h14v2M12 4v16M9 20h6',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',up:'M12 19V5M6 11l6-6 6 6',lock:'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3',cloud:'M7 18a4 4 0 010-8 5 5 0 019.5 1A3.5 3.5 0 0116 18z'};
const Ic=({n,s=18}:{n:string;s?:number})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={IP[n]||''}/></svg>;
type GT='brush'|'erase'|'fill'|'pick'|'hand'|'stamp'|'line'|'rect';
type VT='select'|'node'|'pen'|'pencil'|'rect'|'ellipse'|'poly'|'star'|'line';
type Dlg=''|'size'|'text'|'pattern'|'modules'|'export'|'keys'|'import'|'newmod';
type RT='shape'|'3d'|'style'|'export';
const SIZES=[8,16,24,32,48,64];const MAXG=64;
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
const hex=(c:string)=>/^#[0-9a-f]{6}$/i.test(c)?c:'#191817';
const tid=(e:EventTarget|null)=>{const t=e as HTMLElement|null;return !!t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable)};
const rdp=(p:[number,number][],e:number):[number,number][]=>{if(p.length<3)return p;let md=0,mi=0;const[a,b]=[p[0],p[p.length-1]];const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;for(let i=1;i<p.length-1;i++){const d=Math.abs(dy*p[i][0]-dx*p[i][1]+b[0]*a[1]-b[1]*a[0])/L;if(d>md){md=d;mi=i}}if(md>e){const l=rdp(p.slice(0,mi+1),e),r=rdp(p.slice(mi),e);return[...l.slice(0,-1),...r]}return[a,b]};
/** Smooths a polyline into cubic nodes using Catmull-Rom style handles. */
const smoothNodes=(p:[number,number][]):Nd[]=>p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)];const end=i===0||i===p.length-1;const tx=(b[0]-a[0])/6,ty=(b[1]-a[1])/6;return end?node(q[0],q[1]):{x:q[0],y:q[1],ix:-tx,iy:-ty,ox:tx,oy:ty,smooth:true}});
async function rasterText(t:string,slug:string,w:number,h:number,thr:number,pad:number,inv:boolean):Promise<G>{
 const f=A.fonts.find(x=>x.slug===slug)||A.fonts[0];const file=f.files[f.files.length-1];const wt=f.variable?'800':file.match(/-(\d+)-normal/)?.[1]||'700';
 const ff=new FontFace(f.name,`url(./fonts/${file})`,{weight:f.variable?'100 900':wt});await ff.load();document.fonts.add(ff);
 const S=8,c=document.createElement('canvas');c.width=w*S;c.height=h*S;const x=c.getContext('2d')!;x.fillStyle='#000';x.textAlign='center';x.textBaseline='middle';
 const txt=t||'A';const bw=(w-2*pad)*S,bh=(h-2*pad)*S;let fs=Math.min(bh*1.0,bw*1.2);const font=(s:number)=>`${f.variable?800:wt} ${s}px '${f.name}'`;x.font=font(fs);
 while((x.measureText(txt).width>bw||fs>bh*1.05)&&fs>10){fs-=3;x.font=font(fs)}
 x.fillText(txt,w*S/2,h*S/2+fs*.04);const d=x.getImageData(0,0,w*S,h*S).data;const o=blank(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0;for(let b=0;b<S;b++)for(let a=0;a<S;a++)s+=d[((j*S+b)*w*S+i*S+a)*4+3];o[j][i]=(s/(S*S*255)>thr)!==inv}
 return o}
const FONTS=A.fonts.filter(f=>['sans','serif','display / pixel'].includes(f.cls));
function fitTo(c:G,w:number,h:number):G{const o=blank(w,h);const sw=c[0].length,sh=c.length;for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[y][x]=c[Math.min(sh-1,Math.floor(y*sh/h))][Math.min(sw-1,Math.floor(x*sw/w))];return o}
function NameDlg({title,label,init,ok,onOk,onCancel}:{title:string;label:string;init:string;ok:string;onOk:(s:string)=>void;onCancel:()=>void}){const[v,setV]=useState(init);return <div className="ims-dlg" role="dialog" aria-modal="true" aria-label={title}><h2>{title}</h2><label className="tv-f"><span>{label}</span><input autoFocus value={v} maxLength={40} onChange={e=>setV(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&v.trim())onOk(v.trim())}}/></label><div className="ims-row"><button className="tv-b" onClick={onCancel}>Cancel</button><button className="tv-b pri" disabled={!v.trim()} onClick={()=>onOk(v.trim())}>{ok}</button></div></div>}
export default function ShapeLab({id}:{id:string}){
 const[doc,setDocS]=useState<SDoc|null>(null);const[title,setTitle]=useState('Untitled shape');const[loadErr,setLoadErr]=useState('');
 useEffect(()=>{let dead=false;setDocS(null);setLoadErr('');loadShape(id).then(d=>{if(dead)return;if(!d){setLoadErr('This project could not be found in this browser. It may have been deleted, or it was made on another device.');return}setTitle(d.title||'Untitled shape');setDocS(d)}).catch(()=>!dead&&setLoadErr('The project could not be read from this browser.'));return()=>{dead=true}},[id]);
 if(loadErr)return <div className="tv-start sv-home"><div className="uih-empty"><h3>Project not found</h3><p>{loadErr}</p><div className="uih-cta"><a className="tv-b pri" href="#/shape">Back to Shape &amp; Vector Lab</a></div></div></div>;
 if(!doc)return <div className="tv-start sv-home"><p className="ims-sub" role="status">Opening project…</p></div>;
 return <Editor key={id} id={id} init={doc} initTitle={title}/>}
function Editor({id,init,initTitle}:{id:string;init:SDoc;initTitle:string}){
 const[doc,setDoc]=useState<SDoc>(init);const[title,setTitle]=useState(initTitle);
 const hist=useRef<SDoc[]>([]);const fut=useRef<SDoc[]>([]);const last=useRef({k:'',t:0});const[,tick]=useState(0);const re=()=>tick(n=>n+1);
 const docR=useRef(doc);docR.current=doc;
 const[saveS,setSaveS]=useState<'saved'|'saving'|'unsaved'|'failed'>('saved');const dirty=useRef(false);
 const[adv,setAdv]=useState<'simple'|'advanced'>(()=>localStorage.getItem('atlas.mode.shape')==='advanced'?'advanced':'simple');
 const[dlg,setDlg]=useState<Dlg>('');const[menu,setMenu]=useState('');const[msg,setMsg]=useState('');const[rt,setRt]=useState<RT>(init.mode==='3d'?'3d':'shape');
 useEffect(()=>{if(!menu)return;const c=(e:PointerEvent)=>{if(!(e.target as Element).closest?.('.tv-pop'))setMenu('')},k=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenu('')};window.addEventListener('pointerdown',c);window.addEventListener('keydown',k);return()=>{window.removeEventListener('pointerdown',c);window.removeEventListener('keydown',k)}},[menu]);
 const[rightOpen,setRightOpen]=useState(typeof window!=='undefined'&&window.innerWidth>=1100);
 const[view,setView]=useState<'2d'|'3d'|'split'>(init.mode==='3d'?'3d':'2d');
 const[gt,setGt]=useState<GT>('brush');const[vt,setVt]=useState<VT>('select');const[zm,setZm]=useState(1);const[showGrid,setShowGrid]=useState(true);const[guides,setGuides]=useState(false);
 const[sel,setSel]=useState<number[]>([]);const[nsel,setNsel]=useState<number>(-1);const[drawing,setDrawing]=useState<{nodes:Nd[];cur?:[number,number]}|null>(null);
 const[stampS,setStampS]=useState({mod:'quarter',size:4,rot:0,mirror:false,replace:false,custom:''});const[hover,setHover]=useState<[number,number]|null>(null);
 const[vcol,setVcol]=useState(false);const[stats,setStats]=useState('');const[note3,setNote3]=useState('');const[prep,setPrep]=useState<Prepared|null>(null);const[prepErr,setPrepErr]=useState('');
 const stage=useRef<StageApi>(null);
 const cvs=useRef<HTMLDivElement>(null);const[box,setBox]=useState({w:600,h:520});
 const dragG=useRef<G|null>(null);const stroke=useRef<{last:[number,number];v:boolean;start:[number,number];base:G;tool:GT}|null>(null);
 const vdrag=useRef<any>(null);
 const mode=doc.mode;const gw=dims(doc.g).w,gh=dims(doc.g).h;
 // ---- history
 const commit=useCallback((d:SDoc,key='')=>{d=followSrc(docR.current,d);const t=Date.now();const l=last.current;if(!(key&&l.k===key&&t-l.t<900)){hist.current.push(docR.current);if(hist.current.length>120)hist.current.shift()}last.current={k:key,t};fut.current=[];docR.current=d;setDoc(d);dirty.current=true;setSaveS('unsaved');re()},[]);
 const undo=()=>{const p=hist.current.pop();if(!p)return;fut.current.push(docR.current);last.current={k:'',t:0};docR.current=p;setDoc(p);dirty.current=true;setSaveS('unsaved');re()};
 const redo=()=>{const n=fut.current.pop();if(!n)return;hist.current.push(docR.current);last.current={k:'',t:0};docR.current=n;setDoc(n);dirty.current=true;setSaveS('unsaved');re()};
 const live=(d:SDoc)=>{if(vdrag.current&&!vdrag.current.pushed){hist.current.push(docR.current);fut.current=[];last.current={k:'',t:0};vdrag.current.pushed=true;re()}d=followSrc(docR.current,d);docR.current=d;setDoc(d);dirty.current=true;setSaveS('unsaved')};
 const setMode=(m:Mode)=>{commit({...docR.current,mode:m},'mode');setView(m==='3d'?'3d':view==='3d'?'2d':view);setRt(m==='3d'?'3d':'shape');setDrawing(null)};
 // ---- persistence
 const doSave=useCallback(async()=>{setSaveS('saving');dirty.current=false;try{const nid=await saveShape(id,{...docR.current,title},title);setSaveS(dirty.current?'unsaved':'saved');if(nid!==id&&location.hash.startsWith('#/shape/'+id))location.replace('#/shape/'+nid);return true}catch{dirty.current=true;setSaveS('failed');return false}},[id,title]);const auto=useAutosave(doSave);
 useEffect(()=>{if(!dirty.current||saveS==='failed')return;auto.later()},[doc,title,saveS]);// eslint-disable-line
 useEffect(()=>{if(title!==initTitle){dirty.current=true;setSaveS('unsaved')}},[title]);
 useEffect(()=>{try{const o=JSON.parse(sessionStorage.getItem('shape-open')||'null');sessionStorage.removeItem('shape-open');if(o?.panel&&['text','pattern','modules'].includes(o.panel))setDlg(o.panel)}catch{/* none */}},[]);
 const saveLbl=saveS==='saving'?'Saving…':saveS==='failed'?'Save failed':saveS==='unsaved'?'Unsaved changes':'Saved';
 // ---- canvas sizing
 useEffect(()=>{const el=cvs.current;if(!el)return;const ro=new ResizeObserver(()=>setBox({w:el.clientWidth,h:el.clientHeight}));ro.observe(el);setBox({w:el.clientWidth,h:el.clientHeight});return()=>ro.disconnect()},[view,mode]);
 const cell=Math.max(4,Math.floor(Math.min((box.w-40)/gw,(box.h-40)/gh)*zm));
 const g=dragG.current||doc.g;
 // ---- grid editing
 const cellAt=(e:React.PointerEvent|PointerEvent,svg:SVGSVGElement):[number,number]=>{const r=svg.getBoundingClientRect();return[Math.floor((e.clientX-r.left)/r.width*gw),Math.floor((e.clientY-r.top)/r.height*gh)]};
 const paint=(base:G,x:number,y:number,v:boolean)=>{const{w,h}=dims(base);for(const[a,b]of symPoints(x,y,w,h,docR.current.sym))if(a>=0&&b>=0&&a<w&&b<h)base[b][a]=v};
 const gDown=(e:React.PointerEvent<SVGSVGElement>)=>{
  if(e.button!==0&&e.pointerType==='mouse')return;const[x,y]=cellAt(e,e.currentTarget);const inb=x>=0&&y>=0&&x<gw&&y<gh;
  if(gt==='hand'){const el=cvs.current!;vdrag.current={pan:true,sx:e.clientX,sy:e.clientY,l:el.scrollLeft,t:el.scrollTop};e.currentTarget.setPointerCapture(e.pointerId);return}
  if(!inb)return;
  if(gt==='fill'){const v=!doc.g[y][x];let n=flood(doc.g,x,y,v);if(doc.sym!=='none'){symPoints(x,y,gw,gh,doc.sym).slice(1).forEach(([a,b])=>{n=flood(n,a,b,v)})}commit({...doc,g:n});return}
  if(gt==='pick'){setGt(doc.g[y][x]?'brush':'erase');setMsg(doc.g[y][x]?'Picked a filled cell: brush selected.':'Picked an empty cell: eraser selected.');return}
  if(gt==='stamp'){const m=stampS.custom?doc.mods.find(q=>q.id===stampS.custom)?.g:MODULES.find(q=>q.id===stampS.mod)?.make(stampS.size);if(!m)return;const s=xform(m,stampS.rot,stampS.mirror);let n=stamp(doc.g,s,x,y,stampS.replace);
   if(doc.sym!=='none')symPoints(x,y,gw,gh,doc.sym).slice(1).forEach(([a,b])=>{const mx=a!==x,my=b!==y;let t=s;if(mx)t=flipH(t);if(my)t=flipV(t);n=stamp(n,t,mx?gw-x-t[0].length:a,my?gh-y-t.length:b,stampS.replace)});commit({...doc,g:n});return}
  const v=gt!=='erase';const base=doc.g.map(r=>[...r]);e.currentTarget.setPointerCapture(e.pointerId);
  stroke.current={last:[x,y],v,start:[x,y],base:doc.g,tool:gt};
  if(gt==='brush'||gt==='erase')paint(base,x,y,v);else if(gt==='line'||gt==='rect')paint(base,x,y,true);
  dragG.current=base;re()};
 const gMove=(e:React.PointerEvent<SVGSVGElement>)=>{
  const[x,y]=cellAt(e,e.currentTarget);setHover([x,y]);
  if(vdrag.current?.pan){const el=cvs.current!;el.scrollLeft=vdrag.current.l-(e.clientX-vdrag.current.sx);el.scrollTop=vdrag.current.t-(e.clientY-vdrag.current.sy);return}
  const s=stroke.current;if(!s||!dragG.current)return;
  const cx=Math.max(0,Math.min(gw-1,x)),cy=Math.max(0,Math.min(gh-1,y));
  if(s.tool==='brush'||s.tool==='erase'){for(const[a,b]of line(s.last[0],s.last[1],cx,cy))paint(dragG.current,a,b,s.v);s.last=[cx,cy];re()}
  else{const b=s.base.map(r=>[...r]);
   if(s.tool==='line')for(const[a,c]of line(s.start[0],s.start[1],cx,cy))paint(b,a,c,true);
   else{const x1=Math.min(s.start[0],cx),x2=Math.max(s.start[0],cx),y1=Math.min(s.start[1],cy),y2=Math.max(s.start[1],cy);for(let j=y1;j<=y2;j++)for(let i=x1;i<=x2;i++)paint(b,i,j,true)}
   dragG.current=b;re()}};
 const gUp=()=>{if(vdrag.current?.pan){vdrag.current=null;return}const s=stroke.current;stroke.current=null;const d=dragG.current;dragG.current=null;if(s&&d)commit({...docR.current,g:d});else re()};
 const setGrid=(n:G,key?:string)=>commit({...docR.current,g:n},key);
 const askThen=(m:string,fn:()=>void)=>{void confirmDialog({title:'Replace what is on the grid?',body:m,confirmLabel:'Replace',onConfirm:fn})};
 const gPath=useMemo(()=>gridPaths(g,cell),[g,cell]);
 // ---- 3D source preparation (vector source)
 useEffect(()=>{if(doc.src!=='vector'){setPrep(null);setPrepErr('');return}let dead=false;const t=setTimeout(async()=>{try{const r=await svgToShapes(vecSvg(doc.vec));const p=prepare(r.shapes,r.box,16);if(!dead){setPrep(p);setPrepErr(p?'':'There are no filled shapes to extrude yet. Draw a closed shape in Vector Mode.')}}catch(e){if(!dead){setPrep(null);setPrepErr('The vector could not be flattened for 3D: '+(e as Error).message)}}},180);return()=>{dead=true;clearTimeout(t)}},[doc.vec,doc.src]);
 // ---- vector helpers
 const vp=(e:React.PointerEvent|PointerEvent,svg:SVGSVGElement):[number,number]=>{const r=svg.getBoundingClientRect();return[(e.clientX-r.left)/r.width*ART,(e.clientY-r.top)/r.height*ART]};
 const setVec=(v:VS[],key?:string)=>commit({...docR.current,vec:v},key);
 const upd=(idv:number,f:(s:VS)=>VS,key?:string)=>setVec(docR.current.vec.map(s=>s.id===idv?f(s):s),key);
 const delSel=()=>{if(!sel.length)return;setVec(docR.current.vec.filter(s=>!sel.includes(s.id)));setSel([]);setNsel(-1)};
 const moveSel=(dx:number,dy:number)=>setVec(docR.current.vec.map(s=>!sel.includes(s.id)||s.lock?s:s.nodes?{...s,nodes:translateNodes(s.nodes,dx,dy)}:{...s,tx:s.tx+dx,ty:s.ty+dy}),'mv'+sel.join());
 const delNode=()=>{const s=docR.current.vec.find(q=>q.id===sel[0]);if(!s?.nodes||nsel<0)return;if(s.nodes.length<=2){setMsg('A path needs at least two nodes. Delete the shape instead.');return}upd(s.id,q=>({...q,nodes:q.nodes!.filter((_,i)=>i!==nsel)}));setNsel(-1)};
 const finishPen=(close:boolean)=>{const d=drawing;setDrawing(null);if(!d||d.nodes.length<2)return;const n=d.nodes;const c=docR.current.color;const s=mkShape('Path '+(docR.current.vec.length+1),n,close,close?c:'none',close?{}:{stroke:c,sw:6});commit({...docR.current,vec:[...docR.current.vec,s]});setSel([s.id]);setVt('select')};
 const vDown=(e:React.PointerEvent<SVGSVGElement>)=>{
  if(e.button!==0&&e.pointerType==='mouse')return;const svg=e.currentTarget;const[x,y]=vp(e,svg);const tg=e.target as SVGElement;const hit=tg.closest?.('[data-vid]')?.getAttribute('data-vid');const hn=tg.closest?.('[data-node]')?.getAttribute('data-node');const hh=tg.closest?.('[data-hnd]')?.getAttribute('data-hnd');
  const d=docR.current;
  if(vt==='pen'){svg.setPointerCapture(e.pointerId);
   if(drawing&&drawing.nodes.length>2&&Math.hypot(drawing.nodes[0].x-x,drawing.nodes[0].y-y)<10){finishPen(true);return}
   setDrawing({nodes:[...(drawing?.nodes||[]),node(x,y)]});vdrag.current={pen:true};return}
  if(vt==='pencil'){svg.setPointerCapture(e.pointerId);vdrag.current={pts:[[x,y]]};return}
  if(['rect','ellipse','poly','star','line'].includes(vt)){svg.setPointerCapture(e.pointerId);vdrag.current={shape:vt,x0:x,y0:y,x1:x,y1:y};re();return}
  if(vt==='node'&&sel.length){const s=d.vec.find(q=>q.id===sel[0]);
   if(s?.nodes){if(hh){const[i,w]=hh.split(':');svg.setPointerCapture(e.pointerId);vdrag.current={hnd:+i,w};setNsel(+i);return}
    if(hn!==null&&hn!==undefined){svg.setPointerCapture(e.pointerId);setNsel(+hn);vdrag.current={nd:+hn,sx:x,sy:y};return}
    const nr=nearest(s.nodes,s.closed,x-s.tx,y-s.ty);if(nr.d<10&&hit===String(s.id)){const nn=insertAt(s.nodes,nr.seg,nr.t);upd(s.id,q=>({...q,nodes:nn}));setNsel(nr.seg+1);return}}}
  if(hit){const idv=+hit;const s=d.vec.find(q=>q.id===idv)!;if(s.lock)return;const ns=e.shiftKey?(sel.includes(idv)?sel.filter(q=>q!==idv):[...sel,idv]):(sel.includes(idv)?sel:[idv]);setSel(ns);setNsel(-1);
   if(vt==='select'){svg.setPointerCapture(e.pointerId);vdrag.current={mv:true,sx:x,sy:y,ids:ns}}return}
  if(!e.shiftKey){setSel([]);setNsel(-1)}};
 const vMove=(e:React.PointerEvent<SVGSVGElement>)=>{const v=vdrag.current;const svg=e.currentTarget;const[x,y]=vp(e,svg);
  if(drawing)setDrawing(d=>d&&{...d,cur:[x,y]});
  if(!v)return;const d=docR.current;
  if(v.pen){const n=[...(drawing?.nodes||[])];const l=n[n.length-1];if(!l)return;const dx=x-l.x,dy=y-l.y;if(Math.hypot(dx,dy)>4){n[n.length-1]={...l,ox:dx,oy:dy,ix:-dx,iy:-dy,smooth:true};setDrawing({nodes:n,cur:[x,y]})}return}
  if(v.pts){v.pts.push([x,y]);re();return}
  if(v.shape){v.x1=x;v.y1=y;re();return}
  if(v.mv){const dx=x-v.sx,dy=y-v.sy;v.sx=x;v.sy=y;live({...d,vec:d.vec.map(s=>!v.ids.includes(s.id)?s:s.nodes?{...s,nodes:translateNodes(s.nodes,dx,dy)}:{...s,tx:s.tx+dx,ty:s.ty+dy})});return}
  const s=d.vec.find(q=>q.id===sel[0]);if(!s?.nodes)return;
  if(v.nd!==undefined){const dx=x-v.sx,dy=y-v.sy;v.sx=x;v.sy=y;live({...d,vec:d.vec.map(q=>q.id!==s.id?q:{...q,nodes:q.nodes!.map((m,i)=>i===v.nd?{...m,x:m.x+dx,y:m.y+dy}:m)})});return}
  if(v.hnd!==undefined){const i=v.hnd;live({...d,vec:d.vec.map(q=>q.id!==s.id?q:{...q,nodes:q.nodes!.map((m,k)=>{if(k!==i)return m;const lx=x-s.tx-m.x,ly=y-s.ty-m.y;const nn={...m};if(v.w==='o'){nn.ox=lx;nn.oy=ly;if(m.smooth){nn.ix=-lx;nn.iy=-ly}}else{nn.ix=lx;nn.iy=ly;if(m.smooth){nn.ox=-lx;nn.oy=-ly}}return nn})})})}};
 const vUp=()=>{const v=vdrag.current;vdrag.current=null;if(!v)return;const d=docR.current;
  if(v.pts&&v.pts.length>2){const p=rdp(v.pts,3);const closedP=Math.hypot(p[0][0]-p[p.length-1][0],p[0][1]-p[p.length-1][1])<12&&p.length>3;const n=smoothNodes(closedP?p.slice(0,-1):p);const s=mkShape('Pencil '+(d.vec.length+1),n,closedP,closedP?d.color:'none',closedP?{}:{stroke:d.color,sw:6});commit({...d,vec:[...d.vec,s]});setSel([s.id])}
  if(v.shape){const x0=Math.min(v.x0,v.x1),y0=Math.min(v.y0,v.y1),w=Math.abs(v.x1-v.x0),h=Math.abs(v.y1-v.y0);
   if(w>3||h>3){let s:VS;const c=d.color;const r=Math.hypot(v.x1-v.x0,v.y1-v.y0);
    if(v.shape==='rect')s=mkShape('Rectangle',rectNodes(x0,y0,w,h),true,c);
    else if(v.shape==='ellipse')s=mkShape('Ellipse',ellipseNodes(x0+w/2,y0+h/2,w/2,h/2),true,c);
    else if(v.shape==='poly')s=mkShape('Polygon',polyNodes(v.x0,v.y0,r,6,false),true,c);
    else if(v.shape==='star')s=mkShape('Star',polyNodes(v.x0,v.y0,r,5,true),true,c);
    else s=mkShape('Line',[node(v.x0,v.y0),node(v.x1,v.y1)],false,'none',{stroke:c,sw:6});
    commit({...d,vec:[...d.vec,s]});setSel([s.id])}}
  re()};
 const doBool=async(op:BOp)=>{const ss=docR.current.vec.filter(s=>sel.includes(s.id));if(ss.length<2){setMsg('Select two or more shapes first (Shift-click to add).');return}
  setMsg('Combining shapes…');try{const r=await boolOp(op,ss.map(s=>({k:'path',x:s.tx,y:s.ty,w:0,h:0,rot:0,r:0,n:0,nodes:s.nodes,closed:s.closed,d:s.d})),()=>[]);
   if(!r){setMsg('That operation leaves nothing (the shapes may not overlap).');return}
   const first=ss[0];const nm=({unite:'Union',subtract:'Subtract',intersect:'Intersect',exclude:'Exclude',convert:'Path'} as Record<string,string>)[op];
   const ns:VS={...first,id:vid(),name:nm,nodes:r.nodes,d:r.nodes?undefined:r.d,closed:true,tx:0,ty:0,stroke:first.stroke,sw:first.sw};
   const out=docR.current.vec.filter(s=>!sel.includes(s.id));const at=docR.current.vec.findIndex(s=>s.id===first.id);out.splice(Math.min(at,out.length),0,ns);commit({...docR.current,vec:out});setSel([ns.id]);setMsg(nm+' done. Undo restores the originals.')}catch(e){setMsg('The Boolean operation failed: '+(e as Error).message)}};
 const bumpOrder=(dir:1|-1)=>{const v=[...docR.current.vec];const i=v.findIndex(s=>s.id===sel[0]);const j=i+dir;if(i<0||j<0||j>=v.length)return;[v[i],v[j]]=[v[j],v[i]];setVec(v)};
 const dupSel=()=>{const ss=docR.current.vec.filter(s=>sel.includes(s.id));const cp=ss.map(s=>({...s,id:vid(),name:s.name+' copy',nodes:s.nodes?translateNodes(s.nodes,12,12):undefined,tx:s.nodes?s.tx:s.tx+12,ty:s.nodes?s.ty:s.ty+12}));commit({...docR.current,vec:[...docR.current.vec,...cp]});setSel(cp.map(s=>s.id))};
 const flipSel=(h:boolean)=>setVec(docR.current.vec.map(s=>{if(!sel.includes(s.id)||!s.nodes)return s;const b=pathBox(s.nodes,s.closed);return{...s,nodes:s.nodes.map(n=>h?{...n,x:2*b.cx-n.x,ix:-n.ix,ox:-n.ox}:{...n,y:2*b.cy-n.y,iy:-n.iy,oy:-n.oy})}}));
 const scaleSel=(k:number)=>setVec(docR.current.vec.map(s=>{if(!sel.includes(s.id)||!s.nodes)return s;const b=pathBox(s.nodes,s.closed);return{...s,nodes:scaleNodes(s.nodes,b.cx,b.cy,k)}}),'scl'+sel.join());
 const toggleSmooth=()=>{const s=docR.current.vec.find(q=>q.id===sel[0]);if(!s?.nodes||nsel<0)return;const m=s.nodes[nsel];const nn=[...s.nodes];if(m.smooth||m.ox||m.oy||m.ix||m.iy)nn[nsel]={...m,ix:0,iy:0,ox:0,oy:0,smooth:false};else{const a=s.nodes[(nsel+s.nodes.length-1)%s.nodes.length],b=s.nodes[(nsel+1)%s.nodes.length];const tx=(b.x-a.x)/5,ty=(b.y-a.y)/5;nn[nsel]={...m,ix:-tx,iy:-ty,ox:tx,oy:ty,smooth:true}}upd(s.id,q=>({...q,nodes:nn}))};
 const gridToVec=()=>{if(!count(docR.current.g)){setMsg('The grid is empty, so there is nothing to convert.');return}const v=gridToVector(docR.current.g,docR.current.color);commit({...docR.current,vec:[...docR.current.vec,...v],mode:'vector'});setView('2d');setRt('shape');setSel(v.map(s=>s.id));setMsg(`Traced ${v.length} outline${v.length===1?'':'s'} from the grid. The grid itself is unchanged.`)};
 const vecToGrid=async()=>{const r=await vectorToGrid(docR.current.vec,gw,gh);if(!r){setMsg('Nothing could be drawn into the grid: the vector layer is empty or too small.');return}const go=()=>{commit({...docR.current,g:r,mode:'grid'});setSel([]);setMsg('Vector drawn into the grid as filled cells.')};if(count(docR.current.g))askThen('Replace the current grid with the rasterised vector? You can undo this.',go);else go()};
 // ---- keyboard
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(tid(e.target))return;const m=e.ctrlKey||e.metaKey;
  if(m&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return}if(m&&e.key.toLowerCase()==='y'){e.preventDefault();redo();return}if(m&&e.key.toLowerCase()==='s'){e.preventDefault();doSave();return}
  if(m)return;const kk=e.key.toLowerCase();
  if(e.key==='Escape'){if(drawing)setDrawing(null);else{setMenu('');setDlg('');setSel([]);setNsel(-1)}return}
  if(kk==='?'){setDlg('keys');return}
  const cm=docR.current.mode;
  if(cm==='grid'){const mp:Record<string,GT>={b:'brush',e:'erase',g:'fill',i:'pick',h:'hand',s:'stamp',l:'line',r:'rect'};if(mp[kk])setGt(mp[kk])}
  else if(cm==='vector'){const mp:Record<string,VT>={v:'select',n:'node',p:'pen',b:'pencil',m:'rect',o:'ellipse',y:'poly',s:'star',l:'line'};if(mp[kk]){setVt(mp[kk]);if(drawing)setDrawing(null)}
   if(e.key==='Delete'||e.key==='Backspace'){if(nsel>=0&&vt==='node')delNode();else delSel()}if(e.key==='Enter'&&drawing)finishPen(false);
   if(sel.length&&e.key.startsWith('Arrow')){e.preventDefault();const st=e.shiftKey?10:1;moveSel(e.key==='ArrowLeft'?-st:e.key==='ArrowRight'?st:0,e.key==='ArrowUp'?-st:e.key==='ArrowDown'?st:0)}}};
  window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)});
 // ---- 3D
 const setO=(p:Partial<O3>,key?:string)=>commit({...docR.current,o3:{...docR.current.o3,...p}},key||'o3'+Object.keys(p).join());
 const o3=doc.o3;const sdepth=doc.depth;
 /** the 3D view as it stands, for "Send to". Flat shapes are drawn from their data. */
 const shot3d=(any=false)=>{const st=stage.current;if((!any&&docR.current.mode!=='3d')||!st?.hasMesh())return null;return st.png(true).then(async b=>{if(!b)return null;const u=URL.createObjectURL(b);try{const i=new Image();i.src=u;await i.decode();return{blob:b,kind:'png' as const,w:i.naturalWidth,h:i.naturalHeight}}finally{URL.revokeObjectURL(u)}})};
 useWorkOut('Shape',id,mode==='3d',doc,()=>shot3d());
 /** A flat project looked at in 3D: send what is on screen. It has no "Update from source", because the project itself draws flat. */
 const as3d=async()=>{await settled();const s=await shot3d(true);const w=await renderWork('Shape',id);return s?{...w,...s,source:undefined}:w};
 // ---- exports
 const stem=(title||'shape').replace(/[^\w-]+/g,'-').toLowerCase();
 const[hexT,setHexT]=useState('');useEffect(()=>{setHexT(doc.mcol||MATS.find(m=>m.name===doc.mat)?.col||'#F2E6D9')},[doc.mcol,doc.mat]);
 const[xs,setXs]=useState({fmt:'png',scale:2,bg:'transparent',bgc:'#ffffff'});const[xmsg,setXmsg]=useState('');
 const doExport=async()=>{setXmsg('');const d=docR.current;
  try{
   const src=['png','svg'].includes(xs.fmt)?screenSrc(d):d.src;const emptySrc=src==='grid'?!count(d.g):!d.vec.length;
   if(xs.fmt==='svg'){if(emptySrc)throw new Error('There is nothing to export yet: the current source is empty.');const s=docSvg(d,{bg:xs.bg==='solid'?xs.bgc:undefined});download(stem+'.svg',s,'image/svg+xml');setXmsg(`Exported SVG (${(s.length/1024).toFixed(1)} KB).`)}
   else if(xs.fmt==='png'){if(emptySrc)throw new Error('There is nothing to export yet: the current source is empty.');const wpx=Math.round((src==='vector'?ART:gw*20)*xs.scale),hpx=Math.round((src==='vector'?ART:gh*20)*xs.scale);if(wpx>8000||hpx>8000)throw new Error('That size is over 8000 px. Pick a smaller scale.');const b=await svgToPng(docSvg(d,{}),wpx,hpx,xs.bg==='solid'?xs.bgc:undefined);download(stem+'.png',b);setXmsg(`Exported PNG ${wpx}×${hpx} (${Math.ceil(b.size/1024)} KB, ${xs.bg==='solid'?'solid background':'transparent'}).`)}
   else if(xs.fmt==='json'){download(stem+'.json',JSON.stringify({...d,title},null,1),'application/json');setXmsg('Exported project JSON. Use “Replace with a file” in the ⋯ menu to bring it back.')}
   else{if(emptySrc)throw new Error('There is nothing to extrude yet: the current source is empty.');if(!stage.current?.hasMesh())throw new Error('The 3D shape is not ready (no WebGL, or the geometry failed). Check the 3D view.');
    if(xs.fmt==='png3d'){const b=await stage.current.png(xs.bg==='transparent');if(!b)throw new Error('The 3D view could not be captured.');download(stem+'-3d.png',b);setXmsg(`Exported 3D PNG (${Math.ceil(b.size/1024)} KB${xs.bg==='transparent'?', transparent':''}).`)}
    else if(xs.fmt==='glb'){setXmsg('Building GLB…');await sleep(30);const r=await stage.current.glb();download(stem+'.glb',new Blob([r.buf],{type:'model/gltf-binary'}));setXmsg(`Exported GLB (${Math.ceil(r.buf.byteLength/1024)} KB), ${r.info}.`)}
    else{setXmsg('Building STL…');await sleep(30);const r=await stage.current.stl();download(stem+'.stl',new Blob([r.buf],{type:'model/stl'}));setXmsg(`Exported STL (${Math.ceil(r.buf.byteLength/1024)} KB), ${r.info}.`)}}
  }catch(e){setXmsg('Export failed: '+(e as Error).message)}};
 const importFile=async(e:React.ChangeEvent<HTMLInputElement>)=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{const t=await f.text();
  if(/\.svg$/i.test(f.name)||/<svg[\s>]/i.test(t.slice(0,400))){const r=await svgToVec(t);if(!r)throw new Error('That SVG has no filled shapes I can use.');commit({...docR.current,vec:[...docR.current.vec,...r.vec],mode:'vector'});setMsg(`Imported ${r.vec.length} shape(s) from ${f.name}.${r.warnings.length?' '+r.warnings.length+' feature(s) were simplified.':''}`);setDlg('');return}
  const j=JSON.parse(t);let nd:SDoc|null=null;if(j&&j.v===2&&Array.isArray(j.g)&&Array.isArray(j.vec))nd={...blankDoc(),...j,o3:{...D3,...j.o3}};else if(j&&Array.isArray(j.cells)&&j.cells.length&&Array.isArray(j.cells[0]))nd={...blankDoc(j.cells.length),g:j.cells.map((r:unknown[])=>r.map(Boolean))};
  if(!nd)throw new Error('That file is not an AMELIO shape project or a grid JSON.');const nd2=nd;askThen('Replace the current project contents with this file? You can undo this.',()=>{commit(cloneShape(nd2));setSel([]);setNsel(-1);setMsg('File loaded.');setDlg('')})}catch(er){setMsg('Could not read that file: '+(er as Error).message)}};
 // ---- text / pattern dialog state
 const[tx,setTx]=useState(doc.txt);const[txG,setTxG]=useState<G|null>(null);const[txBusy,setTxBusy]=useState(false);
 useEffect(()=>{if(dlg!=='text')return;let dead=false;setTxBusy(true);const t=setTimeout(()=>{rasterText(tx.t,tx.font,gw,gh,tx.thr,tx.pad,tx.invert).then(r=>{if(!dead){setTxG(r);setTxBusy(false)}}).catch(()=>{if(!dead){setTxG(null);setTxBusy(false);setMsg('That font could not be loaded.')}})},120);return()=>{dead=true;clearTimeout(t)}},[dlg,tx,gw,gh]);
 const[pm,setPm]=useState(doc.pat);const[patSrc,setPatSrc]=useState<G>(doc.g);
 useEffect(()=>{if(dlg==='pattern')setPatSrc(docR.current.g)},[dlg]);
 const patTile=useMemo(()=>bounds(patSrc)?crop(patSrc):patSrc,[patSrc]);
 const patOut=useMemo(()=>{const tw=patTile[0]?.length||1,th=patTile.length||1;const cols=Math.max(1,Math.min(pm.cols,Math.floor((MAXG+pm.gx)/(tw+pm.gx))));const rows=Math.max(1,Math.min(pm.rows,Math.floor((MAXG+pm.gy)/(th+pm.gy))));return{g:makePattern(patTile,{...pm,cols,rows}),cols,rows,clamped:cols<pm.cols||rows<pm.rows}},[patTile,pm]);
 const[nsz,setNsz]=useState({w:gw,h:gh,mode:'keep' as 'keep'|'scale'|'clear',custom:false});
 const applySize=()=>{const w=Math.round(nsz.w),h=Math.round(nsz.h);if(!(w>=4&&w<=MAXG&&h>=4&&h<=MAXG)){setMsg(`Grid size must be 4 to ${MAXG} cells on each side.`);return}
  let sym=docR.current.sym;let note='';if((sym==='rad4'||sym==='rad8')&&w!==h){sym='none';note='Radial symmetry was turned off because the grid is not square.'}commit({...docR.current,g:resizeGrid(docR.current.g,w,h,count(docR.current.g)?nsz.mode:'clear'),sym});setDlg('');setZm(1);setMsg(note)};
 const symOK=(s:Sym)=>!(s.startsWith('rad')&&gw!==gh);
 // ---- render helpers
 const W2=cell*gw,H2=cell*gh;
 const stampPrev=useMemo(()=>{if(gt!=='stamp'||!hover)return null;const m=stampS.custom?doc.mods.find(q=>q.id===stampS.custom)?.g:MODULES.find(q=>q.id===stampS.mod)?.make(stampS.size);return m?xform(m,stampS.rot,stampS.mirror):null},[gt,hover,stampS,doc.mods]);
 const vecSel=doc.vec.find(s=>s.id===sel[0]);
 const lightKey=LIGHTS.find(([,p])=>p.az===o3.az&&p.el===o3.el&&p.inten===o3.inten&&p.fill===o3.fill)?.[0]||'Custom';
 const stageActive=view!=='2d';
 const vectorSource=doc.src==='vector';
 const src3Empty=vectorSource?!doc.vec.length:count(doc.g)===0;
 const gridTools:[GT,string,string,string][]=[['brush','brush','Brush','B'],['erase','erase','Eraser','E'],['fill','fill','Fill region','G'],['line','lineT','Line','L'],['rect','rect','Filled rectangle','R'],['pick','pick','Pick fill or empty','I'],['stamp','stamp','Place module','S'],['hand','hand','Pan','H']];
 const vecTools:[VT,string,string,string][]=[['select','sel','Select and move','V'],['node','node','Edit nodes','N'],['pen','pen','Pen (click, drag for curves)','P'],['pencil','pencil','Pencil (freehand)','B'],['rect','rect','Rectangle','M'],['ellipse','oval','Ellipse','O'],['poly','poly','Polygon (hexagon)','Y'],['star','star','Star','S'],['line','lineT','Line','L']];
 const cr=vdrag.current?.shape?vdrag.current:null;
 const ghostShape=()=>{const v=cr;if(!v)return null;const x0=Math.min(v.x0,v.x1),y0=Math.min(v.y0,v.y1),w=Math.abs(v.x1-v.x0),h=Math.abs(v.y1-v.y0);const c='var(--accent)';
  if(v.shape==='rect')return <rect x={x0} y={y0} width={w} height={h} fill="none" stroke={c} strokeDasharray="4 3"/>;
  if(v.shape==='ellipse')return <ellipse cx={x0+w/2} cy={y0+h/2} rx={w/2} ry={h/2} fill="none" stroke={c} strokeDasharray="4 3"/>;
  if(v.shape==='line')return <line x1={v.x0} y1={v.y0} x2={v.x1} y2={v.y1} stroke={c} strokeDasharray="4 3"/>;
  return <circle cx={v.x0} cy={v.y0} r={Math.hypot(v.x1-v.x0,v.y1-v.y0)} fill="none" stroke={c} strokeDasharray="4 3"/>};
 const simple=adv==='simple';
 const pill=(n:number,s:string)=>`${n} ${s}${n===1?'':'s'}`;
 const empty=count(doc.g)===0&&doc.vec.length===0;
 const matCol=doc.mcol||MATS.find(m=>m.name===doc.mat)?.col||'#F2E6D9';
 return <div className={'tv-app uis sle'+(simple?' mode-simple':'')}>
  <div className="tv-top">
   <div className="tv-tl"><a className="tv-ib" href="#/shape" aria-label="Back to Shape and Vector Lab" title="Back to Shape &amp; Vector Lab"><Ic n="back"/></a><span className="uis-bc" aria-hidden>Shape &amp; Vector Lab /</span><input className="tv-title" aria-label="Project name" value={title} maxLength={60} onChange={e=>setTitle(e.target.value)} onBlur={()=>{if(!title.trim())setTitle('Untitled shape')}}/>
    <span className={'tv-save'+(saveS==='failed'?' error':saveS==='saving'?' saving':'')} role="status"><Ic n="cloud" s={14}/> {saveLbl}{saveS==='failed'&&<button className="tv-b sm" onClick={doSave}>Retry</button>}</span></div>
   <div className="tv-tm"><button className="tv-ib" aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!hist.current.length} onClick={undo}><Ic n="undo"/></button><button className="tv-ib" aria-label="Redo" title="Redo (Ctrl+Shift+Z)" disabled={!fut.current.length} onClick={redo}><Ic n="redo"/></button>
    {mode!=='vector'&&<div className="tv-zoom" role="group" aria-label="Zoom"><button aria-label="Zoom out" onClick={()=>setZm(z=>Math.max(.5,+(z/1.25).toFixed(3)))}>−</button><span className="tv-zp" aria-live="polite">{Math.round(zm*100)}%</span><button aria-label="Zoom in" onClick={()=>setZm(z=>Math.min(4,+(z*1.25).toFixed(3)))}>+</button><button onClick={()=>setZm(1)} title="Fit the grid to the canvas">Fit</button></div>}</div>
   <div className="tv-tr"><Detail v={adv} set={setAdv} id="shape" more="guides, scaling, materials and lighting"/><SendTo studio="Shape" id={id} get={mode==='3d'?()=>sendLive('Shape',id,shot3d):view==='3d'?as3d:undefined} disabled={empty}/><button className="tv-b pri" onClick={()=>{setXmsg('');setXs(x=>({...x,fmt:mode==='3d'?'glb':'png'}));setDlg('export')}}>Export</button>
    <div className="tv-pop"><button className="tv-ib" aria-label="More" aria-haspopup="menu" aria-expanded={menu==='more'} onClick={()=>setMenu(menu==='more'?'':'more')}><Ic n="more"/></button>
     {menu==='more'&&<div className="tv-menu right" role="menu"><button role="menuitem" onClick={()=>{setMenu('');doSave()}}>Save now<em>Ctrl+S</em></button><button role="menuitem" onClick={()=>{setMenu('');setDlg('import')}}>Replace with a project, SVG or grid file…</button><button role="menuitem" onClick={()=>{setMenu('');setDlg('keys')}}>Keyboard shortcuts</button>
      <small>Stored in this browser on this device. There is no cloud sync, so export the JSON to keep a backup.</small></div>}</div>
    <button className="tv-ib" aria-label={rightOpen?'Hide inspector':'Show inspector'} aria-pressed={rightOpen} onClick={()=>setRightOpen(!rightOpen)}><Ic n="panel"/></button></div></div>
  <div className="sle-modes" role="tablist" aria-label="Editing mode">{([['grid','Grid Builder'],['vector','Vector Mode'],['3d','3D Studio']] as [Mode,string][]).map(([k,l])=><button key={k} role="tab" aria-selected={mode===k} className={mode===k?'on':''} onClick={()=>setMode(k)}>{l}</button>)}
   <span data-adv className="sle-src" title="The 3D view is built from the source you choose here">3D source: <select aria-label="3D source" value={doc.src} onChange={e=>commit({...doc,src:e.target.value as 'grid'|'vector'})}><option value="grid">Grid ({count(doc.g)} cells)</option><option value="vector">Vector ({pill(doc.vec.length,'shape')})</option></select></span></div>
  {msg&&<div className="sle-msg" role="status">{msg}<button className="tv-ib" aria-label="Dismiss message" onClick={()=>setMsg('')}>×</button></div>}
  <div className="sle-body">
   <div className="sle-rail" role="toolbar" aria-label="Tools" aria-orientation="vertical">
    {mode==='vector'?vecTools.map(([k,ic,l,sc])=><button key={k} className={'tv-ib'+(vt===k?' on':'')} aria-pressed={vt===k} aria-label={l} title={l+' ('+sc+')'} onClick={()=>{setVt(k);setDrawing(null)}}><Ic n={ic}/><span>{l.split(/[ :,(]/)[0]}</span></button>)
     :mode==='grid'?gridTools.map(([k,ic,l,sc])=><button key={k} className={'tv-ib'+(gt===k?' on':'')} aria-pressed={gt===k} aria-label={l} title={l+' ('+sc+')'} onClick={()=>setGt(k)}><Ic n={ic}/><span>{({brush:'Draw',erase:'Erase',fill:'Fill',line:'Line',rect:'Box',pick:'Pick',stamp:'Stamp',hand:'Move view'} as Record<string,string>)[k]}</span></button>)
     :<><button className="tv-ib" aria-label="Fit the 3D view" title="Fit the shape in view" onClick={()=>stage.current?.fit()}><Ic n="fit"/><span>Fit</span></button>{['Isometric','Front','Side','Top'].map(v=><button key={v} className="tv-ib sle-v" aria-label={v+' view'} title={v+' view'} onClick={()=>stage.current?.view(v)}>{v==='Isometric'?'Corner':v}</button>)}</>}
   </div>
   <div className="sle-main">
    <div className="sle-bar" role="toolbar" aria-label="Canvas options">
     {mode!=='vector'&&<><button className="tv-b sm" onClick={()=>{setNsz({w:gw,h:gh,mode:'keep',custom:!SIZES.includes(gw)||gw!==gh});setDlg('size')}} title="Change the grid size">{gw} × {gh} ▾</button>
      <label className="sle-sel"><span className="vh">Symmetry</span><select aria-label="Symmetry" value={doc.sym} onChange={e=>commit({...doc,sym:e.target.value as Sym})}>{SYMS.map(([k,l])=><option key={k} value={k} disabled={!symOK(k)}>{k==='none'?'Symmetry: off':l}</option>)}</select></label></>}
     <button className={'tv-b sm'+(showGrid?' on':'')} aria-pressed={showGrid} onClick={()=>setShowGrid(!showGrid)}><Ic n="grid" s={14}/> Grid</button>
     <button data-adv className={'tv-b sm'+(guides?' on':'')} aria-pressed={guides} onClick={()=>setGuides(!guides)}>Centre guides</button>
     {mode==='vector'&&<span className="sle-hint">{drawing?'Click to add points, drag for a curve, click the first point to close. Enter finishes an open path, Esc cancels.':vt==='node'?'Select a shape, then drag its nodes and handles. Click an edge to add a node.':'Draw on the 400 × 400 artboard.'}</span>}
     <div className="tv-seg sle-view" role="group" aria-label="View">{([['2d','2D Preview'],['split','Split'],['3d','3D View']] as const).map(([k,l])=><button key={k} aria-pressed={view===k} className={view===k?'on':''} onClick={()=>setView(k)}>{l}</button>)}</div>
    </div>
    <div className={'sle-stagewrap v-'+view}>
     <div className="sle-2d" ref={cvs}>
      {mode!=='vector'?<div className="sle-gridbox" style={{width:W2+2,height:H2+2}}>
       <svg className={'sle-grid t-'+gt} role="application" aria-label={`Drawing grid, ${gw} by ${gh} cells. ${count(g)} cells filled. Use the arrow keys to move and Space to toggle.`} width={W2} height={H2} viewBox={`0 0 ${W2} ${H2}`} tabIndex={0}
        onPointerDown={gDown} onPointerMove={gMove} onPointerUp={gUp} onPointerCancel={gUp} onPointerLeave={()=>setHover(null)}
        onKeyDown={e=>{const c=hover&&hover[0]>=0&&hover[1]>=0?hover:[0,0];const k=e.key;let[x,y]=c;if(k==='ArrowLeft')x--;else if(k==='ArrowRight')x++;else if(k==='ArrowUp')y--;else if(k==='ArrowDown')y++;else if(k===' '||k==='Enter'){e.preventDefault();if(c[0]<gw&&c[1]<gh){const n=doc.g.map(r=>[...r]);const v=!n[c[1]][c[0]];paint(n,c[0],c[1],v);commit({...doc,g:n})}return}else return;e.preventDefault();setHover([Math.max(0,Math.min(gw-1,x)),Math.max(0,Math.min(gh-1,y))])}}>
        <rect width={W2} height={H2} fill="var(--cv-bg,#fff)"/>
        {showGrid&&<path d={Array.from({length:gw+1},(_,i)=>`M${i*cell} 0V${H2}`).join('')+Array.from({length:gh+1},(_,i)=>`M0 ${i*cell}H${W2}`).join('')} stroke="currentColor" strokeOpacity=".16" strokeWidth="1" fill="none"/>}
        <path d={gPath} fill={mode==='3d'?matCol:doc.color} fillOpacity={mode==='3d'?.85:1}/>
        {(doc.sym!=='none'||guides)&&<g stroke="var(--accent)" strokeWidth="1" strokeDasharray="5 4" fill="none" pointerEvents="none">{(doc.sym==='v'||doc.sym==='both'||doc.sym.startsWith('rad')||guides)&&<line x1={W2/2} x2={W2/2} y1="0" y2={H2}/>}{(doc.sym==='h'||doc.sym==='both'||doc.sym.startsWith('rad')||guides)&&<line y1={H2/2} y2={H2/2} x1="0" x2={W2}/>}{doc.sym==='rad8'&&<><line x1="0" y1="0" x2={W2} y2={H2}/><line x1={W2} y1="0" x2="0" y2={H2}/></>}</g>}
        {hover&&hover[0]>=0&&hover[1]>=0&&hover[0]<gw&&hover[1]<gh&&gt!=='hand'&&!stampPrev&&<rect x={hover[0]*cell} y={hover[1]*cell} width={cell} height={cell} fill={gt==='erase'?'none':'var(--accent)'} fillOpacity=".35" stroke={gt==='erase'?'var(--accent)':'none'} strokeWidth="2" pointerEvents="none"/>}
        {stampPrev&&hover&&<path transform={`translate(${hover[0]*cell} ${hover[1]*cell})`} d={gridPaths(stampPrev,cell)} fill="var(--accent)" fillOpacity=".45" pointerEvents="none"/>}
       </svg></div>
      :<div className="sle-vwrap"><svg className="sle-vec" viewBox={`0 0 ${ART} ${ART}`} role="application" aria-label={`Vector artboard. ${pill(doc.vec.length,'shape')}.`} onPointerDown={vDown} onPointerMove={vMove} onPointerUp={vUp} onPointerCancel={vUp} onDoubleClick={()=>{if(drawing)finishPen(false)}} tabIndex={0}>
        <rect width={ART} height={ART} fill="var(--cv-bg,#fff)"/>
        {showGrid&&<path d={Array.from({length:ART/20+1},(_,i)=>`M${i*20} 0V${ART}M0 ${i*20}H${ART}`).join('')} stroke="currentColor" strokeOpacity=".08" fill="none"/>}
        {guides&&<g stroke="var(--accent)" strokeDasharray="5 4"><line x1={ART/2} x2={ART/2} y1="0" y2={ART}/><line y1={ART/2} y2={ART/2} x1="0" x2={ART}/></g>}
        {doc.vec.map(s=>!s.hide&&<path key={s.id} data-vid={s.id} d={shapeD(s)} transform={`translate(${s.tx} ${s.ty})`} fill={s.fill} fillRule="evenodd" stroke={s.stroke==='none'||!s.sw?(sel.includes(s.id)?'var(--accent)':'none'):s.stroke} strokeWidth={s.stroke==='none'||!s.sw?1.5:s.sw} strokeLinejoin="round" opacity={s.op} style={{cursor:vt==='select'?'move':'default'}}/>)}
        {vt==='node'&&vecSel?.nodes&&<g>{vecSel.nodes.map((n,i)=><g key={i}>{nsel===i&&<>{(n.ix||n.iy)?<g><line x1={n.x+vecSel.tx} y1={n.y+vecSel.ty} x2={n.x+n.ix+vecSel.tx} y2={n.y+n.iy+vecSel.ty} stroke="var(--accent)"/><circle data-hnd={i+':i'} cx={n.x+n.ix+vecSel.tx} cy={n.y+n.iy+vecSel.ty} r="5" fill="#fff" stroke="var(--accent)"/></g>:null}{(n.ox||n.oy)?<g><line x1={n.x+vecSel.tx} y1={n.y+vecSel.ty} x2={n.x+n.ox+vecSel.tx} y2={n.y+n.oy+vecSel.ty} stroke="var(--accent)"/><circle data-hnd={i+':o'} cx={n.x+n.ox+vecSel.tx} cy={n.y+n.oy+vecSel.ty} r="5" fill="#fff" stroke="var(--accent)"/></g>:null}</>}
         <rect data-node={i} x={n.x+vecSel.tx-5} y={n.y+vecSel.ty-5} width="10" height="10" fill={nsel===i?'var(--accent)':'#fff'} stroke="var(--accent)" strokeWidth="1.5" style={{cursor:'pointer'}}><title>{`Node ${i+1}`}</title></rect></g>)}</g>}
        {vt!=='node'&&sel.map(i=>{const s=doc.vec.find(q=>q.id===i);if(!s)return null;const b=s.nodes?pathBox(s.nodes,s.closed,s.tx,s.ty):null;return b&&b.w+b.h>0?<rect key={i} x={b.cx-b.w/2-3} y={b.cy-b.h/2-3} width={b.w+6} height={b.h+6} fill="none" stroke="var(--accent)" strokeDasharray="4 3" pointerEvents="none"/>:null})}
        {drawing&&<g pointerEvents="none"><path d={pathD(drawing.nodes.concat(drawing.cur?[node(drawing.cur[0],drawing.cur[1])]:[]),false)} fill="none" stroke="var(--accent)" strokeWidth="2"/>{drawing.nodes.map((n,i)=><rect key={i} x={n.x-4} y={n.y-4} width="8" height="8" fill={i===0?'var(--accent)':'#fff'} stroke="var(--accent)"/>)}</g>}
        {ghostShape()}
        {vdrag.current?.pts&&<path d={'M'+vdrag.current.pts.map((p:number[])=>p.join(' ')).join('L')} fill="none" stroke="var(--accent)" strokeWidth="2" pointerEvents="none"/>}
       </svg></div>}
      {empty&&mode!=='3d'&&<p className="sle-empty" role="note">{mode==='grid'?'Click squares to draw, or pick a ready shape below.':'Pick a tool on the left, then draw here.'}</p>}
     </div>
     <div className="sle-3d">
      <ShapeStage ref={stage} active={stageActive} src={doc.src} g={doc.g} vec={prep} depth={sdepth} color={matCol} o3={o3} wire={doc.wire} vlayer={doc.vlayer} vcol={vcol} onStats={setStats} onNote={setNote3}/>
      {stageActive&&<><div className="sle-hint3">Drag to rotate · scroll to zoom · right-drag to pan</div>{src3Empty&&<p className="sle-empty" role="note">{vectorSource?'Nothing to extrude yet. Draw a closed shape in Vector Mode.':'Nothing to extrude yet. Draw some cells in Grid Builder.'}</p>}{(prepErr&&vectorSource&&!src3Empty)&&<p className="sle-empty" role="note">{prepErr}</p>}{note3&&<p className="sle-note3" role="alert">{note3}</p>}<div className="sle-stats" aria-live="polite">{stats}</div></>}
     </div>
    </div>
    {mode!=='vector'&&<div className="sle-presets" role="group" aria-label="Preset shapes"><span className="sle-lbl">Ready shapes</span>{PRESET_NAMES.map(n=><button key={n} className="sle-pre" title={'Place '+n+' on the grid'} aria-label={'Preset '+n} onClick={()=>{const go=()=>setGrid(makePreset(n,gw,gh));if(count(doc.g))askThen(`Replace the current drawing with the ${n} preset? You can undo this.`,go);else go()}}><svg viewBox={`0 0 ${gw} ${gh}`} width="34" height="34" aria-hidden><path d={gridPaths(makePreset(n,gw,gh))} fill="currentColor"/></svg><small>{n}</small></button>)}</div>}
    <div className="sle-quick" role="group" aria-label="Quick tools"><span className="sle-lbl">Do more</span>
     {([['Text to Shape','text','Letters become cells',()=>{setTx(doc.txt);setDlg('text')}],['Pattern Generator','grid','Repeat and mirror a tile',()=>setDlg('pattern')],['Modular System','stamp','Stamp reusable pieces',()=>setDlg('modules')],['Export Assets','up','PNG, SVG, JSON, 3D',()=>{setXmsg('');setDlg('export')}]] as [string,string,string,()=>void][]).map(([t,ic,s,f])=><button key={t} data-adv={t==='Export Assets'||undefined} className="sle-q" onClick={f}><Ic n={ic} s={18}/><b>{t}</b><small>{s}</small></button>)}
     {mode==='grid'&&<button className="sle-q" onClick={gridToVec}><Ic n="node" s={18}/><b>Grid → Vector</b><small>Trace outlines, keep the grid</small></button>}
    </div>
   </div>
   {rightOpen&&<aside className="sle-rp" aria-label="Inspector"><div className="tv-tabs sle-rt" role="tablist">{([['shape','Shape'],['3d','3D'],['style','Style'],['export','Export']] as [RT,string][]).map(([k,l])=><button key={k} role="tab" aria-selected={rt===k} className={rt===k?'on':''} onClick={()=>setRt(k)}>{l}</button>)}</div>
    <div className="sle-ins">
     {rt==='shape'&&(mode==='vector'?<>
      <h3 className="sle-h">Vector objects</h3>
      {!doc.vec.length&&<p className="ims-sub">No shapes yet. Use the pen, pencil or a shape tool, or trace the grid into vectors.</p>}
      <ul className="sle-layers">{[...doc.vec].reverse().map(s=><li key={s.id} className={sel.includes(s.id)?'on':''}><button className="sle-ln" onClick={e=>{setSel(e.shiftKey?(sel.includes(s.id)?sel.filter(q=>q!==s.id):[...sel,s.id]):[s.id]);setNsel(-1)}}><svg width="18" height="18" viewBox={`0 0 ${ART} ${ART}`} aria-hidden><path d={shapeD(s)} transform={`translate(${s.tx} ${s.ty})`} fill={s.fill==='none'?'none':s.fill} stroke={s.stroke==='none'?'none':s.stroke} strokeWidth="14"/></svg>{s.name}</button><button className="tv-ib" aria-label={(s.hide?'Show ':'Hide ')+s.name} aria-pressed={!!s.hide} onClick={()=>upd(s.id,q=>({...q,hide:!q.hide}))}><Ic n="eye" s={15}/></button><button className="tv-ib" aria-label={(s.lock?'Unlock ':'Lock ')+s.name} aria-pressed={!!s.lock} onClick={()=>upd(s.id,q=>({...q,lock:!q.lock}))}><Ic n="lock" s={15}/></button></li>)}</ul>
      {sel.length>=2&&<div className="sle-sec"><h4>Combine {sel.length} shapes</h4><div className="sle-bgrid">{([['unite','Union'],['subtract','Subtract'],['intersect','Intersect'],['exclude','Exclude']] as [BOp,string][]).map(([k,l])=><button key={k} className="tv-b sm" onClick={()=>doBool(k)} title={k==='subtract'?'The lowest selected shape is cut by every shape above it':l}>{l}</button>)}</div></div>}
      {vecSel&&<div className="sle-sec"><h4>{vecSel.name}</h4>
       <label className="tv-f"><span>Name</span><input value={vecSel.name} maxLength={40} onChange={e=>upd(vecSel.id,q=>({...q,name:e.target.value}),'nm'+vecSel.id)}/></label>
       <div className="sle-two"><label className="tv-f"><span>Fill</span><input type="color" value={hex(vecSel.fill==='none'?'#000000':vecSel.fill)} onChange={e=>upd(vecSel.id,q=>({...q,fill:e.target.value}),'fill'+vecSel.id)}/></label><label className="tv-f"><span>Stroke</span><input type="color" value={hex(vecSel.stroke==='none'?'#000000':vecSel.stroke)} onChange={e=>upd(vecSel.id,q=>({...q,stroke:e.target.value,sw:q.sw||4}),'st'+vecSel.id)}/></label></div>
       <div className="sle-two"><button className="tv-b sm" onClick={()=>upd(vecSel.id,q=>({...q,fill:q.fill==='none'?docR.current.color:'none'}))}>{vecSel.fill==='none'?'Add fill':'Remove fill'}</button><button className="tv-b sm" onClick={()=>upd(vecSel.id,q=>({...q,stroke:q.stroke==='none'?docR.current.color:'none',sw:q.sw||6}))}>{vecSel.stroke==='none'?'Add stroke':'Remove stroke'}</button></div>
       <label className="tv-f"><span>Stroke width {vecSel.sw}</span><input type="range" min="0" max="40" value={vecSel.sw} onChange={e=>upd(vecSel.id,q=>({...q,sw:+e.target.value}),'sw'+vecSel.id)}/></label>
       <label className="tv-f"><span>Opacity {Math.round(vecSel.op*100)}%</span><input type="range" min="5" max="100" value={vecSel.op*100} onChange={e=>upd(vecSel.id,q=>({...q,op:+e.target.value/100}),'op'+vecSel.id)}/></label>
       <div className="sle-bgrid"><button className="tv-b sm" onClick={()=>flipSel(true)}>Flip ↔</button><button className="tv-b sm" onClick={()=>flipSel(false)}>Flip ↕</button><button className="tv-b sm" onClick={()=>scaleSel(1.1)}>Larger</button><button className="tv-b sm" onClick={()=>scaleSel(1/1.1)}>Smaller</button><button className="tv-b sm" onClick={()=>bumpOrder(1)}>Forward</button><button className="tv-b sm" onClick={()=>bumpOrder(-1)}>Back</button><button className="tv-b sm" onClick={dupSel}>Duplicate</button><button className="tv-b sm dng" onClick={delSel}>Delete</button></div>
       {vecSel.d&&<p className="ims-sub">This is a compound shape (from a Boolean, a trace with holes or an import). It can be moved, styled and combined, but its nodes cannot be edited one by one.</p>}
       {vt==='node'&&vecSel.nodes&&<div className="sle-bgrid"><button className="tv-b sm" disabled={nsel<0} onClick={toggleSmooth}>Corner ⇄ smooth</button><button className="tv-b sm" disabled={nsel<0} onClick={delNode}>Delete node</button><button className="tv-b sm" onClick={()=>upd(vecSel.id,q=>({...q,closed:!q.closed}))}>{vecSel.closed?'Open path':'Close path'}</button></div>}
      </div>}
      <div className="sle-sec"><h4>Convert</h4><div className="sle-bgrid"><button className="tv-b sm" onClick={gridToVec}>Trace grid into vectors</button><button className="tv-b sm" onClick={vecToGrid}>Draw vectors into grid…</button></div><p className="ims-sub">Tracing keeps your grid. Drawing vectors into the grid replaces it (undoable) and may lose curve detail at this resolution.</p></div>
     </>:<>
      <h3 className="sle-h">Grid</h3>
      <dl data-adv className="sle-kv"><div><dt>Size</dt><dd>{gw} × {gh} cells</dd></div><div><dt>Filled</dt><dd>{count(doc.g)} cells ({Math.round(count(doc.g)/(gw*gh)*100)}%)</dd></div><div><dt>Symmetry</dt><dd>{SYMS.find(s=>s[0]===doc.sym)?.[1]}</dd></div></dl>
      <label className="tv-f"><span>Colour</span><input type="color" value={hex(doc.color)} onChange={e=>commit({...doc,color:e.target.value},'ink')}/></label>
      <div className="sle-bgrid"><button className="tv-b sm" onClick={()=>setGrid(flipH(doc.g))}>Flip ↔</button><button className="tv-b sm" onClick={()=>setGrid(flipV(doc.g))}>Flip ↕</button><button className="tv-b sm" disabled={gw!==gh} title={gw!==gh?'Rotate needs a square grid':''} onClick={()=>setGrid(rot90(doc.g))}>Rotate 90°</button><button className="tv-b sm" onClick={()=>setGrid(invert(doc.g))}>Invert</button><button className="tv-b sm" disabled={!count(doc.g)} onClick={()=>setGrid(fitToGrid(doc.g,1))}>Trim and fit</button><button className="tv-b sm dng" disabled={!count(doc.g)} onClick={()=>{void confirmDialog({title:'Clear the whole grid?',body:'You can undo this.',confirmLabel:'Clear grid',danger:true,onConfirm:()=>setGrid(blank(gw,gh))})}}>Clear</button></div>
      <div data-adv className="sle-sec"><h4>Scale the drawing</h4><div className="sle-bgrid"><button className="tv-b sm" disabled={!count(doc.g)} onClick={()=>{const c=crop(doc.g);setGrid(place(fitTo(c,Math.max(1,Math.round(c[0].length/2)),Math.max(1,Math.round(c.length/2))),gw,gh))}}>Half size</button><button className="tv-b sm" disabled={!count(doc.g)} onClick={()=>{const c=crop(doc.g);setGrid(place(fitTo(c,Math.min(gw,c[0].length*2),Math.min(gh,c.length*2)),gw,gh))}}>Double size</button></div></div>
      {mode==='grid'&&(!simple||gt==='stamp')&&<div className="sle-sec"><h4>Stamp tool</h4>
       <label className="tv-f"><span>Module</span><select value={stampS.custom?'c:'+stampS.custom:stampS.mod} onChange={e=>{const v=e.target.value;setStampS(s=>v.startsWith('c:')?{...s,custom:v.slice(2)}:{...s,custom:'',mod:v})}}>{MODULES.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}{doc.mods.map(m=><option key={m.id} value={'c:'+m.id}>{m.name} (saved)</option>)}</select></label>
       <label className="tv-f"><span>Size {stampS.size} cells</span><input type="range" min="2" max="16" value={stampS.size} disabled={!!stampS.custom} onChange={e=>setStampS(s=>({...s,size:+e.target.value}))}/></label>
       <div className="sle-bgrid"><button className="tv-b sm" onClick={()=>setStampS(s=>({...s,rot:(s.rot+1)%4}))}>Rotate ({stampS.rot*90}°)</button><button className={'tv-b sm'+(stampS.mirror?' on':'')} aria-pressed={stampS.mirror} onClick={()=>setStampS(s=>({...s,mirror:!s.mirror}))}>Mirror</button><button className={'tv-b sm'+(stampS.replace?' on':'')} aria-pressed={stampS.replace} onClick={()=>setStampS(s=>({...s,replace:!s.replace}))} title="Replace: empty cells of the module also clear the grid">Replace area</button><button className="tv-b sm" onClick={()=>setDlg('newmod')}>Save grid as module</button></div>
       <button className="tv-b sm pri" onClick={()=>setGt('stamp')}>Use stamp tool</button></div>}
     </>)}
     {rt==='3d'&&<>
      <h3 className="sle-h">3D shape</h3>
      <div className="tv-seg" role="group" aria-label="Surface"><button aria-pressed={o3.surf==='smooth'} className={o3.surf==='smooth'?'on':''} onClick={()=>setO({surf:'smooth'})} title="One clean solid following the outline of the shape">Smooth outline</button><button aria-pressed={o3.surf==='blocks'&&!vectorSource} className={o3.surf==='blocks'&&!vectorSource?'on':''} disabled={vectorSource} title={vectorSource?'Block geometry needs the grid source':'One box per filled cell'} onClick={()=>setO({surf:'blocks'})}>Blocks</button></div>
      <label className="tv-f"><span>Extrude depth {sdepth.toFixed(1)}</span><input type="range" min=".5" max="12" step=".1" value={sdepth} onChange={e=>commit({...doc,depth:+e.target.value},'depth')}/></label>
      <label className="tv-f"><span>Bevel {o3.bevel.toFixed(2)}</span><input type="range" min="0" max=".45" step=".01" value={o3.bevel} disabled={o3.surf==='blocks'&&!vectorSource} onChange={e=>setO({bevel:+e.target.value})}/></label>
      {o3.bevel>0&&o3.bevel>=sdepth/2-.001&&<p className="ims-sub">Bevel is limited to half the depth ({(sdepth/2).toFixed(2)}), so the mesh stays valid.</p>}
      <label className="tv-f"><span>Roundness {o3.soft.toFixed(2)}</span><input type="range" min="0" max="1" step=".05" value={o3.soft} disabled={o3.surf==='blocks'&&!vectorSource} onChange={e=>setO({soft:+e.target.value})}/></label>
      <p className="ims-sub">Roundness softens every corner of the outline before it is extruded. It is off for block geometry, where each cell stays a box.</p>
      <div data-adv><label className="tv-f"><span>Bevel segments {o3.bseg}</span><input type="range" min="1" max="6" value={o3.bseg} onChange={e=>setO({bseg:+e.target.value})}/></label>
       <label className="tv-f"><span>Taper {o3.taper.toFixed(2)}</span><input type="range" min=".3" max="1.5" step=".05" value={o3.taper} disabled={o3.surf==='blocks'&&!vectorSource} onChange={e=>setO({taper:+e.target.value})}/></label>
       <label className="tv-f"><span>Twist {o3.twist}°</span><input type="range" min="-180" max="180" value={o3.twist} disabled={o3.surf==='blocks'&&!vectorSource} onChange={e=>setO({twist:+e.target.value})}/></label>
       {vectorSource&&<><label className="tv-f"><span>Layer relief {doc.vlayer.toFixed(1)}</span><input type="range" min="0" max="3" step=".1" value={doc.vlayer} onChange={e=>commit({...doc,vlayer:+e.target.value},'vl')}/></label><label className="sle-chk"><input type="checkbox" checked={vcol} onChange={e=>setVcol(e.target.checked)}/> Keep each shape's own colour</label></>}</div>
      <div className="sle-sec"><h4>Camera</h4><div className="sle-bgrid">{['Isometric','Front','Side','Top'].map(v=><button key={v} className="tv-b sm" onClick={()=>stage.current?.view(v)}>{v}</button>)}<button className="tv-b sm" onClick={()=>stage.current?.fit()}>Fit</button><button className={'tv-b sm'+(o3.ortho?' on':'')} aria-pressed={o3.ortho} onClick={()=>setO({ortho:!o3.ortho})}>{o3.ortho?'Orthographic':'Perspective'}</button><button className={'tv-b sm'+(o3.auto?' on':'')} aria-pressed={o3.auto} onClick={()=>setO({auto:!o3.auto})}>Auto-rotate</button></div></div>
     </>}
     {rt==='style'&&<>
      <h3 className="sle-h">Material</h3>
      <label className="tv-f"><span>Material</span><select value={MATS.some(m=>m.name===doc.mat)?doc.mat:''} onChange={e=>{const d=cloneShape(docR.current);applyMat(d,e.target.value);commit(d)}}>{MATS.map(m=><option key={m.name}>{m.name}</option>)}</select></label>
      <div className="sle-mats" role="group" aria-label="Material swatches">{MATS.map(m=><button key={m.name} className={'sle-sw'+(doc.mat===m.name?' on':'')} aria-pressed={doc.mat===m.name} aria-label={m.name} title={m.name} style={{background:m.wire?`repeating-linear-gradient(45deg,${m.col} 0 2px,transparent 2px 6px)`:m.metal?`linear-gradient(135deg,#fff,${m.col} 45%,#555)`:m.trans?`linear-gradient(135deg,#ffffffcc,${m.col}66)`:m.clear?`radial-gradient(circle at 30% 30%,#fff,${m.col} 55%)`:m.col}} onClick={()=>{const d=cloneShape(docR.current);applyMat(d,m.name);commit(d)}}/>)}</div>
      <div className="sle-two"><label className="tv-f"><span>3D colour</span><input type="color" value={hex(matCol)} onChange={e=>commit({...doc,mcol:e.target.value},'mcol')}/></label><label className="tv-f"><span>Hex</span><input value={hexT} maxLength={7} aria-label="3D colour hex" onChange={e=>{const v=e.target.value;if(!/^#[0-9a-f]{0,6}$/i.test(v))return;setHexT(v);if(/^#[0-9a-f]{6}$/i.test(v))commit({...docR.current,mcol:v},'mcol')}} onBlur={()=>setHexT(matCol)}/></label></div>
      <label className="tv-f"><span>Opacity {Math.round(o3.op3*100)}%</span><input type="range" min="10" max="100" value={o3.op3*100} onChange={e=>setO({op3:+e.target.value/100})}/></label>
      <div data-adv><label className="tv-f"><span>Roughness {o3.rough.toFixed(2)}</span><input type="range" min="0" max="1" step=".01" value={o3.rough} onChange={e=>setO({rough:+e.target.value})}/></label><label className="tv-f"><span>Metalness {o3.metal.toFixed(2)}</span><input type="range" min="0" max="1" step=".01" value={o3.metal} onChange={e=>setO({metal:+e.target.value})}/></label><label className="tv-f"><span>Clear coat {o3.clear.toFixed(2)}</span><input type="range" min="0" max="1" step=".01" value={o3.clear} onChange={e=>setO({clear:+e.target.value})}/></label><label className="tv-f"><span>Transmission {o3.trans.toFixed(2)}</span><input type="range" min="0" max="1" step=".01" value={o3.trans} onChange={e=>setO({trans:+e.target.value})}/></label><label className="tv-f"><span>Surface texture {o3.bump.toFixed(2)}</span><input type="range" min="0" max="1" step=".01" value={o3.bump} onChange={e=>setO({bump:+e.target.value})}/></label></div>
      <h3 className="sle-h">Lighting</h3>
      <div className="sle-lights" role="group" aria-label="Lighting presets">{LIGHTS.map(([n,p])=><button key={n} className={'sle-lt'+(lightKey===n?' on':'')} aria-pressed={lightKey===n} title={n} onClick={()=>setO(p,'light')}><span style={{background:`radial-gradient(circle at ${50+Math.sin((p.az||0)*Math.PI/180)*30}% ${50-Math.sin((p.el||45)*Math.PI/180)*30}%,${p.lcol||'#fff'},${p.bgc})`}}/><small>{n}</small></button>)}</div>
      <p className="ims-sub">Lighting: {lightKey}</p>
      <div data-adv><label className="tv-f"><span>Light angle {o3.az}°</span><input type="range" min="0" max="360" value={o3.az} onChange={e=>setO({az:+e.target.value})}/></label><label className="tv-f"><span>Light height {o3.el}°</span><input type="range" min="5" max="90" value={o3.el} onChange={e=>setO({el:+e.target.value})}/></label><label className="tv-f"><span>Key intensity {o3.inten.toFixed(1)}</span><input type="range" min="0" max="5" step=".1" value={o3.inten} onChange={e=>setO({inten:+e.target.value})}/></label><label className="tv-f"><span>Fill light {o3.fill.toFixed(1)}</span><input type="range" min="0" max="3" step=".1" value={o3.fill} onChange={e=>setO({fill:+e.target.value})}/></label></div>
      <details className="sle-det" open><summary>Shadows</summary><label className="sle-chk"><input type="checkbox" checked={o3.shadow} onChange={e=>setO({shadow:e.target.checked})}/> Cast shadow</label><label className="tv-f"><span>Softness {o3.shSoft}</span><input type="range" min="0" max="8" value={o3.shSoft} onChange={e=>setO({shSoft:+e.target.value})}/></label><label className="tv-f"><span>Strength {Math.round(o3.shOp*100)}%</span><input type="range" min="0" max="90" value={o3.shOp*100} onChange={e=>setO({shOp:+e.target.value/100})}/></label></details>
      <details className="sle-det"><summary>Reflection and background</summary><label className="tv-f"><span>Environment reflection {o3.env.toFixed(1)}</span><input type="range" min="0" max="2" step=".1" value={o3.env} onChange={e=>setO({env:+e.target.value})}/></label><p className="ims-sub">A soft studio environment is reflected on glossy and metal materials. Ambient occlusion is not offered because it is not rendered here.</p><div className="tv-seg" role="group" aria-label="Ground">{([['shadow','Shadow'],['grid','Grid'],['none','None']] as const).map(([k,l])=><button key={k} className={o3.ground===k?'on':''} aria-pressed={o3.ground===k} onClick={()=>setO({ground:k})}>{l}</button>)}</div><label className="tv-f"><span>Background</span><input type="color" value={hex(o3.bgc)} onChange={e=>setO({bgc:e.target.value},'bgc')}/></label></details>
     </>}
     {rt==='export'&&<>
      <h3 className="sle-h">Export</h3><p className="ims-sub">Flat exports use the artwork on screen: {screenSrc(doc)==='vector'?`vector (${pill(doc.vec.length,'shape')})`:`grid ${gw} × ${gh}`}. Pick a format; options are in the dialog.</p>
      <div className="sle-bgrid">{([['png','PNG image'],['svg','SVG'],['json','JSON project'],['png3d','3D PNG'],['glb','GLB model'],['stl','STL model']] as [string,string][]).map(([k,l])=><button key={k} className="tv-b sm" onClick={()=>{setXs(x=>({...x,fmt:k}));setXmsg('');setDlg('export')}}>{l}</button>)}</div>
     </>}
    </div></aside>}
  </div>
  {dlg&&<div className="ims-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)setDlg('')}} onKeyDown={e=>{if(e.key==='Escape')setDlg('')}}>
   {dlg==='size'&&<div className="ims-dlg" role="dialog" aria-modal="true" aria-labelledby="sd-t"><h2 id="sd-t">Grid size</h2>
    <div className="sle-sizes" role="group" aria-label="Preset sizes">{SIZES.map(s=><button key={s} className={'tv-b sm'+(nsz.w===s&&nsz.h===s&&!nsz.custom?' on':'')} aria-pressed={nsz.w===s&&nsz.h===s&&!nsz.custom} onClick={()=>setNsz({...nsz,w:s,h:s,custom:false})}>{s} × {s}</button>)}<button className={'tv-b sm'+(nsz.custom?' on':'')} aria-pressed={nsz.custom} onClick={()=>setNsz({...nsz,custom:true})}>Custom</button></div>
    {nsz.custom&&<div className="ims-row"><input type="number" aria-label="Width in cells" min={4} max={MAXG} value={nsz.w} onChange={e=>setNsz({...nsz,w:+e.target.value})}/><span>×</span><input type="number" aria-label="Height in cells" min={4} max={MAXG} value={nsz.h} onChange={e=>setNsz({...nsz,h:+e.target.value})}/><small className="ims-sub">4 to {MAXG}</small></div>}
    {count(doc.g)>0&&(nsz.w!==gw||nsz.h!==gh)&&<fieldset className="sle-fs"><legend>Your drawing</legend>{([['keep','Keep as it is (centred, cropped if smaller)'],['scale','Scale it to the new grid (edges may change)'],['clear','Start with an empty grid']] as const).map(([k,l])=><label key={k}><input type="radio" name="rs" checked={nsz.mode===k} onChange={()=>setNsz({...nsz,mode:k})}/> {l}</label>)}</fieldset>}
    <div className="ims-row"><button className="tv-b" onClick={()=>setDlg('')}>Cancel</button><button className="tv-b pri" onClick={applySize}>Apply size</button></div></div>}
   {dlg==='text'&&<div className="ims-dlg wide" role="dialog" aria-modal="true" aria-labelledby="tx-t"><h2 id="tx-t">Text to Shape</h2>
    <div className="sle-two"><label className="tv-f"><span>Text</span><input autoFocus value={tx.t} maxLength={4} onChange={e=>setTx({...tx,t:e.target.value})}/></label><label className="tv-f"><span>Font</span><select value={tx.font} onChange={e=>setTx({...tx,font:e.target.value})}>{FONTS.map(f=><option key={f.slug} value={f.slug}>{f.name}</option>)}</select></label></div>
    <div className="sle-two"><label className="tv-f"><span>Threshold {tx.thr.toFixed(2)}</span><input type="range" min=".15" max=".85" step=".01" value={tx.thr} onChange={e=>setTx({...tx,thr:+e.target.value})}/></label><label className="tv-f"><span>Padding {tx.pad} cell{tx.pad===1?'':'s'}</span><input type="range" min="0" max="6" value={tx.pad} onChange={e=>setTx({...tx,pad:+e.target.value})}/></label></div>
    <label className="sle-chk"><input type="checkbox" checked={tx.invert} onChange={e=>setTx({...tx,invert:e.target.checked})}/> Invert (letters become the empty space)</label>
    <div className="sle-prev">{txG?<svg viewBox={`0 0 ${gw} ${gh}`} width="220" height="220" role="img" aria-label="Text preview"><rect width={gw} height={gh} fill="var(--cv-bg,#fff)"/><path d={gridPaths(txG)} fill="currentColor"/></svg>:<p className="ims-sub">{txBusy?'Rendering…':'No preview.'}</p>}</div>
    <p className="ims-sub">The result is ordinary grid cells, so you can keep editing it. It uses a font from the AMELIO library at {gw} × {gh} cells. The settings are saved with the project.</p>
    <div className="ims-row"><button className="tv-b" onClick={()=>setDlg('')}>Cancel</button><button className="tv-b pri" disabled={!txG||!count(txG)} onClick={()=>{const go=()=>{commit({...docR.current,g:txG!,txt:tx});setDlg('')};if(count(doc.g))askThen('Replace the current drawing with this text? You can undo this.',go);else go()}}>Replace grid with text</button></div></div>}
   {dlg==='pattern'&&<div className="ims-dlg wide" role="dialog" aria-modal="true" aria-labelledby="pt-t"><h2 id="pt-t">Pattern Generator</h2>
    <p className="ims-sub">The tile is your current drawing, trimmed to its edges ({patTile[0]?.length||0} × {patTile.length} cells).</p>
    <div className="sle-two"><label className="tv-f"><span>Pattern</span><select value={pm.mode} onChange={e=>setPm({...pm,mode:e.target.value as PatMode})}>{PAT_MODES.map(([k,l])=><option key={k} value={k} disabled={k==='rotate'&&(patTile[0]?.length!==patTile.length)}>{l}</option>)}</select></label><p className="ims-sub">{PAT_MODES.find(m=>m[0]===pm.mode)?.[2]}</p></div>
    <div className="sle-two"><label className="tv-f"><span>Columns {pm.cols}</span><input type="range" min="1" max="8" value={pm.cols} onChange={e=>setPm({...pm,cols:+e.target.value})}/></label><label className="tv-f"><span>Rows {pm.rows}</span><input type="range" min="1" max="8" value={pm.rows} onChange={e=>setPm({...pm,rows:+e.target.value})}/></label></div>
    <div className="sle-two"><label className="tv-f"><span>Column gap {pm.gx}</span><input type="range" min="0" max="6" value={pm.gx} onChange={e=>setPm({...pm,gx:+e.target.value})}/></label><label className="tv-f"><span>Row gap {pm.gy}</span><input type="range" min="0" max="6" value={pm.gy} onChange={e=>setPm({...pm,gy:+e.target.value})}/></label></div>
    <div className="sle-prev"><svg viewBox={`0 0 ${dims(patOut.g).w} ${dims(patOut.g).h}`} width="240" height="240" role="img" aria-label="Pattern preview"><rect width={dims(patOut.g).w} height={dims(patOut.g).h} fill="var(--cv-bg,#fff)"/><path d={gridPaths(patOut.g)} fill="currentColor"/>{Array.from({length:patOut.cols+1},(_,i)=>{const tw=(patTile[0]?.length||1)+pm.gx;return <line key={'c'+i} x1={i*tw-pm.gx/2} x2={i*tw-pm.gx/2} y1="0" y2={dims(patOut.g).h} stroke="var(--accent)" strokeWidth=".15" strokeDasharray=".6 .5"/>})}{Array.from({length:patOut.rows+1},(_,i)=>{const th=patTile.length+pm.gy;return <line key={'r'+i} y1={i*th-pm.gy/2} y2={i*th-pm.gy/2} x1="0" x2={dims(patOut.g).w} stroke="var(--accent)" strokeWidth=".15" strokeDasharray=".6 .5"/>})}</svg></div>
    <p className="ims-sub">Result {dims(patOut.g).w} × {dims(patOut.g).h} cells. Dashed lines show tile seams.{patOut.clamped&&' Columns or rows were reduced to fit the 64-cell grid limit.'}{!bounds(patSrc)&&' Draw something first: the tile is empty.'}</p>
    <div className="ims-row"><button className="tv-b" onClick={()=>setDlg('')}>Cancel</button><button className="tv-b" disabled={!bounds(patSrc)} onClick={()=>download(stem+'-pattern.svg',gridSvg(patOut.g,doc.color,20,doc.bg),'image/svg+xml')}>Download pattern SVG</button><button className="tv-b pri" disabled={!bounds(patSrc)} onClick={()=>{const o=patOut.g;const{w,h}=dims(o);const go=()=>{commit({...docR.current,g:o,pat:pm,sym:'none'});setDlg('');setZm(1)};if(count(doc.g))askThen(`Replace the current drawing with this pattern? The grid becomes ${w} by ${h}. You can undo this.`,go);else go()}}>Use as the grid</button></div></div>}
   {dlg==='modules'&&<div className="ims-dlg wide" role="dialog" aria-modal="true" aria-labelledby="md-t"><h2 id="md-t">Modular System</h2>
    <p className="ims-sub">Pick a module, then click the grid to place it. Rotate and mirror it before placing. Symmetry applies when it is on.</p>
    <div className="sle-mods" role="group" aria-label="Modules">{[...MODULES.map(m=>({id:m.id,name:m.name,g:m.make(8),custom:false})),...doc.mods.map(m=>({id:m.id,name:m.name,g:m.g,custom:true}))].map(m=>{const on=(m.custom?stampS.custom===m.id:!stampS.custom&&stampS.mod===m.id);return <button key={m.id} className={'sle-mod'+(on?' on':'')} aria-pressed={on} onClick={()=>setStampS(s=>m.custom?{...s,custom:m.id}:{...s,custom:'',mod:m.id})}><svg viewBox={`0 0 ${dims(m.g).w} ${dims(m.g).h}`} width="44" height="44" aria-hidden><path d={gridPaths(xform(m.g,stampS.rot,stampS.mirror))} fill="currentColor"/></svg><small>{m.name}</small></button>})}</div>
    <div className="sle-two"><label className="tv-f"><span>Size {stampS.size} cells</span><input type="range" min="2" max="16" value={stampS.size} onChange={e=>setStampS(s=>({...s,size:+e.target.value}))}/></label><div className="sle-bgrid"><button className="tv-b sm" onClick={()=>setStampS(s=>({...s,rot:(s.rot+1)%4}))}>Rotate ({stampS.rot*90}°)</button><button className={'tv-b sm'+(stampS.mirror?' on':'')} aria-pressed={stampS.mirror} onClick={()=>setStampS(s=>({...s,mirror:!s.mirror}))}>Mirror</button></div></div>
    <div className="ims-row"><button className="tv-b" onClick={()=>setDlg('')}>Close</button><button className="tv-b pri" onClick={()=>{setMode('grid');setGt('stamp');setView('2d');setDlg('')}}>Place on the grid</button></div></div>}
   {dlg==='newmod'&&<NameDlg title="Save as a module" label="Module name" init={'Module '+(doc.mods.length+1)} ok="Save module" onCancel={()=>setDlg('')} onOk={n=>{if(!bounds(doc.g)){setMsg('Draw something first. The grid is empty.');setDlg('');return}const m={id:'m'+vid(),name:n,g:crop(doc.g)};commit({...docR.current,mods:[...docR.current.mods,m]});setStampS(s=>({...s,custom:m.id}));setDlg('');setMsg('Saved “'+n+'” to this project’s modules.')}}/>}
   {dlg==='export'&&<div className="ims-dlg" role="dialog" aria-modal="true" aria-labelledby="ex-t"><h2 id="ex-t">Export</h2>
    <label className="tv-f"><span>Format</span><select value={xs.fmt} onChange={e=>{setXs({...xs,fmt:e.target.value});setXmsg('')}}><optgroup label="2D (artwork on screen)"><option value="png">PNG image</option><option value="svg">SVG vector</option><option value="json">JSON project</option></optgroup><optgroup label="3D"><option value="png3d">PNG render of the 3D view</option><option value="glb">GLB model</option><option value="stl">STL model</option></optgroup></select></label>
    {xs.fmt==='png'&&<label className="tv-f"><span>Scale ×{xs.scale}</span><input type="range" min="1" max="8" value={xs.scale} onChange={e=>setXs({...xs,scale:+e.target.value})}/></label>}
    {['png','svg','png3d'].includes(xs.fmt)&&<div className="tv-f"><span>Background</span><div className="tv-seg" role="group">{([['transparent','Transparent'],['solid','Solid colour']] as const).map(([k,l])=><button key={k} aria-pressed={xs.bg===k} className={xs.bg===k?'on':''} onClick={()=>setXs({...xs,bg:k})}>{l}</button>)}</div>{xs.bg==='solid'&&xs.fmt!=='png3d'&&<input type="color" aria-label="Background colour" value={xs.bgc} onChange={e=>setXs({...xs,bgc:e.target.value})}/>}{xs.fmt==='png3d'&&xs.bg==='solid'&&<small className="ims-sub">Uses the scene background colour.</small>}</div>}
    {['png3d','glb','stl'].includes(xs.fmt)&&<p className="ims-sub">3D files are built from the {vectorSource?'vector':'grid'} source with the current depth, bevel and surface. {xs.fmt==='glb'&&'The GLB is read back to check that it opens, and carries geometry and material. Lighting and shadows stay in the editor. '}{xs.fmt==='stl'&&'The STL is read back and its triangle count compared. STL has no colour or material. '}</p>}
    {xmsg&&<p className={'sle-xm'+(xmsg.startsWith('Export failed')?' bad':'')} role="status">{xmsg}</p>}
    <div className="ims-row"><button className="tv-b" onClick={()=>setDlg('')}>Close</button><button className="tv-b pri" onClick={doExport}>Export</button></div></div>}
   {dlg==='import'&&<div className="ims-dlg" role="dialog" aria-modal="true" aria-labelledby="im-t"><h2 id="im-t">Replace or add from a file</h2><p className="ims-sub">Choose a project JSON exported from here, a grid JSON, or an SVG (its filled shapes become editable vector shapes). Nothing is uploaded.</p><label className="tv-b pri sle-file"><input type="file" hidden accept=".json,.svg,application/json,image/svg+xml" onChange={importFile}/>Choose a file…</label><div className="ims-row"><button className="tv-b" onClick={()=>setDlg('')}>Cancel</button></div></div>}
   {dlg==='keys'&&<div className="ims-dlg" role="dialog" aria-modal="true" aria-labelledby="kb-t"><h2 id="kb-t">Keyboard shortcuts</h2><dl className="sle-kv">{[['B / E / G','Brush, eraser, fill (Grid)'],['L / R','Line, filled rectangle'],['S','Stamp module'],['I','Pick fill or empty'],['H','Pan'],['V / N / P','Select, node edit, pen (Vector)'],['M / O / Y','Rectangle, ellipse, polygon'],['Arrow keys','Move the grid cursor, or nudge a vector shape'],['Space / Enter','Toggle the cell under the cursor'],['Ctrl+Z / Ctrl+Y','Undo / redo'],['Ctrl+S','Save now'],['Delete','Delete the selected shape or node'],['Esc','Cancel a pen path, close dialogs'],['?','This list']].map(([k,v])=><div key={k}><dt><kbd>{k}</kbd></dt><dd>{v}</dd></div>)}</dl><div className="ims-row"><button className="tv-b pri" onClick={()=>setDlg('')}>Close</button></div></div>}
  </div>}
 </div>}
