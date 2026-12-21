// Turns the Shape lab's cell grid into smooth 3D geometry: trace the outline of the filled cells, optionally soften the corners,
// extrude with a bevel, then apply taper and twist. Pure functions, no DOM.
import * as THREE from 'three';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export type Pt=[number,number];
export type Loop={outer:Pt[];holes:Pt[][]};
const area=(p:Pt[])=>{let a=0;for(let i=0;i<p.length;i++){const[x1,y1]=p[i],[x2,y2]=p[(i+1)%p.length];a+=x1*y2-x2*y1}return a/2};
const inside=(pt:Pt,poly:Pt[])=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>pt[1])!==(yj>pt[1])&&pt[0]<(xj-xi)*(pt[1]-yi)/(yj-yi)+xi)c=!c}return c};
/** Boundary loops of the filled cells in grid corner coordinates (x right, y down). Cells that only touch at a corner become separate loops. */
export function outlines(g:boolean[][]):Loop[]{
 const n=g.length,m=g[0]?.length||0;const f=(x:number,y:number)=>y>=0&&y<n&&x>=0&&x<m&&g[y][x];
 type E={a:Pt;b:Pt;used:boolean};const es:E[]=[];const out=new Map<string,E[]>();const key=(p:Pt)=>p[0]+','+p[1];
 const add=(a:Pt,b:Pt)=>{const e={a,b,used:false};es.push(e);const k=key(a);(out.get(k)||out.set(k,[]).get(k)!).push(e)};
 for(let y=0;y<n;y++)for(let x=0;x<m;x++)if(g[y][x]){if(!f(x,y-1))add([x,y],[x+1,y]);if(!f(x+1,y))add([x+1,y],[x+1,y+1]);if(!f(x,y+1))add([x+1,y+1],[x,y+1]);if(!f(x-1,y))add([x,y+1],[x,y])}
 const loops:Pt[][]=[];
 for(const s of es){if(s.used)continue;const pts:Pt[]=[];let e=s;
  while(true){e.used=true;pts.push(e.a);const cand=(out.get(key(e.b))||[]).filter(q=>!q.used);if(!cand.length)break;const dx=e.b[0]-e.a[0],dy=e.b[1]-e.a[1];let best=cand[0],bs=-9;for(const q of cand){const ex=q.b[0]-q.a[0],ey=q.b[1]-q.a[1];const cr=dx*ey-dy*ex;if(cr>bs){bs=cr;best=q}}e=best;if(e===s)break}
  loops.push(pts)}
 const clean=loops.map(l=>l.filter((p,i)=>{const a=l[(i+l.length-1)%l.length],b=l[(i+1)%l.length];return(p[0]-a[0])*(b[1]-p[1])-(p[1]-a[1])*(b[0]-p[0])!==0}));
 const outer=clean.filter(l=>l.length>=3&&area(l)>0),holes=clean.filter(l=>l.length>=3&&area(l)<0);
 const res:Loop[]=outer.map(o=>({outer:o,holes:[]}));
 for(const h of holes){const mid:Pt=[(h[0][0]+h[1][0])/2,(h[0][1]+h[1][1])/2];let best=-1,ba=Infinity;res.forEach((r,i)=>{const a=area(r.outer);if(a<ba&&inside(mid,r.outer)){ba=a;best=i}});if(best>=0)res[best].holes.push(h)}
 return res}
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
