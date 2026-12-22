// Shared SVG rendering for Trace & Vector: the canvas and every export use the same elements, so what you see is what you export.
import React from 'react';
import {A} from './data';
import {b64} from './io';
import {pathD} from './pathTool';
import {Layer,Obj,Project,boxOf,polyPts,setTextWidth,slug,blobToDataUrl,getAssetBlob,Ref} from './trace';

const loaded=new Map<string,Promise<void>>(),ready=new Set<string>();
export const fontOf=(slug:string)=>A.fonts.find(f=>f.slug===slug);
export function loadFont(s:string):Promise<void>{const f=fontOf(s);if(!f)return Promise.resolve();let q=loaded.get(s);if(!q){q=(async()=>{for(const file of f.files){const w=f.variable?'100 900':file.match(/-(\d+)-normal/)?.[1]||'400';const ff=new FontFace(f.name,`url(./fonts/${file})`,{weight:w});await ff.load();document.fonts.add(ff)}ready.add(s)})();loaded.set(s,q);q.catch(()=>loaded.delete(s))}return q}
// Text is measured as SVG text, the way the canvas draws it, so the selection box and the X, Y, W, H fields match what you see. (Some fonts change shape with size, so it is measured at the real size.)
const widths=new Map<string,number>();let ruler:SVGTextElement|null=null;const NS='http://www.w3.org/2000/svg';
const theRuler=()=>{if(!ruler){const s=document.createElementNS(NS,'svg');s.setAttribute('aria-hidden','true');s.style.cssText='position:absolute;left:0;top:0;width:1px;height:1px;overflow:hidden;visibility:hidden;pointer-events:none';ruler=document.createElementNS(NS,'text');s.append(ruler);document.body.append(s)}return ruler};
setTextWidth(o=>{if(!ready.has(o.font))return null;const k=o.font+'|'+o.fw+'|'+o.fs+'|'+o.ls+'|'+o.t;let w=widths.get(k);if(w==null){const r=theRuler();if(typeof r.getComputedTextLength!=='function')return null;r.setAttribute('font-family',`'${fontOf(o.font)?.name}'`);r.setAttribute('font-size',String(o.fs));r.setAttribute('font-weight',String(o.fw));r.setAttribute('letter-spacing',String(o.ls));r.textContent=o.t;w=r.getComputedTextLength();if(widths.size>500)widths.clear();widths.set(k,w)}return w});
async function fontCss(slugs:string[]){let css='';for(const s of slugs){const f=fontOf(s);if(!f)continue;await loadFont(s);for(const file of f.files){const w=f.variable?'100 900':file.match(/-(\d+)-normal/)?.[1]||'400';css+=`@font-face{font-family:'${f.name}';font-weight:${w};src:url(data:font/woff2;base64,${await b64('./fonts/'+file)}) format('woff2')}`}}return css}

const dashOf=(o:Obj)=>o.dash==='dash'?`${o.sw*3} ${o.sw*2}`:o.dash==='dot'?`0.01 ${o.sw*2}`:undefined;
export function objEl(o:Obj,key?:string){
 const t=o.k==='path'?(o.x||o.y?`translate(${o.x} ${o.y})`:undefined):`translate(${o.x} ${o.y}) rotate(${o.rot})`;
 const c={fill:o.fill,stroke:o.stroke==='none'||!o.sw?'none':o.stroke,strokeWidth:o.sw,opacity:o.op===1?undefined:o.op,strokeLinecap:o.cap,strokeLinejoin:o.join,strokeDasharray:dashOf(o),id:'o-'+o.id};
 const k=key||o.id;
 switch(o.k){
  case 'rect':return <rect key={k} transform={t} x={-o.w/2} y={-o.h/2} width={o.w} height={o.h} rx={o.r} {...c}/>;
  case 'ellipse':return <ellipse key={k} transform={t} rx={o.w/2} ry={o.h/2} {...c}/>;
  case 'poly':case 'star':return <polygon key={k} transform={t} points={polyPts(o).map(p=>p.join(',')).join(' ')} {...c}/>;
  case 'path':return <path key={k} transform={t} d={o.d||pathD(o.nodes||[],!!o.closed)} fillRule="evenodd" {...c}/>;
  case 'text':return <text key={k} transform={t} textAnchor="middle" dominantBaseline="central" fontFamily={`'${fontOf(o.font)?.name||'sans-serif'}'`} fontSize={o.fs} fontWeight={o.fw} letterSpacing={o.ls} {...c}>{o.t}</text>}}

export function Filter({id,treat,thr}:{id:string;treat:Ref['treat'];thr:number}){
 if(treat==='none')return null;
 return <filter id={id} colorInterpolationFilters="sRGB">{treat==='invert'?<feComponentTransfer><feFuncR type="table" tableValues="1 0"/><feFuncG type="table" tableValues="1 0"/><feFuncB type="table" tableValues="1 0"/></feComponentTransfer>:<><feColorMatrix type="saturate" values="0"/>{treat==='contrast'&&<feComponentTransfer><feFuncR type="linear" slope="2.2" intercept="-0.6"/><feFuncG type="linear" slope="2.2" intercept="-0.6"/><feFuncB type="linear" slope="2.2" intercept="-0.6"/></feComponentTransfer>}{treat==='threshold'&&<feComponentTransfer><feFuncR type="linear" slope="400" intercept={-400*thr}/><feFuncG type="linear" slope="400" intercept={-400*thr}/><feFuncB type="linear" slope="400" intercept={-400*thr}/></feComponentTransfer>}</>}</filter>}
export const refImage=(l:Layer,href:string)=>{const r=l.ref!;return <image href={href} x={-r.w/2} y={-r.h/2} width={r.w} height={r.h} preserveAspectRatio="none" transform={`translate(${r.x} ${r.y}) rotate(${r.rot})`} filter={r.treat==='none'?undefined:`url(#tf-${l.id})`}/>};

export type ExportOpts={layers:string[];crop?:boolean;bg?:string|null;scale?:number;mono?:'black'|'white'};
export const monoObj=(o:Obj,c:string):Obj=>({...o,fill:o.fill==='none'?'none':c,stroke:o.stroke==='none'?'none':c});
export function artBounds(p:Project,ids:string[]){let x1=1e9,y1=1e9,x2=-1e9,y2=-1e9;for(const l of p.layers){if(!ids.includes(l.id))continue;if(l.ref){const r=l.ref;const a=r.rot*Math.PI/180;const w=Math.abs(r.w*Math.cos(a))+Math.abs(r.h*Math.sin(a)),h=Math.abs(r.w*Math.sin(a))+Math.abs(r.h*Math.cos(a));x1=Math.min(x1,r.x-w/2);x2=Math.max(x2,r.x+w/2);y1=Math.min(y1,r.y-h/2);y2=Math.max(y2,r.y+h/2)}
  for(const o of p.objs.filter(q=>q.layer===l.id)){const b=boxOf(o);const pad=(o.stroke!=='none'?o.sw/2:0)+(o.k==='text'?o.fs*.08:0);const a=o.k==='path'?0:o.rot*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));const w=(b.w*c+b.h*s)/2+pad,h=(b.w*s+b.h*c)/2+pad;x1=Math.min(x1,b.cx-w);x2=Math.max(x2,b.cx+w);y1=Math.min(y1,b.cy-h);y2=Math.max(y2,b.cy+h)}}
 return x1>x2?null:{x:Math.floor(x1),y:Math.floor(y1),w:Math.ceil(x2-x1),h:Math.ceil(y2-y1)}}

/** Clean SVG of the chosen layers only. Guides and the preview background are never included; reference images only when their layer is chosen. */
export async function buildSvg(p:Project,o:ExportOpts):Promise<{svg:string;w:number;h:number}>{
 const {renderToStaticMarkup}=await import('react-dom/server');
 const used=[...new Set(p.objs.filter(q=>o.layers.includes(q.layer)&&q.k==='text').map(q=>q.font))];const css=await fontCss(used);
 const box=o.crop?artBounds(p,o.layers)||{x:0,y:0,w:p.w,h:p.h}:{x:0,y:0,w:p.w,h:p.h};
 const hrefs=new Map<string,string>();for(const l of p.layers)if(l.ref&&o.layers.includes(l.id)){const b=await getAssetBlob(l.ref.asset);if(b)hrefs.set(l.id,await blobToDataUrl(b))}
 const body=renderToStaticMarkup(<>{p.layers.filter(l=>o.layers.includes(l.id)).map(l=>{
  const id='layer-'+slug(l.name);const op=l.opacity===1?undefined:l.opacity;
  if(l.ref){const h=hrefs.get(l.id);if(!h)return null;return <g key={l.id} id={id} opacity={op}><defs><Filter id={'tf-'+l.id} treat={l.ref.treat} thr={l.ref.thr}/></defs>{refImage(l,h)}</g>}
  return <g key={l.id} id={id} data-name={l.name} opacity={op}>{p.objs.filter(q=>q.layer===l.id).map(q=>objEl(o.mono?monoObj(q,o.mono==='black'?'#000000':'#ffffff'):q))}</g>})}</>);
 const sc=o.scale||1;const W=box.w,H=box.h;
 const svg=`<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.x} ${box.y} ${W} ${H}" width="${Math.round(W*sc)}" height="${Math.round(H*sc)}">${css?`<style>${css}</style>`:''}${o.bg?`<rect x="${box.x}" y="${box.y}" width="${W}" height="${H}" fill="${o.bg}"/>`:''}${body}</svg>`;
 return{svg,w:Math.round(W*sc),h:Math.round(H*sc)}}
