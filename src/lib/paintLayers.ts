// Brush, eraser and restore strokes for the Image Studio. Strokes are stored as vectors in coordinates relative to the output frame (0..1),
// so the same strokes render at preview size and at export size. The eraser removes real alpha: it cuts the photo (destination-out through a mask)
// or removes paint from the painting layer. It never paints a background colour.
import type {Sel} from './selection';
export type Mode='paint'|'erase'|'restore'|'erasePaint'|'selErase'|'selRestore'|'selFill'|'heal'|'clone'|'soften';
export const isRetouch=(m:Mode)=>m==='heal'||m==='clone'||m==='soften';
export type Stroke={m:Mode;pts:[number,number][];size:number;hard:number;op:number;col:string;sel?:Sel;off?:[number,number]};
export type Vis={cut:boolean;paint:boolean;pbl?:string;pop?:number;pmask?:Sel|null};
export type SelFn=(s:Sel,W:number,H:number)=>HTMLCanvasElement;
export const isCut=(m:Mode)=>m==='erase'||m==='restore'||m==='selErase'||m==='selRestore';
function stamp(x:CanvasRenderingContext2D,px:number,py:number,r:number,hard:number,col:string){
 if(hard>=98){x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,Math.PI*2);x.fill();return}
 const g=x.createRadialGradient(px,py,r*hard/100*.9,px,py,r);g.addColorStop(0,col);g.addColorStop(1,col.length===7?col+'00':'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,Math.PI*2);x.fill()}
function path(x:CanvasRenderingContext2D,s:Stroke,W:number,H:number,col:string){
 const r=Math.max(.5,s.size*W/2),step=Math.max(1,r*.22);const P=s.pts;
 if(P.length===1){stamp(x,P[0][0]*W,P[0][1]*H,r,s.hard,col);return}
 for(let i=1;i<P.length;i++){const ax=P[i-1][0]*W,ay=P[i-1][1]*H,bx=P[i][0]*W,by=P[i][1]*H;const d=Math.hypot(bx-ax,by-ay);const n=Math.max(1,Math.ceil(d/step));for(let k=0;k<=n;k++){const t=k/n;stamp(x,ax+(bx-ax)*t,ay+(by-ay)*t,r,s.hard,col)}}}
function mk(W:number,H:number){const c=document.createElement('canvas');c.width=W;c.height=H;return c}
export function applyLayers(c:HTMLCanvasElement,strokes:Stroke[],vis:Vis,selFn?:SelFn){
 const W=c.width,H=c.height;if(!W||!H||!strokes.length)return;const x=c.getContext('2d')!;
 // Retouch strokes (heal, clone, soften) work on the adjusted photo pixels first, in order. Each one copies pixels from an offset
 // position (or a blurred copy) through the soft brush mask. They never touch the source file and can be undone like any stroke.
 for(const s of strokes){if(!isRetouch(s.m))continue;
  const S0=mk(W,H);S0.getContext('2d')!.drawImage(c,0,0);const M=mk(W,H);path(M.getContext('2d')!,s,W,H,'#ffffff');
  const U=mk(W,H),u=U.getContext('2d')!;
  if(s.m==='soften'){u.filter=`blur(${Math.max(1,s.size*W*.18)}px)`;u.drawImage(S0,0,0);u.filter='none'}
  else{const o=s.off||[0,0];u.drawImage(S0,-o[0]*W,-o[1]*H)}
  u.globalCompositeOperation='destination-in';u.drawImage(M,0,0);x.save();x.globalAlpha=s.op;x.drawImage(U,0,0);x.restore()}
 const cut=strokes.filter(s=>isCut(s.m));
 if(vis.cut&&cut.length){const M=mk(W,H),mx=M.getContext('2d')!;mx.fillStyle='#ffffff';mx.fillRect(0,0,W,H);
  const T=mk(W,H),tx=T.getContext('2d')!;for(const s of cut){tx.clearRect(0,0,W,H);if(s.sel&&selFn){tx.globalCompositeOperation='source-over';tx.drawImage(selFn(s.sel,W,H),0,0)}else path(tx,s,W,H,'#ffffff');mx.globalCompositeOperation=(s.m==='erase'||s.m==='selErase')?'destination-out':'source-over';mx.globalAlpha=s.op;mx.drawImage(T,0,0)}
  x.save();x.globalCompositeOperation='destination-in';x.drawImage(M,0,0);x.restore()}
 const pa=strokes.filter(s=>s.m==='paint'||s.m==='erasePaint'||s.m==='selFill');
 if(vis.paint&&pa.length){const P=mk(W,H),px=P.getContext('2d')!;
  const T=mk(W,H),tx=T.getContext('2d')!;for(const s of pa){tx.clearRect(0,0,W,H);tx.globalCompositeOperation='source-over';if(s.m==='selFill'&&s.sel&&selFn){tx.drawImage(selFn(s.sel,W,H),0,0);tx.globalCompositeOperation='source-in';tx.fillStyle=s.col;tx.fillRect(0,0,W,H);tx.globalCompositeOperation='source-over'}else path(tx,s,W,H,s.m==='paint'||s.m==='selFill'?s.col:'#000000');px.globalCompositeOperation=s.m==='erasePaint'?'destination-out':'source-over';px.globalAlpha=s.op;px.drawImage(T,0,0)}
  if(vis.pmask&&selFn){px.globalCompositeOperation='destination-in';px.globalAlpha=1;px.drawImage(selFn(vis.pmask,W,H),0,0)}
  x.save();x.globalCompositeOperation=(vis.pbl||'source-over') as GlobalCompositeOperation;x.globalAlpha=vis.pop??1;x.drawImage(P,0,0);x.restore()}}

/** Spot heal: find the nearby patch whose surroundings best match the surroundings of the brush spot, and return its offset (fractions of W,H). */
export function healOffset(b:HTMLCanvasElement,pts:[number,number][],size:number):[number,number]{
 const W=b.width,H=b.height;let x0=1,y0=1,x1=0,y1=0;for(const q of pts){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}const p:[number,number]=[(x0+x1)/2,(y0+y1)/2];const r=Math.max(3,size*W/2+Math.hypot((x1-x0)*W,(y1-y0)*H)/2);const d=b.getContext('2d',{willReadFrequently:true})!.getImageData(0,0,W,H).data;
 const px=(x:number,y:number):number[]|null=>{const xi=Math.round(x),yi=Math.round(y);if(xi<0||yi<0||xi>=W||yi>=H)return null;const i=(yi*W+xi)*4;return[d[i],d[i+1],d[i+2]]};
 const cx=p[0]*W,cy=p[1]*H,N=20;let best=Infinity,bo:[number,number]=[r*2.5/W,0];
 for(const dist of[2.2,3.2,4.6,6.5])for(let a=0;a<360;a+=20){
  const ox=Math.cos(a*Math.PI/180)*dist*r,oy=Math.sin(a*Math.PI/180)*dist*r;if(!px(cx+ox,cy+oy))continue;
  let sum=0,n=0;
  for(let k=0;k<N;k++){const an=k/N*Math.PI*2;for(const rr of[1.15,1.5]){const ax=cx+Math.cos(an)*r*rr,ay=cy+Math.sin(an)*r*rr;const A=px(ax,ay),B=px(ax+ox,ay+oy);if(!A||!B){sum+=200;n++;continue}sum+=Math.abs(A[0]-B[0])+Math.abs(A[1]-B[1])+Math.abs(A[2]-B[2]);n++}}
  const sc=sum/n+dist*.5;if(sc<best){best=sc;bo=[ox/W,oy/H]}}
 return bo}
