// Freehand pencil: turn a dragged line into a smooth editable path (Ramer-Douglas-Peucker simplification, then Catmull-Rom handles).
import type {Nd} from './pathTool';
export type P={x:number;y:number};
const dist=(p:P,a:P,b:P)=>{const dx=b.x-a.x,dy=b.y-a.y;const l=dx*dx+dy*dy;if(!l)return Math.hypot(p.x-a.x,p.y-a.y);let t=((p.x-a.x)*dx+(p.y-a.y)*dy)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-(a.x+t*dx),p.y-(a.y+t*dy))};
export function simplify(pts:P[],eps:number):P[]{if(pts.length<3)return pts;let mx=0,mi=0;for(let i=1;i<pts.length-1;i++){const d=dist(pts[i],pts[0],pts[pts.length-1]);if(d>mx){mx=d;mi=i}}
 if(mx<=eps)return[pts[0],pts[pts.length-1]];const a=simplify(pts.slice(0,mi+1),eps),b=simplify(pts.slice(mi),eps);return[...a.slice(0,-1),...b]}
/** closed: the stroke ends near where it began. */
export function toNodes(raw:P[],eps=3,corner=70):{nodes:Nd[];closed:boolean}{
 const first=raw[0],last=raw[raw.length-1];let len=0;for(let i=1;i<raw.length;i++)len+=Math.hypot(raw[i].x-raw[i-1].x,raw[i].y-raw[i-1].y);
 const closed=raw.length>8&&Math.hypot(first.x-last.x,first.y-last.y)<Math.max(14,len*.12);
 let s=simplify(closed?[...raw.slice(0,-1),first]:raw,eps);if(closed&&s.length>1)s=s.slice(0,-1);
 const n=s.length;const nodes:Nd[]=s.map((p,i)=>{const prev=s[(i+n-1)%n],next=s[(i+1)%n];const end=!closed&&(i===0||i===n-1);
  if(end||n<3)return{x:p.x,y:p.y,ix:0,iy:0,ox:0,oy:0,smooth:false};
  const a1=Math.atan2(prev.y-p.y,prev.x-p.x),a2=Math.atan2(next.y-p.y,next.x-p.x);let d=Math.abs(a1-a2)*180/Math.PI;if(d>180)d=360-d;
  if(d<corner)return{x:p.x,y:p.y,ix:0,iy:0,ox:0,oy:0,smooth:false};
  const tx=(next.x-prev.x)/6,ty=(next.y-prev.y)/6;return{x:p.x,y:p.y,ix:-tx,iy:-ty,ox:tx,oy:ty,smooth:true}});
 return{nodes,closed}}
