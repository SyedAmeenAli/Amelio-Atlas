// The Gallery wall. Every picture is placed once and stays where it is. Columns grow up and down from wherever the person is looking,
// so the wall has no edge and never repeats: when there is nothing new to show, it simply stops growing.
export type WItem={id:string;creator:string;src:string;cat?:string};
export type Cell<T>={it:T;c:number;y:number;h:number};
type Seg<T>={a:number;b:number;cells:Cell<T>[]};
export type Wall<T>={cols:Map<number,Seg<T>[]>;n:number};
export const CW=200,G=12,CG=CW+G;
export type View={x0:number;y0:number;x1:number;y1:number};
export const newWall=<T,>():Wall<T>=>({cols:new Map(),n:0});
const hash=(n:number)=>{let h=Math.imul(n^0x9e3779b9,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);return((h^(h>>>16))>>>0)/4294967296};
export const tall=(ratio:number)=>CW/Math.min(1.9,Math.max(.5,ratio||1));
export const colsIn=(v:View)=>[Math.floor(v.x0/CG),Math.floor(v.x1/CG)] as const;
type Slot<T>={c:number;d:number;at:'new'|'down'|'up';s?:Seg<T>;lo:number;hi:number};
/** The free place closest to the middle of the view, or null when the view is full. */
function slot<T>(w:Wall<T>,v:View):Slot<T>|null{const mx=(v.x0+v.x1)/2,my=(v.y0+v.y1)/2;const[c0,c1]=colsIn(v);let best:Slot<T>|null=null;const put=(s:Slot<T>)=>{if(!best||s.d<best.d)best=s};
 for(let c=c0;c<=c1;c++){const dx=Math.abs((c+.5)*CG-mx);const g=w.cols.get(c)||[];let any=false;
  g.forEach((s,i)=>{if(s.b<v.y0||s.a>v.y1)return;any=true;const hi=i<g.length-1?g[i+1].a-G:Infinity,lo=i?g[i-1].b+G:-Infinity;
   if(s.b+G<v.y1&&hi-s.b-G>40)put({c,at:'down',s,d:Math.hypot(dx,Math.max(0,s.b-my)),lo:s.b+G,hi});if(s.a-G>v.y0&&s.a-G-lo>40)put({c,at:'up',s,d:Math.hypot(dx,Math.max(0,my-s.a)),lo,hi:s.a-G})});
  if(!any){let lo=-Infinity,hi=Infinity;for(const s of g){if(s.b<my)lo=s.b+G;else{hi=s.a-G;break}}if(hi-lo>90)put({c,at:'new',d:dx,lo,hi})}}
 return best}
export const neighbours=<T,>(w:Wall<T>,c:number,y:number,h:number):T[]=>[c-1,c,c+1].flatMap(k=>(w.cols.get(k)||[]).flatMap(s=>s.b<y-60||s.a>y+h+60?[]:s.cells.filter(z=>z.y<y+h+60&&z.y+z.h>y-60).map(z=>z.it)));
/** Fills the view from a list of pictures that are ready. `pick` says which one suits the neighbours. Returns how many were placed. */
export function fill<T>(w:Wall<T>,v:View,ready:{it:T;ratio:number}[],pick:(ready:{it:T;ratio:number}[],near:T[])=>number=()=>0,max=60):number{let n=0;
 while(ready.length&&n<max){const s=slot(w,v);if(!s)break;const room=s.hi-s.lo;const my=(v.y0+v.y1)/2;const guess=s.at==='down'?s.lo:s.at==='up'?s.hi-220:my-110;
  const[r]=ready.splice(pick(ready,neighbours(w,s.c,guess,220)),1);let h=tall(r.ratio);
  if(room-h<G+90)h=room<=Math.max(320,h*1.5)?room:(room-G)/2;// two parts of a column meet here: close the gap exactly
  const y=s.at==='down'?s.lo:s.at==='up'?s.hi-h:Math.min(s.hi-h,Math.max(s.lo,my-h/2+(hash(s.c)-.5)*170));const cell:Cell<T>={it:r.it,c:s.c,y,h};const g=w.cols.get(s.c)||[];
  if(s.at==='down'){s.s!.cells.push(cell);s.s!.b=y+h}else if(s.at==='up'){s.s!.cells.unshift(cell);s.s!.a=y}else{g.push({a:y,b:y+h,cells:[cell]});g.sort((p,q)=>p.a-q.a)}
  for(let i=0;i<g.length-1;i++)if(g[i+1].a-g[i].b<=G+.5){g[i]={a:g[i].a,b:g[i+1].b,cells:[...g[i].cells,...g[i+1].cells]};g.splice(i+1,1);i--}
  w.cols.set(s.c,g);w.n++;n++}
 return n}
export const full=<T,>(w:Wall<T>,v:View)=>!slot(w,v);
export function inView<T>(w:Wall<T>,v:View):Cell<T>[]{const o:Cell<T>[]=[];const[c0,c1]=colsIn(v);for(let c=c0;c<=c1;c++)for(const s of w.cols.get(c)||[]){if(s.b<v.y0||s.a>v.y1)continue;for(const z of s.cells)if(z.y<v.y1&&z.y+z.h>v.y0)o.push(z)}return o}
/** Grey boxes for the places that are still waiting for a picture. */
export function gaps<T>(w:Wall<T>,v:View):{c:number;y:number;h:number}[]{const o:{c:number;y:number;h:number}[]=[];const[c0,c1]=colsIn(v);
 for(let c=c0;c<=c1;c++){let y=v.y0-hash(c)*200;const run=(to:number)=>{let i=0;while(y<to-24){const h=Math.min(to-y,150+hash(c*31+i++)*160);o.push({c,y,h});y+=h+G}};
  for(const s of w.cols.get(c)||[]){if(s.b<v.y0)continue;if(s.a>v.y1)break;run(s.a-G);y=s.b+G}run(v.y1+40)}return o}
export function bounds<T>(w:Wall<T>):View|null{let r:View|null=null;for(const[c,g]of w.cols)for(const s of g)r=r?{x0:Math.min(r.x0,c*CG),x1:Math.max(r.x1,c*CG+CW),y0:Math.min(r.y0,s.a),y1:Math.max(r.y1,s.b)}:{x0:c*CG,x1:c*CG+CW,y0:s.a,y1:s.b};return r}
