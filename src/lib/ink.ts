// Liquid ink for the light and dark switch: a blot opens at the button, shoots out and flows over the page in tongues, with loose drops ahead of it.
// Every frame is a real outline (an SVG path) around the wet area, so the page under it stays sharp at any size and nothing has to be decoded.
const S=256;let tex:Float32Array|null=null;
const hash=(x:number,y:number)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
/** One small noise picture that repeats without a seam. Everything that moves is read from it, so a frame costs very little. */
function noise(){if(tex)return tex;const t=new Float32Array(S*S);
 for(const[n,a,k]of[[8,.52,1],[16,.27,2],[32,.14,3],[64,.07,4]])for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x*n/S,v=y*n/S,i=u|0,j=v|0,f=u-i,g=v-j,p=f*f*(3-2*f),q=g*g*(3-2*g),h=(m:number,o:number)=>hash((m%n)+k*97,(o%n)+k*57);
  const A=h(i,j),B=h(i+1,j),C=h(i,j+1),D=h(i+1,j+1);t[y*S+x]+=a*(A+(B-A)*p+(C-A)*q+(A-B-C+D)*p*q)}
 return tex=t}
const at=(t:Float32Array,x:number,y:number)=>{x=x*32;y=y*32;const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=i&255,b=(i+1)&255,c=(j&255)*S,d=((j+1)&255)*S;const p=t[c+a],q=t[c+b],r=t[d+a],s=t[d+b];return p+(q-p)*f+(r-p)*g+(p-q-r+s)*f*g};
export type Ink={(k:number):string};
/** k runs from 0 to 1. Returns the wet area as path data: '' while dry, and the whole screen at the end. */
export function makeInk(W:number,H:number,ox:number,oy:number,seed=0):Ink{
 const t=noise();const cell=Math.max(4,Math.sqrt(W*H/16000)),nx=Math.ceil(W/cell)+5,ny=Math.ceil(H/cell)+5,N=nx*ny;
 const F=new Float32Array(N),next=new Int32Array(N*2);
 const far=Math.max(Math.hypot(ox,oy),Math.hypot(W-ox,oy),Math.hypot(ox,H-oy),Math.hypot(W-ox,H-oy));
 const U=Math.max(520,Math.min(1100,Math.sqrt(W*H)*.85));// the size of the swirls follows the screen, within reason
 const whole=`M0 0H${W}V${H}H0Z`;
 return k=>{
  if(k<=0)return'';if(k>=1)return whole;
  // fast out of the button, then slower, never stopping
  const go=1-Math.pow(1-k,1.45),R=(far+U*.06)*go*Math.min(1,.2+k*6),lead0=R/U,wild=Math.min(1,.03+lead0*1.75),time=k*1.3;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const n=j*nx+i;if(!i||!j||i===nx-1||j===ny-1){F[n]=-1;continue}// a dry frame just outside the screen closes every outline
   const x=((i-2)*cell-ox)/U,y=((j-2)*cell-oy)/U,d0=Math.sqrt(x*x+y*y)+1e-4;
   // far behind or far ahead of the front there is nothing to work out
   if(d0<lead0-.85*wild){F[n]=1;continue}if(d0>lead0+.8*wild+.02){F[n]=-1;continue}
   // slow large currents bend the space, then small curls bend it again: this is what makes it look wet
   const a=at(t,x*1.1+seed+time*.3,y*1.1+3.1)-.5,b=at(t,x*1.1+7.7,y*1.1+seed-time*.34)-.5;
   const c=at(t,x*2.7+b*1.9+1.3,y*2.7+a*1.9+seed+time*.75)-.5,e=at(t,x*2.7-a*1.9+seed,y*2.7+b*1.9+5.2-time*.7)-.5;
   const px=x+(a*.62+c*.3)*wild,py=y+(b*.62+e*.3)*wild,d=Math.sqrt(px*px+py*py)+1e-4;
   if(Math.abs(lead0-d)>.62*wild+.02){F[n]=lead0-d;continue}// the edge cannot reach this far: skip the fine detail
   // tongues: noise stretched along the direction of travel
   const ux=x/d0,uy=y/d0,fing=at(t,ux*2.6+d0*.55+c*.8+seed,uy*2.6-d0*.35+e*.8+time*.3)-.5,thin=Math.abs(at(t,ux*5.2+px*1.2+9.1,uy*5.2+py*1.2+seed)-.5);
   const lead=lead0-d;let f=lead+(fing*.6+(.06-thin)*1.05)*wild*.62;
   // loose drops and threads just ahead of the front, small dry islands just behind it
   const near=Math.exp(-lead*lead*(lead<0?13:34))*wild;if(near<.03){F[n]=f;continue}const r=Math.abs(at(t,px*3.1+c*3+seed,py*3.1+e*3+2.2)-.5),r2=Math.abs(at(t,px*6.5+e*2.2+4.4,py*6.5-c*2.2+seed)-.5);f+=near*(Math.max(.06-r,(.05-r2)*.9)*1.9+(lead<0?.015:-.03));
   F[n]=f}
  return outline(F,next,nx,ny,cell)}}
/** Walks round every wet area once (marching squares) and rounds the corners. */
function outline(F:Float32Array,next:Int32Array,nx:number,ny:number,cell:number){
 const N=nx*ny;next.fill(-1);
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const n=j*nx+i,a=F[n]>0?1:0,b=F[n+1]>0?2:0,c=F[n+nx+1]>0?4:0,d=F[n+nx]>0?8:0,m=a|b|c|d;if(!m||m===15)continue;
  const T=n,B=n+nx,L=N+n,Q=N+n+1;// edges: top, bottom, left, right
  switch(m){case 1:next[T]=L;break;case 2:next[Q]=T;break;case 3:next[Q]=L;break;case 4:next[B]=Q;break;case 6:next[B]=T;break;case 7:next[B]=L;break;case 8:next[L]=B;break;case 9:next[T]=B;break;case 11:next[Q]=B;break;case 12:next[L]=Q;break;case 13:next[T]=Q;break;case 14:next[L]=T;break;
   default:{const mid=F[n]+F[n+1]+F[n+nx]+F[n+nx+1]>0;if(m===5){if(mid){next[T]=Q;next[B]=L}else{next[T]=L;next[B]=Q}}else if(mid){next[L]=T;next[Q]=B}else{next[Q]=T;next[L]=B}}}}
 const pt=(e:number):[number,number]=>{const v=e>=N,n=v?e-N:e,i=n%nx,j=(n-i)/nx,p=F[n],q=F[v?n+nx:n+1],s=p/(p-q);return[(i-2+(v?0:s))*cell,(j-2+(v?s:0))*cell]};
 const o:string[]=[],r=(x:number)=>Math.round(x*10)/10;
 for(let s=0;s<N*2;s++){if(next[s]<0)continue;const P:[number,number][]=[];let e=s;while(e>=0&&next[e]>=0){P.push(pt(e));const f=next[e];next[e]=-1;e=f}
  const L=P.length;if(L<4)continue;const m=(a:[number,number],b:[number,number])=>r((a[0]+b[0])/2)+' '+r((a[1]+b[1])/2);
  o.push('M'+m(P[L-1],P[0]));for(let i=0;i<L;i++)o.push('Q'+r(P[i][0])+' '+r(P[i][1])+' '+m(P[i],P[(i+1)%L]));o.push('Z')}
 return o.join('')}
