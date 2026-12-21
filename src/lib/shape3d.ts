// Turns the Shape lab's cell grid into smooth 3D geometry: trace the outline of the filled cells, optionally soften the corners,
// extrude with a bevel, then apply taper and twist. Pure functions, no DOM.
import * as THREE from 'three';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Pt,Loop,area,inside} from './shapeOutline';
export type {Pt,Loop};
import {outlines} from './shapeOutline';export {outlines};
/** Replaces each corner with a short curve. r is in cells (0 = sharp, up to 0.5). */
export function soften(p:Pt[],r:number,seg=5):Pt[]{if(r<=0.001)return p;const out:Pt[]=[];const L=p.length;
 for(let i=0;i<L;i++){const a=p[(i+L-1)%L],v=p[i],b=p[(i+1)%L];const d1=Math.hypot(v[0]-a[0],v[1]-a[1]),d2=Math.hypot(b[0]-v[0],b[1]-v[1]);const k=Math.min(r,d1/2,d2/2);const p1:Pt=[v[0]+(a[0]-v[0])/d1*k,v[1]+(a[1]-v[1])/d1*k],p2:Pt=[v[0]+(b[0]-v[0])/d2*k,v[1]+(b[1]-v[1])/d2*k];
  for(let s=0;s<=seg;s++){const t=s/seg,u=1-t;out.push([u*u*p1[0]+2*u*t*v[0]+t*t*p2[0],u*u*p1[1]+2*u*t*v[1]+t*t*p2[1]])}}
 return out}
export type Opt={depth:number;bevel:number;bevelSeg:number;soft:number;twist:number;taper:number;warpH?:number};
export function buildGeometry(g:boolean[][],o:Opt):THREE.BufferGeometry|null{
 const loops=outlines(g);if(!loops.length)return null;const n=g.length,m=g[0].length;return extrudeLoops(loops,m/2,n/2,o)}
/** Extrudes outline loops (x right, y down) centred on (cx,cy). Shared by the grid and by imported vector art. */
export function extrudeLoops(loops:Loop[],cx:number,cy:number,o:Opt):THREE.BufferGeometry|null{
 const conv=(p:Pt[])=>soften(p,o.soft).map(([x,y])=>new THREE.Vector2(x-cx,-(y-cy)));
 const shapes=loops.map(l=>{const s=new THREE.Shape(conv(l.outer));l.holes.forEach(h=>s.holes.push(new THREE.Path(conv(h))));return s});
 const b=Math.max(0,Math.min(o.bevel,.45,o.depth/2-.001));const warp=o.twist!==0||o.taper!==1;
 const geo=new THREE.ExtrudeGeometry(shapes,{depth:Math.max(.01,o.depth-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:b>0?o.bevelSeg:0,steps:warp?28:1,curveSegments:4});
 geo.rotateX(-Math.PI/2);geo.computeBoundingBox();const bb=geo.boundingBox!;geo.translate(0,-bb.min.y,0);
 if(warp){const pos=geo.attributes.position;const H=Math.max(1e-6,o.warpH||(bb.max.y-bb.min.y));for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);const t=Math.min(1,Math.max(0,y/H));const a=o.twist*t*Math.PI/180,s=1+(o.taper-1)*t;const c=Math.cos(a),si=Math.sin(a);pos.setXYZ(i,(x*c-z*si)*s,y,(x*si+z*c)*s)}pos.needsUpdate=true}
 const out=toCreasedNormals(geo,Math.PI/5);geo.dispose();return out}
export const tris=(g:THREE.BufferGeometry)=>Math.round((g.index?g.index.count:g.attributes.position.count)/3);
export function size(g:THREE.BufferGeometry){g.computeBoundingBox();const s=new THREE.Vector3();g.boundingBox!.getSize(s);return s}
