// Selections for the Image Studio. A selection is stored as a small description in coordinates relative to the output frame (0..1),
// so it can be turned into a mask at preview size and again at export size. The mask is an alpha mask: white where selected.
// Magic wand selections are re-computed from the un-adjusted picture at the same framing (seed point + tolerance), so they follow the photo's colours, not its edits.
export type SelT='rect'|'ellipse'|'lasso'|'wand'|'group';
export type Op='add'|'sub'|'and';
export type Sel={t:SelT;parts?:{op:Op;s:Sel}[];a?:[number,number];b?:[number,number];pts?:[number,number][];seed?:[number,number];tol?:number;contig?:boolean;f:number;inv:boolean};
export type Src=(W:number,H:number)=>HTMLCanvasElement;
const mk=(W:number,H:number)=>{const c=document.createElement('canvas');c.width=Math.max(1,W);c.height=Math.max(1,H);return c};
const cache=new Map<string,HTMLCanvasElement>();
export function selLabel(s:Sel):string{return s.t==='group'?`combined selection (${s.parts?.length||0} parts)`:s.t==='rect'?'rectangle':s.t==='ellipse'?'ellipse':s.t==='lasso'?'freehand shape':'colour range'}
export function shapePath(x:CanvasRenderingContext2D,s:Sel,W:number,H:number){
 x.beginPath();
 if(s.t==='rect'&&s.a&&s.b){const x0=Math.min(s.a[0],s.b[0])*W,y0=Math.min(s.a[1],s.b[1])*H;x.rect(x0,y0,Math.abs(s.b[0]-s.a[0])*W,Math.abs(s.b[1]-s.a[1])*H)}
 else if(s.t==='ellipse'&&s.a&&s.b){const cx=(s.a[0]+s.b[0])/2*W,cy=(s.a[1]+s.b[1])/2*H;x.ellipse(cx,cy,Math.max(.5,Math.abs(s.b[0]-s.a[0])*W/2),Math.max(.5,Math.abs(s.b[1]-s.a[1])*H/2),0,0,Math.PI*2)}
 else if(s.t==='lasso'&&s.pts&&s.pts.length>2){s.pts.forEach((p,i)=>i?x.lineTo(p[0]*W,p[1]*H):x.moveTo(p[0]*W,p[1]*H));x.closePath()}}
function wand(s:Sel,W:number,H:number,src:Src){
 const sc=Math.min(1,1000/Math.max(W,H)),w=Math.max(1,Math.round(W*sc)),h=Math.max(1,Math.round(H*sc));
 const o=mk(w,h),ox=o.getContext('2d',{willReadFrequently:true})!;ox.drawImage(src(W,H),0,0,w,h);const d=ox.getImageData(0,0,w,h).data;
 const sx=Math.min(w-1,Math.max(0,Math.floor((s.seed?.[0]??.5)*w))),sy=Math.min(h-1,Math.max(0,Math.floor((s.seed?.[1]??.5)*h)));const si=(sy*w+sx)*4;
 const r0=d[si],g0=d[si+1],b0=d[si+2],a0=d[si+3];const thr=((s.tol??30)*2.2)**2;
 const ok=(i:number)=>{const j=i*4;if(d[j+3]<10&&a0<10)return true;const dr=d[j]-r0,dg=d[j+1]-g0,db=d[j+2]-b0;return dr*dr+dg*dg+db*db<=thr};
 const hit=new Uint8Array(w*h);
 if(s.contig===false){for(let i=0;i<w*h;i++)if(ok(i))hit[i]=1}
 else{const st=new Int32Array(w*h);let n=0;const si2=sy*w+sx;st[n++]=si2;hit[si2]=1;
  while(n){const i=st[--n],x=i%w,y=(i/w)|0;
   if(x>0&&!hit[i-1]&&ok(i-1)){hit[i-1]=1;st[n++]=i-1}if(x<w-1&&!hit[i+1]&&ok(i+1)){hit[i+1]=1;st[n++]=i+1}
   if(y>0&&!hit[i-w]&&ok(i-w)){hit[i-w]=1;st[n++]=i-w}if(y<h-1&&!hit[i+w]&&ok(i+w)){hit[i+w]=1;st[n++]=i+w}}}
 const out=ox.createImageData(w,h);for(let i=0;i<w*h;i++){if(hit[i]){const j=i*4;out.data[j]=out.data[j+1]=out.data[j+2]=255;out.data[j+3]=255}}
 ox.putImageData(out,0,0);return o}
/** Combine a new selection with the current one. */
export function combine(cur:Sel|null,add:Sel,op:Op|'replace'):Sel{if(!cur||op==='replace')return add;const base:Sel=cur.t==='group'?cur:{t:'group',parts:[{op:'add',s:{...cur}}],f:0,inv:false};return{...base,parts:[...(base.parts||[]),{op,s:add}]}}
/** Alpha mask for a selection at W×H. `ver` names the framing of the picture so wand results can be reused. */
export function selMask(s:Sel,W:number,H:number,src:Src,ver:string):HTMLCanvasElement{
 const key=ver+'|'+W+'x'+H+'|'+JSON.stringify(s);const hitc=cache.get(key);if(hitc)return hitc;
 let m=mk(W,H);const x=m.getContext('2d')!;
 if(s.t==='group'){for(const p of s.parts||[]){const pm=selMask(p.s,W,H,src,ver);x.globalCompositeOperation=p.op==='add'?'source-over':p.op==='sub'?'destination-out':'destination-in';x.drawImage(pm,0,0)}x.globalCompositeOperation='source-over'}
 else if(s.t==='wand'){const k=ver+'|'+W+'x'+H+'|w'+JSON.stringify([s.seed,s.tol,s.contig]);let b=cache.get(k);if(!b){b=wand(s,W,H,src);cache.set(k,b)}x.drawImage(b,0,0,W,H)}
 else{x.fillStyle='#fff';shapePath(x,s,W,H);x.fill()}
 const px=s.f*W;
 if(px>.5){const t=mk(W,H),tx=t.getContext('2d')!;tx.filter=`blur(${px.toFixed(2)}px)`;tx.drawImage(m,0,0);m=t}
 if(s.inv){const t=mk(W,H),tx=t.getContext('2d')!;tx.fillStyle='#fff';tx.fillRect(0,0,W,H);tx.globalCompositeOperation='destination-out';tx.drawImage(m,0,0);m=t}
 if(cache.size>24)cache.delete(cache.keys().next().value as string);cache.set(key,m);return m}
