// Sending work between studios: turn a saved project into a finished picture, then place that picture in another project.
// Vector work stays vector (an SVG with its fonts inside) wherever the other studio can show it. The project it came from is never changed.
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {idbDel,idbGet,idbSet} from './io';
import {settled} from './autosave';
import {acquire,release} from './tabs';
import {HItem,Studio,listAll} from './projectsHub';
import {FULL,SrcRef,WKind,Work,blobUrl,isFull,mimeOf,roomFor} from './shelf';
import * as TR from './trace';
import * as MB from './moodboard';
export type Target='Poster'|'UI / UX'|'Image'|'Moodboard'|'Trace';
const LOCK:Partial<Record<Studio,string>>={Poster:'poster','UI / UX':'ui',Image:'image',Moodboard:'mb',Trace:'vec',Logo:'vec'};
export const SRC_ROUTE:Partial<Record<Studio,string>>={Poster:'#/poster/','UI / UX':'#/uibuilder/',Image:'#/image/',Shape:'#/shape/',Whiteboard:'#/board/',Logo:'#/logo/',Trace:'#/trace/',Moodboard:'#/moodboard/',Drawing:'#/drawings/'};
const NONE='There is nothing to send yet. Draw or add something first.';
const svgBlob=(s:string)=>new Blob([s],{type:'image/svg+xml'});
// ---- pictures of a project
const loadImg=(u:string)=>new Promise<HTMLImageElement>((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('This picture could not be read. The file may be damaged.'));i.src=u});
const toBlob=(c:HTMLCanvasElement,t:string,q?:number)=>new Promise<Blob>((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('The browser could not make this picture. Try a smaller size.')),t,q));
/** The same work as pixels. Vector work is drawn at twice its size (at least 800 px, at most `max`); pictures only ever get smaller. */
export async function asPixels(w:Work,max=2400):Promise<Work>{
 const big=Math.max(w.w,w.h),k=w.kind==='svg'?Math.min(Math.max(2,800/big),max/big):Math.min(1,max/big);if(w.kind!=='svg'&&k===1)return w;
 const url=w.kind==='svg'?await blobUrl(w.blob):URL.createObjectURL(w.blob);try{const i=await loadImg(url);const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w.w*k));c.height=Math.max(1,Math.round(w.h*k));const g=c.getContext('2d')!;g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);
  const kind:WKind=w.kind==='jpg'?'jpg':'png';return{...w,blob:await toBlob(c,mimeOf(kind),.92),kind,w:c.width,h:c.height}}finally{if(url.startsWith('blob:'))URL.revokeObjectURL(url)}}
/** SVG stays SVG unless it is so heavy that a picture is lighter; pictures are reduced to a sensible size. */
export const forDesign=(w:Work,max=2400)=>w.kind==='svg'?(w.blob.size>4e6?asPixels(w,max):Promise.resolve(w)):asPixels(w,max);
/** Trace cleans every file it takes in, which would also remove a vector picture inside a poster, so mixed work goes in as pixels. */
export const forTrace=async(w:Work)=>w.kind==='svg'&&(w.blob.size>4e6||(await w.blob.text()).includes('data:image/svg+xml'))?asPixels(w):w;
/** A file from the person's computer as work. SVG files are cleaned with the same importer Trace uses. */
export async function workFromFile(f:File):Promise<Work>{
 const type=f.type.toLowerCase();const name=f.name.replace(/\.[^.]+$/,'')||'Picture';if(!/^image\/(png|jpeg|webp|gif|svg\+xml)$/.test(type))throw new Error(`“${f.name}” is not a picture we can read. Use SVG, PNG, JPG, WebP or GIF.`);await roomFor(f.size,f.name);
 const kind:WKind=type==='image/svg+xml'?'svg':type==='image/jpeg'?'jpg':'png';const blob=kind==='svg'?svgBlob(TR.sanitiseSvg(await f.text())):f;
 const u=URL.createObjectURL(blob);try{const i=await loadImg(u);const w=i.naturalWidth||512,h=i.naturalHeight||512;if(type!=='image/webp'&&type!=='image/gif')return{blob,kind,name,w,h};
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d')!.drawImage(i,0,0);return{blob:await toBlob(c,'image/png'),kind,name,w,h}}finally{URL.revokeObjectURL(u)}}
// Image, 3D shapes and whiteboards can only be drawn by their own editor, so the editor leaves a finished picture behind when you leave it.
type Out={blob:Blob;kind:WKind;w:number;h:number;at:number};const outKey=(s:Studio,id:string)=>`work-out:${s}:${id}`;
export const saveOut=(s:Studio,id:string,w:Pick<Work,'blob'|'kind'|'w'|'h'>)=>idbSet(outKey(s,id),{blob:w.blob,kind:w.kind,w:w.w,h:w.h,at:Date.now()} satisfies Out);
export const dropOut=(s:Studio,id:string)=>idbDel(outKey(s,id));
type Drawn=Pick<Work,'blob'|'kind'|'w'|'h'>;
/** The stored picture, unless the project was changed well after it was made (for example when the browser closed too early). */
const goodOut=async(s:Studio,id:string,updated?:number)=>{const o=await idbGet<Out>(outKey(s,id));const u=updated??(await items()).find(i=>i.studio===s&&i.id===id)?.updated;return o&&(!u||o.at>u-5000)?o:null};
/** For "Send to" inside those editors: draw now, store, and hand it over like any other project. */
export async function sendLive(s:Studio,id:string|undefined,make:()=>Promise<Drawn|null>|null):Promise<Work>{await settled();const w=await make();if(!w||!id)throw new Error(NONE);await saveOut(s,id,w);forgetItems();return renderWork(s,id)}
/** Keeps that picture fresh: made when the editor closes or its tab is hidden, and only if something changed. Drawing while you work is never slowed down.
 *  `later`: the picture does not need the page any more, so it is made after the next page has appeared. */
export function useWorkOut(studio:Studio,id:string|undefined,ready:boolean,mark:unknown,make:()=>Promise<Drawn|null>|null,later=false){
 const m=useRef(make);m.current=make;const dirty=useRef(false);const first=useRef(true);
 useEffect(()=>{if(!ready)return;if(first.current){first.current=false;if(id)void goodOut(studio,id).then(o=>{if(!o)dirty.current=true},()=>{});return}dirty.current=true},[mark,ready]);// eslint-disable-line
 useLayoutEffect(()=>{if(!id)return;const go=()=>{if(!dirty.current)return;dirty.current=false;const f=m.current;try{void f()?.then(w=>w&&saveOut(studio,id,w)).catch(()=>{dirty.current=true})}catch{dirty.current=true}};
  const hid=()=>{if(document.visibilityState==='hidden')go()};document.addEventListener('visibilitychange',hid);return()=>{document.removeEventListener('visibilitychange',hid);if(later)setTimeout(go,400);else go()}},[studio,id])}// eslint-disable-line
export type Part={page:number;name:string};
/** Pages of a poster or screens of a UI / UX project. Empty for everything that is one picture. */
export async function partsOf(s:Studio,id:string):Promise<Part[]>{
 if(s==='Poster'){const d=await(await import('./posterProjects')).loadDoc(id);return(d?.pages||[]).map((p,i)=>({page:p.id,name:p.name||'Page '+(i+1)}))}
 if(s==='UI / UX'){const d=await(await import('./uiProjects')).loadPay(id);return(Array.isArray(d?.frames)?d.frames:[]).map((f:{id:number;name:string})=>({page:f.id,name:f.name}))}
 return[]}
let hub:{t:number;p:Promise<HItem[]>}|null=null;
const items=()=>{const n=Date.now();if(!hub||n-hub.t>1200)hub={t:n,p:listAll().then(r=>r.items)};return hub.p};
export const forgetItems=()=>{hub=null};
/** Draws a saved project as it is now. `page` is a poster page or a UI / UX screen; the first one when it is missing. */
export async function renderWork(studio:Studio,id:string,page?:number):Promise<Work>{
 const meta=(await items()).find(i=>i.studio===studio&&i.id===id);if(!meta)throw new Error('The original project is not here any more. Your placed copy is safe.');
 const done=(blob:Blob,kind:WKind,w:number,h:number,name=meta.title,pg?:number):Work=>({blob,kind,w:Math.round(w),h:Math.round(h),name,source:{studio,id,title:meta.title,at:meta.updated,...(pg!=null?{page:pg}:{})}});
 switch(studio){
  case'Logo':case'Trace':{const p=TR.getProject(id)!;const L=p.layers.filter(l=>l.visible);const vec=L.filter(l=>l.type==='vector'&&p.objs.some(o=>o.layer===l.id));const use=vec.length?vec:L.filter(l=>l.ref);if(!use.length)throw new Error(NONE);
   const{buildSvg}=await import('./traceSvg');// a guide is faded only to make drawing over it easier, so when it is sent alone it goes at full strength
   const q=vec.length?p:{...p,layers:p.layers.map(l=>l.ref?{...l,opacity:1}:l)};const r=await buildSvg(q,{layers:use.map(l=>l.id),crop:true});return done(svgBlob(r.svg),'svg',r.w,r.h)}
  case'Poster':{const d=await(await import('./posterProjects')).loadDoc(id);const pg=d?.pages.find(p=>p.id===page)||d?.pages[0];if(!d||!pg)throw new Error(NONE);const i=d.pages.indexOf(pg);
   const{pageSvg}=await import('./posterExport');return done(svgBlob(await pageSvg(d,pg)),'svg',d.w,d.h,d.pages.length>1?`${meta.title}, ${pg.name||'page '+(i+1)}`:meta.title,pg.id)}
  case'UI / UX':{const p=await(await import('./uiProjects')).loadPay(id);const f=p?.frames?.find((q:{id:number})=>q.id===page)||p?.frames?.[0];if(!f||!f.blocks.some((b:{hide?:boolean})=>!b.hide))throw new Error('This screen is empty. Add a block first.');
   const{shot}=await import('./clientDeck');const s=await shot({key:'',group:'',title:f.name,vp:f.vp,theme:p.theme,intro:'',blocks:f.blocks,comps:p.comps||[],al:f.al,cw:f.cw,ch:f.ch},'filled','image/png');const b=await(await fetch(s.url)).blob();const k=s.w<=768?2:1;return done(b,'png',s.w*k,s.h*k,p.frames.length>1?`${meta.title}, ${f.name}`:meta.title,f.id)}
  case'Moodboard':{const b=MB.getBoard(id)!;if(!b.items.length)throw new Error('This board is empty. Add something first.');const{boardPng}=await import('./mbExport');const r=await boardPng(b,{title:false,scale:2});const i=await loadUrl(r.blob);return done(r.blob,'png',i.w,i.h)}
  case'Drawing':{const D=await import('./drawProjects');const d=await D.loadDrawing(id);const g=d&&D.geoOf(d);if(!d||!g)throw new Error(NONE);const{sheet,SHEET}=await import('./drawing');const{embedCss}=await import('./pack');
   const s=sheet(g,{...d.look,labels:{...d.look.labels,name:d.title||g.name},date:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})},{fontCss:await embedCss(['ibm-plex-mono']),animate:false});return done(svgBlob(s),'svg',SHEET.w,SHEET.h)}
  case'Shape':{const S=await import('./shapeProjects');const d=await S.loadShape(id);if(!d)throw new Error(NONE);if(d.mode!=='3d'){if(S.screenSrc(d)==='vector'?!d.vec.length:!d.g.some(r=>r.some(Boolean)))throw new Error(NONE);const s=S.docSvg(d);const m=s.match(/width="([\d.]+)" height="([\d.]+)"/);return done(svgBlob(s),'svg',+(m?.[1]||400),+(m?.[2]||400))}}
  // falls through: 3D shapes, images and boards use the picture their editor left
  default:{const o=await goodOut(studio,id,meta.updated);if(!o)throw new Error(`Open “${meta.title}” once first, then come back. Its editor makes the full-size picture.`);return done(o.blob,o.kind,o.w,o.h)}}}
const loadUrl=async(b:Blob)=>{const u=URL.createObjectURL(b);try{const i=await loadImg(u);return{w:i.naturalWidth,h:i.naturalHeight}}finally{URL.revokeObjectURL(u)}};
/** Has the original changed since this picture was made? */
export type Fresh='same'|'newer'|'gone';
export async function freshOf(r:SrcRef):Promise<Fresh>{const i=(await items()).find(x=>x.studio===r.studio&&x.id===r.id);return!i?'gone':i.updated>r.at?'newer':'same'}
export function useFresh(r?:SrcRef|null):Fresh|null{const[f,setF]=useState<Fresh|null>(null);const k=r?`${r.studio}:${r.id}:${r.at}`:'';
 useEffect(()=>{if(!r)return;let on=true;const go=()=>void freshOf(r).then(v=>on&&setF(v),()=>{});setF(null);go();window.addEventListener('focus',go);return()=>{on=false;window.removeEventListener('focus',go)}},[k]);return f}// eslint-disable-line
export const parseRef=(s:unknown):SrcRef|null=>{if(s&&typeof s==='object')return s as SrcRef;if(typeof s!=='string'||!s)return null;try{const r=JSON.parse(s);return r&&r.studio&&r.id?r:null}catch{return null}};
// ---- placing
export async function recents(t:Target,not?:{studio?:string;id?:string},n=5):Promise<HItem[]>{forgetItems();
 return(await items()).filter(i=>(i.studio===t||(t==='Trace'&&i.studio==='Logo'))&&!i.legacy&&!(not&&i.studio===not.studio&&i.id===not.id)).sort((a,b)=>b.updated-a.updated).slice(0,n)}
/** Runs `f` while this tab holds the project, after every pending save is stored. Fails calmly when another tab has it open. */
async function holding<T>(s:Studio,id:string,f:()=>Promise<T>):Promise<T>{const k=LOCK[s]+':'+id;await settled();if(!await acquire(k))throw new Error('That project is open in another tab. Close it there, then try again.');
 try{if(s==='Trace'||s==='Logo')await TR.traceStore.pull();else if(s==='Moodboard')await MB.mbStore.pull();return await f()}finally{void release(k,settled())}}
export type Placed={open:string;title:string;id:string;isNew:boolean};
/** The largest size that fits in `part` of the page, in the same proportions, centred. */
export const centred=(w:number,h:number,W:number,H:number,part=.7)=>{const k=Math.min(W*part/w,H*part/h);const a=Math.round(w*k),b=Math.round(h*k);return{x:Math.round((W-a)/2),y:Math.round((H-b)/2),w:a,h:b}};
export const layerOf=(w:Work,W:number,H:number)=>({id:'L'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:w.name.slice(0,28)||'Picture',kind:'img' as const,src:'',asp:w.h/w.w,x:.5,y:.5,w:Math.min(.6,.6*H/(W*(w.h/w.w))),rot:0,flip:false,op:100,bl:'source-over',vis:true,lock:false,pos:'above' as const,mask:null,col:'#C8321E',col2:'#191817',grad:false,...(w.source?{from:w.source}:{})});
/** Places the work in a project, or in a new one when `id` is null. The person stays where they are. */
export async function placeWork(t:Target,work:Work,id:string|null):Promise<Placed>{try{return await place(t,work,id)}catch(e){if(isFull(e))throw new Error(FULL);throw e}finally{forgetItems()}}
async function place(t:Target,work:Work,id:string|null):Promise<Placed>{
 const isNew=!id,name=work.name;
 if(t==='Poster'){const P=await import('./posterProjects'),{mk,mkPage}=await import('./posterTemplates');const w=await forDesign(work),src=await blobUrl(w.blob);const obj=(W:number,H:number)=>mk('image',{...centred(w.w,w.h,W,H),src,name:name.slice(0,40),fit:'contain',...(work.source?{from:work.source}:{})});
  if(!id){const d={presetId:'ig-45',w:1080,h:1350,pages:[mkPage({},[obj(1080,1350)])]};const n=await P.createDoc(name,'png',d);return{open:'#/poster/'+n,title:name,id:n,isNew}}
  return holding('Poster',id,async()=>{const d=await P.loadDoc(id);if(!d)throw new Error('That poster could not be opened.');const pages=d.pages.map((p,i)=>i?p:{...p,objs:[...p.objs,obj(d.w,d.h)]});await P.saveDoc(id,{...d,pages},d.title||'Untitled design',d.fmt||'png');return{open:'#/poster/'+id,title:d.title||'your poster',id,isNew}})}
 if(t==='UI / UX'){const U=await import('./uiProjects'),{B,bump}=await import('./uiTemplates');const w=await forDesign(work,1800),pic=await blobUrl(w.blob);const block=()=>B('pic',{pic,picAlt:name,...(work.source?{picFrom:JSON.stringify(work.source)}:{}),width:work.source?.studio==='Logo'?40:100});
  const put=async(n:string,p:import('./uiProjects').UPay,made?:number)=>{await U.savePay(n,p);const now=Date.now();await U.putMeta({id:n,title:p.title||'Untitled project',desc:p.desc,platform:p.platform,updated:now,created:made||now,screens:p.frames.length,links:U.countLinks(p.frames)})};
  if(!id){const p=U.blankPay(name.slice(0,60),'mobile');p.frames[0].blocks=[block()];const n=U.newId();await put(n,p);return{open:'#/uibuilder/'+n,title:name,id:n,isNew}}
  return holding('UI / UX',id,async()=>{const p=await U.loadPay(id);if(!p||p.v!==2||!Array.isArray(p.frames)||!p.frames.length)throw new Error('That project could not be opened. Open and save it once, then try again.');bump(Math.max(0,...p.frames.flatMap((f:any)=>f.blocks.map((b:any)=>b.id))));
   const at=Math.max(0,p.frames.findIndex((f:any)=>f.id===p.aid));const fs=p.frames.map((f:any,i:number)=>{if(i!==at)return f;const b=[...f.blocks];let n=b.length;while(n&&['footer','tabbar'].includes(b[n-1].c))n--;b.splice(n,0,block());return{...f,blocks:b}});await put(id,{...p,frames:fs});return{open:'#/uibuilder/'+id,title:p.title||'your project',id,isNew}})}
 if(t==='Image'){const I=await import('./imageProjects');const w=await asPixels(work);const now=Date.now();const{thumbOf}=await import('./shelf');
  if(!id){const n=I.newId();await idbSet(I.pkey(n),{title:name,s:{},src:w.blob,credit:work.source?`From “${work.source.title}”`:'Your own image (stays in this browser)',strokes:[],shapes:[],adjMask:null,lmask:{},layers:[],w:w.w,h:w.h});await I.putMeta({id:n,title:name,updated:now,created:now,w:w.w,h:w.h,thumb:await thumbOf(w.blob,320)||undefined});await saveOut('Image',n,w);return{open:'#/image/'+n,title:name,id:n,isNew}}
  return holding('Image',id,async()=>{const p=await idbGet<any>(I.pkey(id));const m=(await I.listProjects()).find(x=>x.id===id);if(!p||!m)throw new Error('That image could not be opened.');await idbSet(I.pkey(id),{...p,layers:[...(p.layers||[]),{...layerOf(w,m.w||1000,m.h||1000),blob:w.blob}]});await I.putMeta({...m,updated:now});await dropOut('Image',id);return{open:'#/image/'+id,title:m.title,id,isNew}})}
 if(t==='Moodboard'){const w=await forDesign(work);const put=async(b:MB.Board)=>{const asset=await MB.saveAsset(new File([w.blob],name+'.'+w.kind,{type:mimeOf(w.kind)}));MB.addItem(b.id,moodItem(w,asset,b));const it=b.items[b.items.length-1];if(b.items.length>1)MB.patchBoard(b.id,{cam:{...b.cam,x:Math.round(620-(it.x+it.w/2)*b.cam.k),y:Math.round(360-(it.y+it.h/2)*b.cam.k)}});await settled();return{open:'#/moodboard/'+b.id,title:b.title,id:b.id,isNew}};
  if(!id)return put(MB.createBoard({title:name}));return holding('Moodboard',id,async()=>{const b=MB.getBoard(id);if(!b)throw new Error('That board could not be opened.');return put(b)})}
 const w=await forTrace(work);const extra={source:work.source?`${work.source.studio}: ${work.source.title}`:'',...(work.source?{from:work.source}:{})};
 if(!id){const p=await TR.projectFromBlob(w.blob,{title:name,...extra});const l=p.layers.find(x=>x.ref);if(l?.ref&&work.source){l.ref.from=work.source;TR.touch(p)}await settled();return{open:'#/trace/'+p.id,title:p.title,id:p.id,isNew}}
 const p0=TR.getProject(id);return holding(p0?.kind==='logo'?'Logo':'Trace',id,async()=>{const p=TR.getProject(id);if(!p)throw new Error('That project could not be opened.');const l=TR.addReference(p,await TR.importRefFile(w.blob,name),extra);p.layers.splice(p.layers.indexOf(l),1);p.layers.unshift(l);l.opacity=.35;TR.touch(p);await settled();return{open:(p.kind==='logo'?'#/logo/':'#/trace/')+p.id,title:p.title,id:p.id,isNew}})}
/** A moodboard card for the work, to the right of what is already on the board. */
export function moodItem(w:Work,asset:string,b?:Pick<MB.Board,'items'>){const logo=w.source?.studio==='Logo';const k=Math.min(360/w.w,360/w.h);const its=b?.items||[];
 const x=its.length?Math.max(...its.map(i=>i.x+i.w))+40:80,y=its.length?Math.min(...its.map(i=>i.y)):80;const from=w.source?{from:w.source}:{};
 return logo?{type:'logo' as const,title:w.name,x,y,w:260,h:200,data:{asset,variant:'Primary',usage:'',dark:false,...from}}:{type:'image' as const,title:w.name,x,y,w:Math.max(120,Math.round(w.w*k)),h:Math.max(100,Math.round(w.h*k)+44),data:{ref:'upload',asset,alt:w.name,caption:'',fit:'contain',use:'reference',...from}}}
