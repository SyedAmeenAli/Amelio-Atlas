// Vector shapes for the Image Studio. Coordinates are relative to the output frame (0..1), like brush strokes, so they render the same at
// preview and export size. Shapes are drawn on top of the finished image and never modify the photo pixels.
export type SK='rect'|'ellipse'|'line'|'arrow';
export type Shp={id:string;k:SK;x0:number;y0:number;x1:number;y1:number;fill:string|null;stroke:string|null;sw:number;op:number;rad:number;bl:string};
export const isLine=(k:SK)=>k==='line'||k==='arrow';
function rr(x:CanvasRenderingContext2D,l:number,t:number,w:number,h:number,r:number){r=Math.max(0,Math.min(r,w/2,h/2));x.moveTo(l+r,t);x.arcTo(l+w,t,l+w,t+h,r);x.arcTo(l+w,t+h,l,t+h,r);x.arcTo(l,t+h,l,t,r);x.arcTo(l,t,l+w,t,r);x.closePath()}
export function drawShapes(c:HTMLCanvasElement,list:Shp[]){
 const W=c.width,H=c.height;if(!list.length||!W||!H)return;const x=c.getContext('2d')!;const u=W/1000;
 for(const s of list){
  x.save();x.globalAlpha=Math.max(0,Math.min(1,s.op/100));x.globalCompositeOperation=(s.bl||'source-over') as GlobalCompositeOperation;
  const ax=s.x0*W,ay=s.y0*H,bx=s.x1*W,by=s.y1*H;
  if(isLine(s.k)){
   if(s.stroke){const lw=Math.max(1,s.sw*u);x.strokeStyle=s.stroke;x.fillStyle=s.stroke;x.lineWidth=lw;x.lineCap='round';x.lineJoin='round';
    const ang=Math.atan2(by-ay,bx-ax),len=Math.hypot(bx-ax,by-ay);const head=Math.min(len*.6,Math.max(lw*3.5,12*u));
    x.beginPath();x.moveTo(ax,ay);
    if(s.k==='arrow'&&len>1){const ex=bx-Math.cos(ang)*head*.7,ey=by-Math.sin(ang)*head*.7;x.lineTo(ex,ey);x.stroke();
     x.beginPath();x.moveTo(bx,by);x.lineTo(bx-Math.cos(ang-.45)*head,by-Math.sin(ang-.45)*head);x.lineTo(bx-Math.cos(ang+.45)*head,by-Math.sin(ang+.45)*head);x.closePath();x.fill()}
    else{x.lineTo(bx,by);x.stroke()}}}
  else{
   const l=Math.min(ax,bx),t=Math.min(ay,by),w=Math.abs(bx-ax),h=Math.abs(by-ay);x.beginPath();
   if(s.k==='ellipse')x.ellipse(l+w/2,t+h/2,Math.max(.01,w/2),Math.max(.01,h/2),0,0,Math.PI*2);else rr(x,l,t,w,h,Math.min(w,h)/2*s.rad/100);
   if(s.fill){x.fillStyle=s.fill;x.fill()}
   if(s.stroke&&s.sw>0){x.strokeStyle=s.stroke;x.lineWidth=s.sw*u;x.lineJoin='round';x.stroke()}}
  x.restore()}}
/** Topmost shape under the point p (0..1), or ''. */
export function hitShape(list:Shp[],p:[number,number],W:number,H:number):string{
 const px=p[0]*W,py=p[1]*H,u=W/1000;
 for(let i=list.length-1;i>=0;i--){const s=list[i];const ax=s.x0*W,ay=s.y0*H,bx=s.x1*W,by=s.y1*H;
  if(isLine(s.k)){const dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1;const t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/L2));const d=Math.hypot(px-(ax+dx*t),py-(ay+dy*t));if(d<=Math.max(8*u,s.sw*u/2+6*u))return s.id;continue}
  const l=Math.min(ax,bx),t=Math.min(ay,by),w=Math.abs(bx-ax),h=Math.abs(by-ay),tol=6*u;
  if(s.k==='ellipse'){const cx=l+w/2,cy=t+h/2,rx=w/2+tol,ry=h/2+tol;if(((px-cx)/rx)**2+((py-cy)/ry)**2<=1)return s.id}
  else if(px>=l-tol&&px<=l+w+tol&&py>=t-tol&&py<=t+h+tol)return s.id}
 return''}
