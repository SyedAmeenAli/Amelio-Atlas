// Extra image layers for the Image Studio. Positions are relative to the output frame (x, y = centre as a fraction of width/height, w = width as a fraction of frame width),
// so a layer lands in the same place at preview and export size.
import type {Sel} from './selection';
import type {Stroke} from './paintLayers';
import type {Shp} from './shapes';
export type IL={id:string;name:string;kind:'img'|'color'|'adj';adj?:import('./adjLayer').AdjS;src:string;asp:number;x:number;y:number;w:number;rot:number;flip:boolean;op:number;bl:string;vis:boolean;lock:boolean;pos:'below'|'above';clip?:boolean;mask:Sel|null;col:string;col2:string;grad:boolean;/** the project a placed picture came from */from?:import('./shelf').SrcRef};
const mk=(W:number,H:number)=>{const c=document.createElement('canvas');c.width=Math.max(1,W);c.height=Math.max(1,H);return c};
export function drawLayer(g:CanvasRenderingContext2D,l:IL,img:HTMLImageElement|null,W:number,H:number,selFn:(s:Sel,W:number,H:number)=>HTMLCanvasElement){
 if(l.kind==='adj')return;
 const t=mk(W,H),tx=t.getContext('2d')!;
 if(l.kind==='color'){if(l.grad){const gr=tx.createLinearGradient(0,0,0,H);gr.addColorStop(0,l.col);gr.addColorStop(1,l.col2);tx.fillStyle=gr}else tx.fillStyle=l.col;tx.fillRect(0,0,W,H)}
 else{if(!img)return;const w=l.w*W,h=w*l.asp;tx.translate(l.x*W,l.y*H);tx.rotate(l.rot*Math.PI/180);if(l.flip)tx.scale(-1,1);tx.drawImage(img,-w/2,-h/2,w,h)}
 if(l.mask){tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='destination-in';tx.drawImage(selFn(l.mask,W,H),0,0)}
 g.save();g.globalCompositeOperation=l.bl as GlobalCompositeOperation;g.globalAlpha=l.op/100;g.drawImage(t,0,0);g.restore()}
// Clipping: draw layer l only where `target` already has pixels (its alpha), blending inside that shape.
export function drawClipped(target:HTMLCanvasElement,l:IL,img:HTMLImageElement|null,selFn:(s:Sel,W:number,H:number)=>HTMLCanvasElement,adjFn:(g:CanvasRenderingContext2D,base:HTMLCanvasElement,adj:any,op:number,mask:Sel|null,selFn:(s:Sel,W:number,H:number)=>HTMLCanvasElement)=>void){
 const W=target.width,H=target.height,x=target.getContext('2d')!;
 if(l.kind==='adj'){if(l.adj){x.save();x.globalCompositeOperation='source-atop';adjFn(x,target,l.adj,l.op,l.mask,selFn);x.restore()}return}
 const tl=mk(W,H),tg=tl.getContext('2d')!;drawLayer(tg,{...l,bl:'source-over',op:100,clip:false},img,W,H,selFn);
 tg.globalCompositeOperation='destination-in';tg.drawImage(target,0,0);
 x.save();x.globalCompositeOperation=l.bl as GlobalCompositeOperation;x.globalAlpha=l.op/100;x.drawImage(tl,0,0);x.restore()}
export function corners(l:IL,W:number,H:number):[number,number][]{
 const w=l.w*W,h=w*l.asp,c=Math.cos(l.rot*Math.PI/180),s=Math.sin(l.rot*Math.PI/180);
 return([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]] as [number,number][]).map(([a,b])=>{const aa=l.flip?-a:a;return[l.x*W+aa*c-b*s,l.y*H+aa*s+b*c] as [number,number]})}
// ---- framing: which part of the (turned, mirrored) photo the output frame shows. Everything drawn on the picture is stored relative to that
// frame, so when the frame changes the drawing is re-expressed in the new frame and stays on the same spot of the photo.
export type Box={x:number;y:number;w:number;h:number};
export type Frame={rot:number;flipH:boolean;cr:Box};
type FrameIn={rot:number;flipH:boolean;aspect:string;zoom:number;px:number;py:number;cr?:Box|null};
export const ASP:Record<string,number|null>={orig:null,'1:1':1,'4:5':.8,'9:16':9/16,'16:9':16/9,'3:2':1.5,'A4':210/297};
const norm=(r:number)=>(r%360+360)%360;
/** Size of the photo after quarter turns. */
export const turned=(rot:number,iw:number,ih:number)=>norm(rot)%180?{sw:ih,sh:iw}:{sw:iw,sh:ih};
/** The crop as fractions of the turned photo. Projects without an explicit crop get it from aspect, zoom and pan. */
export function frameOf(s:FrameIn,iw:number,ih:number):Frame{const f={rot:norm(s.rot),flipH:!!s.flipH};if(s.cr)return{...f,cr:s.cr};
 const{sw,sh}=turned(s.rot,iw,ih),ar=ASP[s.aspect]??sw/sh;let cw=sw,ch=sw/ar;if(ch>sh){ch=sh;cw=sh*ar}cw/=s.zoom;ch/=s.zoom;const mx=sw/2+(sw-cw)/2*s.px,my=sh/2+(sh-ch)/2*s.py;
 return{...f,cr:{x:(mx-cw/2)/sw,y:(my-ch/2)/sh,w:cw/sw,h:ch/sh}}}
export const sameFrame=(a:Frame,b:Frame)=>a.rot===b.rot&&a.flipH===b.flipH&&(['x','y','w','h'] as const).every(k=>Math.abs(a.cr[k]-b.cr[k])<1e-6);
export type Pt=[number,number];
/** p: a point from frame a to frame b. k: how much larger a length measured in frame widths becomes. rot: how the photo turned on screen. */
export type Remap={p:(q:Pt)=>Pt;k:number;rot:(r:number)=>number;mirror:boolean;from:Frame};
export function remap(a:Frame,b:Frame,iw:number,ih:number):Remap{
 const A=turned(a.rot,iw,ih),B=turned(b.rot,iw,ih),cs=(r:number)=>[Math.round(Math.cos(r*Math.PI/180)*1e9)/1e9,Math.round(Math.sin(r*Math.PI/180)*1e9)/1e9];const[ca,sa]=cs(a.rot),[cb,sb]=cs(b.rot);
 const mirror=a.flipH!==b.flipH;
 return{from:a,mirror,k:a.cr.w*A.sw/(b.cr.w*B.sw),rot:r=>{const n=norm(mirror?b.rot+a.rot-r:r+b.rot-a.rot);return n>180?n-360:n},
  p:([u,v])=>{const X=(a.cr.x+u*a.cr.w-.5)*A.sw,Y=(a.cr.y+v*a.cr.h-.5)*A.sh;let x=X*ca+Y*sa;const y=Y*ca-X*sa;if(mirror)x=-x;return[((x*cb-y*sb)/B.sw+.5-b.cr.x)/b.cr.w,((x*sb+y*cb)/B.sh+.5-b.cr.y)/b.cr.h]}}}
/** A colour-range selection depends on the pixels around its seed, so it remembers the frame it was made in (fr) instead of moving its seed. */
export type FSel=Sel&{fr?:Frame};
export const hasFr=(s:Sel):boolean=>!!(s as FSel).fr||!!s.parts?.some(p=>hasFr(p.s));
export function remapSel(s:Sel,m:Remap):Sel{const f=s.f*m.k;
 if(s.t==='group')return{...s,f,parts:s.parts?.map(p=>({...p,s:remapSel(p.s,m)}))};
 if(s.t==='wand')return{...s,f,fr:(s as FSel).fr||m.from} as FSel;
 return{...s,f,...(s.a?{a:m.p(s.a)}:{}),...(s.b?{b:m.p(s.b)}:{}),...(s.pts?{pts:s.pts.map(m.p)}:{})}}
export function remapStroke(s:Stroke,m:Remap):Stroke{let off=s.off;if(off&&s.pts.length){const p=s.pts[0],a=m.p(p),b=m.p([p[0]+off[0],p[1]+off[1]]);off=[b[0]-a[0],b[1]-a[1]]}
 return{...s,pts:s.pts.map(m.p),size:s.size*m.k,...(off?{off}:{}),...(s.sel?{sel:remapSel(s.sel,m)}:{})}}
export function remapShape(s:Shp,m:Remap):Shp{const[x0,y0]=m.p([s.x0,s.y0]),[x1,y1]=m.p([s.x1,s.y1]);return{...s,x0,y0,x1,y1,sw:s.sw*m.k}}
export function remapLayer(l:IL,m:Remap):IL{const mask=l.mask?remapSel(l.mask,m):l.mask;if(l.kind!=='img')return{...l,mask};const[x,y]=m.p([l.x,l.y]);return{...l,mask,x,y,w:l.w*m.k,rot:m.rot(l.rot),flip:m.mirror?!l.flip:l.flip}}
// ---- one undo history for the whole picture: settings, strokes, shapes, layers and masks, in the order they were made
export type Edit<S>={s:S;strokes:Stroke[];shapes:Shp[];layers:IL[];adjMask:Sel|null;lmask:object};
const js=(v:unknown)=>JSON.stringify(v);
/** Names what differs between two states. '' means nothing you could see. A framing that only got written down differently does not count. */
export function editKey<S extends object>(a:Edit<S>,b:Edit<S>,sameFr:boolean):string{const o:string[]=[];
 if(a.s!==b.s)for(const k of new Set([...Object.keys(a.s),...Object.keys(b.s)]))if(js((a.s as any)[k])!==js((b.s as any)[k])&&!(sameFr&&['cr','zoom','px','py'].includes(k)))o.push(k);
 if(a.strokes!==b.strokes&&!(sameFr&&a.strokes.length===b.strokes.length&&js(a.strokes)===js(b.strokes)))o.push('strokes:'+b.strokes.length);
 for(const k of ['shapes','layers'] as const)if(a[k]!==b[k]&&js(a[k])!==js(b[k]))o.push(k+':'+b[k].length);
 for(const k of ['adjMask','lmask'] as const)if(a[k]!==b[k]&&js(a[k])!==js(b[k]))o.push(k);
 return o.join()}
export function makeHistory<T>(max=100){let past:T[]=[],next:T[]=[],cur:T|null=null,last={key:'',ges:-1,t:0};
 return{reset(v:T|null){past=[];next=[];cur=v;last={key:'',ges:-1,t:0}},now:()=>cur,canUndo:()=>past.length>0,canRedo:()=>next.length>0,
  /** key: what changed. ges: number of the pointer press it belongs to. held: that press is still down. One drag or one burst of typing is one step. */
  record(v:T,key:string,ges=0,held=false,t=Date.now()){if(!key||!cur){cur=v;return}
   if(!(past.length&&key===last.key&&ges===last.ges&&(held||t-last.t<700))){past.push(cur);if(past.length>max)past.shift()}next=[];cur=v;last={key,ges,t}},
  undo(){const p=past.pop();if(!p||!cur)return null;next.push(cur);cur=p;last={key:'',ges:-1,t:0};return p},
  redo(){const n=next.pop();if(!n||!cur)return null;past.push(cur);cur=n;last={key:'',ges:-1,t:0};return n}}}
