import {O} from './posterTemplates';
import {TStyle} from './posterProjects';
// Pure helpers for the Poster editor.
export const lum=(h:string)=>{const m=h.match(/^#?([0-9a-f]{6})$/i);if(!m)return null;const v=[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]};
export const contrast=(a:string,b:string)=>{const x=lum(a),y=lum(b);if(x==null||y==null)return null;const[h,l]=x>y?[x,y]:[y,x];return(h+.05)/(l+.05)};
export const validHex=(s:string)=>/^#[0-9a-f]{6}$/i.test(s);
export type Box={x:number;y:number;w:number;h:number};
export const bbox=(os:{x:number;y:number;w:number;h:number}[]):Box=>{const x0=Math.min(...os.map(o=>o.x)),y0=Math.min(...os.map(o=>o.y)),x1=Math.max(...os.map(o=>o.x+o.w)),y1=Math.max(...os.map(o=>o.y+o.h));return{x:x0,y:y0,w:x1-x0,h:y1-y0}};
export type Al='l'|'c'|'r'|'t'|'m'|'b';
type OH=O&{hh:number};
/** Returns new x/y for each object. One object aligns to the page; several align to their shared bounds. */
export function alignAll(os:OH[],a:Al,W:number,H:number):Record<number,{x?:number;y?:number}>{
 const b=os.length===1?{x:0,y:0,w:W,h:H}:bbox(os.map(o=>({x:o.x,y:o.y,w:o.w,h:o.hh})));const out:Record<number,{x?:number;y?:number}>={};
 for(const o of os){const p:{x?:number;y?:number}={};if(a==='l')p.x=b.x;if(a==='c')p.x=b.x+(b.w-o.w)/2;if(a==='r')p.x=b.x+b.w-o.w;if(a==='t')p.y=b.y;if(a==='m')p.y=b.y+(b.h-o.hh)/2;if(a==='b')p.y=b.y+b.h-o.hh;out[o.id]=p}return out}
/** Evenly spaces three or more objects along one axis, keeping the outer two in place. */
export function distribute(os:OH[],axis:'x'|'y'):Record<number,{x?:number;y?:number}>{
 if(os.length<3)return{};const s=[...os].sort((a,b)=>axis==='x'?a.x-b.x:a.y-b.y);const size=(o:OH)=>axis==='x'?o.w:o.hh;const start=axis==='x'?s[0].x:s[0].y;const last=s[s.length-1];const end=(axis==='x'?last.x:last.y)+size(last);
 const total=s.reduce((n,o)=>n+size(o),0);const gap=(end-start-total)/(s.length-1);let cur=start;const out:Record<number,{x?:number;y?:number}>={};for(const o of s){out[o.id]=axis==='x'?{x:cur}:{y:cur};cur+=size(o)+gap}return out}
export const defaultStyles=(u:number):TStyle[]=>[
 {id:'display',name:'Display',font:'bricolage-grotesque',fs:200*u,fw:800,lh:.92,ls:-4*u,al:'left',up:true},
 {id:'headline',name:'Main headline',font:'bricolage-grotesque',fs:110*u,fw:800,lh:1,ls:-2*u,al:'left',up:false},
 {id:'sub',name:'Subheading',font:'bricolage-grotesque',fs:54*u,fw:700,lh:1.1,ls:0,al:'left',up:false},
 {id:'body',name:'Body',font:'plus-jakarta-sans',fs:34*u,fw:400,lh:1.35,ls:0,al:'left',up:false},
 {id:'caption',name:'Caption',font:'plus-jakarta-sans',fs:24*u,fw:500,lh:1.3,ls:0,al:'left',up:false},
 {id:'date',name:'Date / location',font:'jetbrains-mono',fs:28*u,fw:700,lh:1.2,ls:1*u,al:'left',up:true},
 {id:'label',name:'Label',font:'jetbrains-mono',fs:22*u,fw:700,lh:1.2,ls:3*u,al:'left',up:true},
 {id:'footer',name:'Footer / credit',font:'jetbrains-mono',fs:18*u,fw:400,lh:1.3,ls:1*u,al:'left',up:false}];
export const styleProps=(s:TStyle):Partial<O>=>({font:s.font,fs:s.fs,fw:s.fw,lh:s.lh,ls:s.ls,al:s.al,up:s.up,sty:s.id});
