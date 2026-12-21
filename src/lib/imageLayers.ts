// Extra image layers for the Image Studio. Positions are relative to the output frame (x, y = centre as a fraction of width/height, w = width as a fraction of frame width),
// so a layer lands in the same place at preview and export size.
import type {Sel} from './selection';
export type IL={id:string;name:string;kind:'img'|'color'|'adj';adj?:import('./adjLayer').AdjS;src:string;asp:number;x:number;y:number;w:number;rot:number;flip:boolean;op:number;bl:string;vis:boolean;lock:boolean;pos:'below'|'above';clip?:boolean;mask:Sel|null;col:string;col2:string;grad:boolean};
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
