// Boolean operations for the Logo lab, using paper.js (MIT). Loaded on first use so it stays out of the main bundle.
import type {Nd} from './pathTool';
import {pathD} from './pathTool';
export type BShape={k:string;x:number;y:number;w:number;h:number;rot:number;r:number;n:number;nodes?:Nd[];closed?:boolean;d?:string};
export type BOp='unite'|'subtract'|'intersect'|'exclude'|'convert';
export type BResult={nodes?:Nd[];d?:string;bb:[number,number,number,number]};
export const canBool=(o:{k:string})=>['rect','ellipse','poly','star','path'].includes(o.k);
let scope:any=null;
async function sc(){if(!scope){const m:any=await import('paper');const paper=m.default||m;scope=new paper.PaperScope();scope.setup(new scope.Size(600,600))}return scope}
const toItem=(S:any,o:BShape,poly:(o:BShape)=>[number,number][])=>{
 let it:any;
 if(o.k==='rect')it=new S.Path.Rectangle({point:[-o.w/2,-o.h/2],size:[o.w,o.h],radius:o.r||0,insert:false});
 else if(o.k==='ellipse')it=new S.Path.Ellipse({center:[0,0],radius:[o.w/2,o.h/2],insert:false});
 else if(o.k==='poly'||o.k==='star')it=new S.Path({segments:poly(o),closed:true,insert:false});
 else if(o.d)it=new S.CompoundPath({pathData:o.d,insert:false});
 else it=new S.Path({pathData:pathD(o.nodes||[],true),insert:false});
 if(o.rot)it.rotate(o.rot,new S.Point(0,0));
 it.translate(new S.Point(o.x,o.y));return it};
const toNodes=(p:any):Nd[]=>p.segments.map((s:any)=>{
 const ix=s.handleIn.x,iy=s.handleIn.y,ox=s.handleOut.x,oy=s.handleOut.y;
 const cross=Math.abs(ix*oy-iy*ox),both=(ix||iy)&&(ox||oy);
 return{x:+s.point.x.toFixed(3),y:+s.point.y.toFixed(3),ix:+ix.toFixed(3),iy:+iy.toFixed(3),ox:+ox.toFixed(3),oy:+oy.toFixed(3),smooth:!!both&&cross<1e-3*Math.hypot(ix,iy)*Math.hypot(ox,oy)+1e-6}});
const empty=(it:any)=>!it||(it.children?it.children.every((c:any)=>!c.segments.length):!it.segments.length)||Math.abs(it.area||0)<1e-6&&!it.children;
// Subtract: the lowest selected shape is the base and every shape above it is cut out of it. Others combine all selected shapes.
export async function boolOp(op:BOp,shapes:BShape[],poly:(o:BShape)=>[number,number][]):Promise<BResult|null>{
 const S=await sc();try{
  const items=shapes.map(o=>toItem(S,o,poly));let res=items[0];
  if(op!=='convert')for(let i=1;i<items.length;i++)res=res[op](items[i],{insert:false});
  if(empty(res))return null;
  let single=res;if(res.children){const kids=res.children.filter((c:any)=>c.segments.length);if(kids.length===1)single=kids[0]}
  const b=res.bounds;const bb:[number,number,number,number]=[b.x,b.y,b.width,b.height];
  if(!single.children)return{nodes:toNodes(single),bb};
  return{d:res.pathData,bb}
 }finally{S.project.clear()}}
