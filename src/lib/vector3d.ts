// Vector art to 3D: SVG or path data in, outline loops out, ready for the Shape lab's extrusion (bevel, soften, taper, twist).
// Each filled SVG shape becomes its own group of outer outlines and holes (by nesting). Overlapping shapes are not merged.
import {Loop,Pt,extrudeLoops,Opt} from './shape3d';
import type {FlatShape} from './vectorPdf';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const area=(p:Pt[])=>{let a=0;for(let i=0;i<p.length;i++){const[x1,y1]=p[i],[x2,y2]=p[(i+1)%p.length];a+=x1*y2-x2*y1}return a/2};
const inside=(pt:Pt,poly:Pt[])=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>pt[1])!==(yj>pt[1])&&pt[0]<(xj-xi)*(pt[1]-yi)/(yj-yi)+xi)c=!c}return c};
/** Group loops of one shape into outers with holes by nesting depth (even depth = solid, odd = hole). */
export function groupLoops(loops:Pt[][]):Loop[]{
 const L=loops.filter(l=>l.length>=3&&Math.abs(area(l))>1e-9);const depth=L.map((l,i)=>{const m=l[0];let d=0;L.forEach((o,j)=>{if(i!==j&&Math.abs(area(o))>Math.abs(area(l))&&inside(m,o))d++});return d});
 const outs:Loop[]=[];const idx:number[]=[];L.forEach((l,i)=>{if(depth[i]%2===0){outs.push({outer:l,holes:[]});idx.push(i)}});
 L.forEach((l,i)=>{if(depth[i]%2===1){let best=-1,ba=Infinity;outs.forEach((o,k)=>{const a=Math.abs(area(o.outer));if(a<ba&&inside(l[0],o.outer)){ba=a;best=k}});if(best>=0)outs[best].holes.push(l)}});
 return outs}
export type Group={loops:Loop[];fill:string|null};
export type Prepared={groups:Group[];w:number;h:number;scale:number;nodes:number;count:number;colours:number};
/** Scales to fit a box of `fit` units and centres on the origin. */
export function prepare(shapes:FlatShape[],box:[number,number,number,number],fit=16):Prepared|null{
 const groups:Group[]=[];const w=box[2]-box[0],h=box[3]-box[1];if(!(w>0&&h>0))return null;const sc=fit/Math.max(w,h);const cx=(box[0]+box[2])/2,cy=(box[1]+box[3])/2;
 let nodes=0,count=0;
 for(const s of shapes){const m=(l:Pt[]):Pt[]=>{const q=l.map(([x,y])=>[(x-cx)*sc,(y-cy)*sc] as Pt).filter((p,i,a)=>i===0||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>1e-4);while(q.length>1&&Math.hypot(q[0][0]-q[q.length-1][0],q[0][1]-q[q.length-1][1])<=1e-4)q.pop();nodes+=q.length;return q};
  const loops=groupLoops(s.loops).map(lp=>({outer:m(lp.outer),holes:lp.holes.map(m)}));if(loops.length){groups.push({loops,fill:s.fill});count+=loops.length}}
 return groups.length?{groups,w:w*sc,h:h*sc,scale:sc,nodes,count,colours:new Set(groups.map(g=>g.fill)).size}:null}
export type VOpt=Opt&{layer:number;useColour:boolean};
/** One extrusion per SVG shape. With layer > 0, each shape stands `layer` units taller than the one below it, so a mark on a disc stands out as relief. */
export function vectorGeometry(p:Prepared,o:VOpt):THREE.BufferGeometry|null{
 const parts:THREE.BufferGeometry[]=[];const top=o.depth+o.layer*(p.groups.length-1);
 p.groups.forEach((g,i)=>{const d=o.depth+o.layer*i;const geo=extrudeLoops(g.loops,0,0,{...o,depth:d,bevel:Math.min(o.bevel,d/2-.001),warpH:top});if(!geo)return;
  if(o.useColour){const c=new THREE.Color(g.fill||'#888888');const n=geo.attributes.position.count;const a=new Float32Array(n*3);for(let k=0;k<n;k++){a[k*3]=c.r;a[k*3+1]=c.g;a[k*3+2]=c.b}geo.setAttribute('color',new THREE.BufferAttribute(a,3))}
  parts.push(geo)});
 if(!parts.length)return null;if(parts.length===1)return parts[0];
 const m=mergeGeometries(parts,false);parts.forEach(x=>x.dispose());return m}
/** Simple original shapes (100 x 100) for trying the feature without any file. */
export const VEC_PRESETS:Record<string,string>={
 Heart:'M50 88C20 66 8 48 8 32 8 18 18 9 30 9c8 0 15 4 20 12 5-8 12-12 20-12 12 0 22 9 22 23 0 16-12 34-42 56z',
 Star:'M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z',
 Arrow:'M8 38h50V14l34 36-34 36V62H8z',
 Leaf:'M12 88C12 40 40 12 88 12 88 60 60 88 12 88z',
 Drop:'M50 6C50 6 18 44 18 64a32 32 0 0 0 64 0C82 44 50 6 50 6z',
 Bolt:'M58 4L16 56h28l-8 40 46-56H54z',
 Ring:'M50 6a44 44 0 1 0 0.01 0zM50 24a26 26 0 1 1-0.01 0z'};
export const presetSvg=(d:string)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="#000" fill-rule="evenodd" d="${d}"/></svg>`;
/** Accepts a full SVG document or bare path data. */
export const toSvg=(txt:string)=>{const t=txt.trim();if(/<svg[\s>]/i.test(t))return t;return presetSvg(t.replace(/^d\s*=\s*["']|["']$/g,''))};
