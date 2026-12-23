// A tiny drawing kit for the illustrations in the Rule Book and Choose a Look. Everything is a plain SVG element, so a picture can be shown, sent to a studio or saved.
import {createElement as h} from 'react';import type {ReactNode} from 'react';
export const P='#F8F0E7',K='#171513',O='#F04E18',S='#E3D8CA',M='#B9AEA0',G='#81786D',Y='#FFD21E',B='#2448C8',V='#286B52',W='#FFFFFF';
export type N=ReactNode;
export const g=(...c:N[])=>h('g',null,...c);
export const at=(transform:string,...c:N[])=>h('g',{transform},...c);
export const r=(x:number,y:number,width:number,height:number,fill=K,rx=0,stroke?:string,strokeWidth?:number,opacity?:number)=>h('rect',{x,y,width,height,fill,rx,stroke,strokeWidth,opacity});
export const c=(cx:number,cy:number,rad:number,fill=K,stroke?:string,strokeWidth?:number,opacity?:number)=>h('circle',{cx,cy,r:rad,fill,stroke,strokeWidth,opacity});
export const l=(x1:number,y1:number,x2:number,y2:number,stroke=K,strokeWidth=2,strokeDasharray?:string)=>h('line',{x1,y1,x2,y2,stroke,strokeWidth,strokeDasharray});
export const p=(d:string,fill='none',stroke?:string,strokeWidth?:number,opacity?:number)=>h('path',{d,fill,stroke,strokeWidth,opacity,strokeLinecap:'round',strokeLinejoin:'round'});
type T={w?:number;f?:string;a?:'start'|'middle'|'end';ls?:number;ff?:string;o?:number;rot?:number};
export const t=(x:number,y:number,s:string,size:number,o:T={})=>h('text',{x,y,fontSize:size,fontWeight:o.w??700,fill:o.f??K,textAnchor:o.a,letterSpacing:o.ls,fontFamily:`'${o.ff||'Archivo'}',sans-serif`,opacity:o.o,transform:o.rot?`rotate(${o.rot} ${x} ${y})`:undefined},s);
/** Lines standing in for text. */
export const bars=(x:number,y:number,w:number,n:number,gap=12,hh=5,f=M,last=.6)=>g(...Array.from({length:n},(_,i)=>r(x,y+i*gap,i===n-1&&n>1?w*last:w*(1-(i*37%11)/100),hh,f)));
export const many=<X,>(a:X[],f:(x:X,i:number)=>N)=>g(...a.map(f));
export const upto=(n:number)=>Array.from({length:n},(_,i)=>i);
