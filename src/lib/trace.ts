// Trace & Vector: project model, local store, reference-image assets, SVG sanitising and geometry helpers.
// Projects live in IndexedDB ('trace-proj:<id>'); reference image files live beside them ('traceasset:<id>'), never in the JSON.
import {useEffect,useState} from 'react';
import {recStore} from './recStore';
import {Nd,pathBox} from './pathTool';
import {idbDel,idbGet,idbSet} from './io';

export type Kind='rect'|'ellipse'|'poly'|'star'|'text'|'path';
export type Treat='none'|'gray'|'contrast'|'threshold'|'invert';
export type Ref={asset:string;prev?:string;title:string;x:number;y:number;w:number;h:number;rot:number;treat:Treat;thr:number;natW:number;natH:number;mime:string;size:number;source?:string;creator?:string;license?:string;note?:string;/** the project a placed picture came from */from?:import('./shelf').SrcRef};
export type Role='symbol'|'wordmark'|'tagline';
export type Layer={id:string;name:string;type:'reference'|'vector';visible:boolean;locked:boolean;opacity:number;ref?:Ref;role?:Role};
export type Obj={id:string;layer:string;k:Kind;x:number;y:number;w:number;h:number;rot:number;fill:string;stroke:string;sw:number;op:number;cap:'butt'|'round'|'square';join:'miter'|'round'|'bevel';dash:'solid'|'dash'|'dot';r:number;n:number;t:string;font:string;fs:number;fw:number;ls:number;grp?:string;nodes?:Nd[];closed?:boolean;d?:string;bb?:[number,number,number,number]};
export type Sym={mode:'off'|'v'|'h'|'vh'|'radial';n:number};
export type Project={id:string;title:string;w:number;h:number;units:'px'|'mm'|'in';bgPrev:'check'|'paper'|'light'|'dark';layers:Layer[];objs:Obj[];view:{x:number;y:number;k:number};grid:boolean;gridSize:number;snapGrid:boolean;snapPts:boolean;snapGuides:boolean;rulers:boolean;safe:boolean;sym:Sym;adv:boolean;tourDone:boolean;kind:'trace'|'sketch'|'blank'|'logo';brand?:string;created:number;updated:number;colours:string[];exp:{scale:number;transparent:boolean;crop:boolean}};

export const uid=(p='')=>p+Math.random().toString(36).slice(2,10);
const K='atlas.trace.v1';
function norm(p:any):Project{return{grid:false,gridSize:20,snapGrid:false,snapPts:true,snapGuides:true,rulers:false,safe:false,sym:{mode:'off',n:6},adv:false,tourDone:false,kind:'blank',colours:[],exp:{scale:1,transparent:true,crop:false},bgPrev:'check',units:'px',view:{x:0,y:0,k:0},...p}}
// One IndexedDB record per project (see recStore). Earlier versions kept them all in one localStorage entry, which is copied over once.
export const traceStore=recStore<Project>({pre:'trace-proj:',old:K,list:'projects',norm});
export const commit=traceStore.commit;export const retrySave=traceStore.retry;
export function useTrace(){const{items,state}=traceStore.use();return{projects:items,state}}
export const getAllProjects=()=>traceStore.all();
export const getProject=(id?:string)=>traceStore.all().find(p=>p.id===id);
export const touch=(p:Project)=>{p.updated=Date.now();commit()};

export const PRESETS:[string,string,number,number][]=[['square','Square',1000,1000],['portrait','Portrait',800,1000],['landscape','Landscape',1200,800],['icon','Icon',512,512],['logo','Logo',1000,600]];
export function createProject(o:{title?:string;w?:number;h?:number;kind?:Project['kind'];units?:Project['units'];brand?:string}={}):Project{const now=Date.now();
 const p=norm({id:uid('t'),title:o.title||'Untitled trace',w:o.w||1000,h:o.h||1000,units:o.units||'px',kind:o.kind||'blank',brand:o.brand,layers:o.kind==='logo'?[{id:uid('l'),name:'Symbol',type:'vector',visible:true,locked:false,opacity:1,role:'symbol'},{id:uid('l'),name:'Wordmark',type:'vector',visible:true,locked:false,opacity:1,role:'wordmark'}]:[{id:uid('l'),name:'Trace 01',type:'vector',visible:true,locked:false,opacity:1}],objs:[],created:now,updated:now,adv:false});
 traceStore.set([p,...traceStore.all()]);return p}
const assetsOf=(p:Project)=>p.layers.flatMap(l=>l.ref?[l.ref.asset,l.ref.prev].filter(Boolean) as string[]:[]);
export async function deleteProject(id:string){const p=getProject(id);if(!p)return;traceStore.set(traceStore.all().filter(x=>x.id!==id));for(const a of assetsOf(p))if(!traceStore.all().some(o=>assetsOf(o).includes(a)))await idbDel('traceasset:'+a).catch(()=>{})}
export function restoreProject(p:Project){if(getProject(p.id))return;traceStore.set([norm(p),...traceStore.all()])}
export const assetKeys=(p:Project)=>assetsOf(p);
export function duplicateProject(id:string){const s=getProject(id);if(!s)return;const c:Project=JSON.parse(JSON.stringify(s));const lm=new Map<string,string>();c.id=uid('t');c.title=s.title+' copy';c.created=c.updated=Date.now();c.layers.forEach(l=>{const n=uid('l');lm.set(l.id,n);l.id=n});c.objs.forEach(o=>{o.id=uid('o');o.layer=lm.get(o.layer)!});traceStore.set([c,...traceStore.all()]);return c}
/** Every reference file mentioned by a project's layers: the editor collects these so undo can bring an image back. */
export const layerAssets=(ls:Layer[])=>ls.flatMap(refAssets);
/** Drop assets that no layer references any more (after removing or replacing a reference). */
export async function pruneAssets(removed:string[]){for(const a of removed)if(a&&!traceStore.all().some(o=>assetsOf(o).includes(a)))await idbDel('traceasset:'+a).catch(()=>{})}
export const refAssets=(l:Layer)=>l.ref?[l.ref.asset,l.ref.prev].filter(Boolean) as string[]:[];

// ---- reference images ----
export const IMG_TYPES=['image/png','image/jpeg','image/webp','image/svg+xml'];
export const MAX_MB=25;
type Stored={blob:Blob;name:string;type:string;size:number};
export async function getAssetBlob(id:string){const r=await idbGet<Stored>('traceasset:'+id);return r?.blob}
const urlCache=new Map<string,{url:string;n:number}>();
export function useRefUrl(id?:string){const[u,setU]=useState<string>();useEffect(()=>{if(!id){setU(undefined);return}let dead=false;const hit=urlCache.get(id);if(hit){hit.n++;setU(hit.url)}else{getAssetBlob(id).then(b=>{if(dead||!b)return;const e=urlCache.get(id);if(e){e.n++;setU(e.url)}else{const url=URL.createObjectURL(b);urlCache.set(id,{url,n:1});setU(url)}})}
 return()=>{dead=true;const e=urlCache.get(id);if(e&&--e.n<=0){URL.revokeObjectURL(e.url);urlCache.delete(id)}}},[id]);return u}
export async function blobToDataUrl(b:Blob){return new Promise<string>((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result));r.onerror=()=>rej(r.error);r.readAsDataURL(b)})}

/** Remove anything executable or remote from an SVG before it is stored. Throws if it cannot be parsed. */
export function sanitiseSvg(text:string):string{
 const doc=new DOMParser().parseFromString(text,'image/svg+xml');const root=doc.documentElement;
 if(doc.querySelector('parsererror')||root.localName!=='svg')throw new Error('This SVG could not be read. It may be damaged.');
 doc.querySelectorAll('script,foreignObject,iframe,object,embed,audio,video,use[href^="http"],use[*|href^="http"]').forEach(e=>e.remove());
 const all=[root,...Array.from(root.querySelectorAll('*'))];
 for(const e of all){for(const a of Array.from(e.attributes)){const n=a.name.toLowerCase(),v=a.value.trim();
  if(n.startsWith('on'))e.removeAttribute(a.name);
  else if((n==='href'||n==='xlink:href')&&!(v.startsWith('#')||/^data:image\/(png|jpe?g|webp|gif);/i.test(v)))e.removeAttribute(a.name);
  else if(n==='style'&&/url\(\s*['"]?(?!#|data:)/i.test(v))e.removeAttribute(a.name)}}
 root.querySelectorAll('style').forEach(s=>{if(/@import|url\(\s*['"]?(?!#|data:)/i.test(s.textContent||''))s.remove()});
 if(!root.getAttribute('width')||!root.getAttribute('height')){const vb=(root.getAttribute('viewBox')||'').split(/[\s,]+/).map(Number);if(vb.length===4&&vb[2]>0&&vb[3]>0){root.setAttribute('width',String(vb[2]));root.setAttribute('height',String(vb[3]))}else{root.setAttribute('width','512');root.setAttribute('height','512')}}
 if(!root.getAttribute('xmlns'))root.setAttribute('xmlns','http://www.w3.org/2000/svg');
 return new XMLSerializer().serializeToString(root)}

const loadImg=(url:string)=>new Promise<HTMLImageElement>((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('bad'));i.src=url});
/** Validate, store and measure an image file. The original is always kept; very large bitmaps also get a smaller preview for display. */
export async function importRefFile(f:File|Blob,name='image'):Promise<Pick<Ref,'asset'|'prev'|'natW'|'natH'|'mime'|'size'|'title'>>{
 const type=(f.type||'').toLowerCase();const nm=(f as File).name||name;
 if(!IMG_TYPES.includes(type))throw new Error('“'+nm+'” is not a supported image. Use PNG, JPG, WebP or SVG.');
 if(f.size>MAX_MB*1048576)throw new Error('“'+nm+'” is '+(f.size/1048576).toFixed(1)+' MB. The limit is '+MAX_MB+' MB per image.');
 let blob:Blob=f;
 if(type==='image/svg+xml'){blob=new Blob([sanitiseSvg(await f.text())],{type:'image/svg+xml'})}
 const url=URL.createObjectURL(blob);let img:HTMLImageElement;
 try{img=await loadImg(url)}catch{URL.revokeObjectURL(url);throw new Error('“'+nm+'” could not be decoded. The file may be damaged.')}
 const natW=img.naturalWidth||512,natH=img.naturalHeight||512;let prev:string|undefined;
 if(type!=='image/svg+xml'&&Math.max(natW,natH)>3000){const s=3000/Math.max(natW,natH);const c=document.createElement('canvas');c.width=Math.round(natW*s);c.height=Math.round(natH*s);c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);const pb=await new Promise<Blob|null>(r=>c.toBlob(r,type==='image/png'?'image/png':'image/jpeg',.92));if(pb){prev=uid('a');await idbSet('traceasset:'+prev,{blob:pb,name:nm,type:pb.type,size:pb.size})}}
 URL.revokeObjectURL(url);const asset=uid('a');await idbSet('traceasset:'+asset,{blob,name:nm,type:blob.type,size:blob.size});
 return{asset,prev,natW,natH,mime:blob.type,size:blob.size,title:nm.replace(/\.[^.]+$/,'')}}

export function addReference(p:Project,m:Awaited<ReturnType<typeof importRefFile>>,extra:Partial<Ref>={},replaceId?:string):Layer{
 const n=p.layers.filter(l=>l.type==='reference').length+1;const fitK=Math.min(p.w/m.natW,p.h/m.natH);const w=Math.round(m.natW*fitK),h=Math.round(m.natH*fitK);
 const ref:Ref={...m,x:p.w/2,y:p.h/2,w,h,rot:0,treat:'none',thr:.5,...extra};
 if(replaceId){const l=p.layers.find(x=>x.id===replaceId);if(l?.ref){/* the old file is kept: undo needs it. The editor drops unused files when it closes. */l.ref={...l.ref,...m,w:l.ref.w,h:Math.round(l.ref.w*m.natH/m.natW),...extra};touch(p);return l}}
 const layer:Layer={id:uid('l'),name:'Reference Image '+String(n).padStart(2,'0'),type:'reference',visible:true,locked:false,opacity:1,ref};
 p.layers.push(layer);touch(p);return layer}

// ---- geometry ----
/** The real width of a line of text, once its font is loaded (set by traceSvg). Until then the width is estimated. */
let textW:(o:Obj)=>number|null=()=>null;export const setTextWidth=(f:typeof textW)=>{textW=f};
export const boxOf=(o:Obj)=>o.k==='text'?{cx:o.x,cy:o.y,w:Math.max(10,textW(o)??o.t.length*o.fs*.56+o.ls*o.t.length),h:o.fs*1.15}:o.k==='path'&&o.d&&o.bb?{cx:o.bb[0]+o.bb[2]/2+o.x,cy:o.bb[1]+o.bb[3]/2+o.y,w:o.bb[2],h:o.bb[3]}:o.k==='path'?pathBox(o.nodes||[],!!o.closed,o.x,o.y):{cx:o.x,cy:o.y,w:o.w,h:o.h};
export function moveObj(o:Obj,dx:number,dy:number){if(o.k==='path'&&o.nodes)o.nodes=o.nodes.map(n=>({...n,x:n.x+dx,y:n.y+dy}));else{o.x+=dx;o.y+=dy}}
const rotPt=(x:number,y:number,a:number,cx:number,cy:number)=>{const c=Math.cos(a),s=Math.sin(a);return[cx+(x-cx)*c-(y-cy)*s,cy+(x-cx)*s+(y-cy)*c]};
export function rotatePath(o:Obj,deg:number){if(!o.nodes)return;const b=boxOf(o),a=deg*Math.PI/180;o.nodes=o.nodes.map(n=>{const[x,y]=rotPt(n.x,n.y,a,b.cx,b.cy);const[ix,iy]=rotPt(n.ix,n.iy,a,0,0),[ox,oy]=rotPt(n.ox,n.oy,a,0,0);return{...n,x,y,ix,iy,ox,oy}})}
export function resizePath(o:Obj,nw:number,nh:number){if(!o.nodes)return;const b=boxOf(o);const sx=b.w?nw/b.w:1,sy=b.h?nh/b.h:1;o.nodes=o.nodes.map(n=>({...n,x:b.cx+(n.x-b.cx)*sx,y:b.cy+(n.y-b.cy)*sy,ix:n.ix*sx,iy:n.iy*sy,ox:n.ox*sx,oy:n.oy*sy}))}
export function flipObj(o:Obj,h:boolean){if(o.k==='path'&&o.nodes){const b=boxOf(o);o.nodes=o.nodes.map(n=>h?{...n,x:2*b.cx-n.x,ix:-n.ix,ox:-n.ox}:{...n,y:2*b.cy-n.y,iy:-n.iy,oy:-n.oy})}else o.rot=-o.rot}
export function reversePath(o:Obj){if(!o.nodes)return;o.nodes=[...o.nodes].reverse().map(n=>({...n,ix:n.ox,iy:n.oy,ox:n.ix,oy:n.iy}))}
export const polyPts=(o:{k:string;w:number;h:number;n:number}):[number,number][]=>{const out:[number,number][]=[];const rx=o.w/2,ry=o.h/2;if(o.k==='poly'){for(let i=0;i<o.n;i++){const a=-Math.PI/2+i*2*Math.PI/o.n;out.push([+(rx*Math.cos(a)).toFixed(2),+(ry*Math.sin(a)).toFixed(2)])}}else{for(let i=0;i<o.n*2;i++){const a=-Math.PI/2+i*Math.PI/o.n;const m=i%2?.42:1;out.push([+(rx*m*Math.cos(a)).toFixed(2),+(ry*m*Math.sin(a)).toFixed(2)])}}return out};
export const mkObj=(layer:string,k:Kind,p:Partial<Obj>={}):Obj=>({id:uid('o'),layer,k,x:0,y:0,w:100,h:100,rot:0,fill:'none',stroke:'#171513',sw:4,op:1,cap:'round',join:'round',dash:'solid',r:0,n:k==='star'?5:6,t:'Text',font:'bricolage-grotesque',fs:96,fw:700,ls:0,...p});
export const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'layer';
export const hexOk=(s:string)=>/^#[0-9a-f]{6}$/i.test(s);
/** A typed colour as #rrggbb, or null. Takes 6 digits (and 3 when `short`), with or without the #. */
export function parseHex(s:string,short=true):string|null{const m=s.trim().replace(/^#/,'').toLowerCase();if(/^[0-9a-f]{6}$/.test(m))return'#'+m;return short&&/^[0-9a-f]{3}$/.test(m)?'#'+[...m].map(c=>c+c).join(''):null}
/** A typed number, or null while it is empty, unfinished or out of range. `above` is exclusive, `min` inclusive. */
export function parseNum(s:string,o:{min?:number;above?:number}={}):number|null{const t=s.trim();if(!t)return null;const v=Number(t);return !isFinite(v)||(o.min!=null&&v<o.min)||(o.above!=null&&v<=o.above)?null:v}
/** Objects that may be edited: their layer is visible and not locked. */
export const openLayer=(l?:Layer)=>!!l&&l.visible&&!l.locked;
export const editable=(p:Pick<Project,'layers'|'objs'>,ids:string[])=>ids.map(i=>p.objs.find(o=>o.id===i)).filter((o):o is Obj=>!!o&&openLayer(p.layers.find(l=>l.id===o.layer)));
/** Set one value from the Transform fields. A width or height that is not a positive number changes nothing. */
export function transformObj(o:Obj,k:'x'|'y'|'w'|'h'|'rot',v:number,lockAsp:boolean){if(!isFinite(v)||((k==='w'||k==='h')&&v<=0))return;const b=boxOf(o);
 if(k==='rot'){if(o.k==='path'&&o.nodes)rotatePath(o,v-o.rot);o.rot=v;return}
 if(o.k==='path'){if(o.d){if(k==='x')o.x+=v-(b.cx-b.w/2);if(k==='y')o.y+=v-(b.cy-b.h/2);return}
  if(k==='x')moveObj(o,v-(b.cx-b.w/2),0);else if(k==='y')moveObj(o,0,v-(b.cy-b.h/2));else if(k==='w')resizePath(o,v,lockAsp&&b.w?b.h*v/b.w:b.h);else resizePath(o,lockAsp&&b.h?b.w*v/b.h:b.w,v);return}
 // Text has no width of its own: the fields show its visible box, so a new width or height changes the letter size.
 if(o.k==='text'){if(k==='x')o.x=v+b.w/2;else if(k==='y')o.y=v+b.h/2;else for(let i=0;i<6;i++){const s=v/boxOf(o)[k];o.fs=Math.max(1,o.fs*s);o.ls*=s;if(Math.abs(s-1)<1e-6)break}return}
 if(k==='x')o.x=v+o.w/2;else if(k==='y')o.y=v+o.h/2;else if(k==='w'){if(lockAsp&&o.w)o.h=o.h*v/o.w;o.w=v}else{if(lockAsp&&o.h)o.w=o.w*v/o.h;o.h=v}}
/** The same for a reference image, which always keeps its proportions. */
export function transformRef(r:Ref,k:'x'|'y'|'w'|'h',v:number){if(!isFinite(v)||((k==='w'||k==='h')&&v<=0))return;if(k==='w'){r.h=r.w?r.h*v/r.w:v*r.natH/r.natW;r.w=v}else if(k==='h'){r.w=r.h?r.w*v/r.h:v*r.natW/r.natH;r.h=v}else r[k]=v}

// ---- hand-off from other tools (Moodboard, Logo Studio) and project files ----
export type Handoff={to?:'logo';blob?:Blob;url?:string;name:string;title:string;source?:string;creator?:string;license?:string};
export const setHandoff=(h:Handoff)=>idbSet('trace-handoff',h);
export const takeHandoff=async()=>{const h=await idbGet<Handoff>('trace-handoff');if(h)await idbDel('trace-handoff');return h};
export function adoptProject(raw:any,assets:Record<string,string>):Promise<Project>{
 if(!raw||!Array.isArray(raw.layers)||!Array.isArray(raw.objs)||!(raw.w>0)||!(raw.h>0))throw new Error('This file is not an AMELIO Trace & Vector project.');
 return(async()=>{for(const[id,url]of Object.entries(assets||{})){if(typeof url!=='string'||!url.startsWith('data:image/'))continue;const b=await(await fetch(url)).blob();await idbSet('traceasset:'+id,{blob:b,name:id,type:b.type,size:b.size})}
  const p=norm({...raw,id:uid('t'),title:String(raw.title||'Imported trace'),updated:Date.now()});traceStore.set([p,...traceStore.all()]);return p})()}
export async function projectFromBlob(blob:Blob,meta:Partial<Ref>&{title?:string},kind:'trace'|'logo'='trace'){const m=await importRefFile(blob,meta.title||'image');const p=createProject({title:meta.title||m.title,kind,brand:kind==='logo'?(meta.title||m.title):undefined});if(kind==='logo')p.exp={...p.exp,crop:true};const k=1000/Math.max(m.natW,m.natH);p.w=Math.round(m.natW*k);p.h=Math.round(m.natH*k);const l=addReference(p,m,{source:meta.source,creator:meta.creator,license:meta.license});p.layers.splice(p.layers.indexOf(l),1);p.layers.unshift(l);l.opacity=.35;touch(p);return p}
