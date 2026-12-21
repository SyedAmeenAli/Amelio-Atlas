// Clarity (local contrast), dehaze and noise reduction on RGBA bytes. Pure functions.
function box(src:Float32Array,w:number,h:number,r:number){
 const tmp=new Float32Array(src.length),out=new Float32Array(src.length);const n=2*r+1;
 for(let y=0;y<h;y++){let acc=0;const o=y*w;for(let x=-r;x<=r;x++)acc+=src[o+Math.min(w-1,Math.max(0,x))];
  for(let x=0;x<w;x++){tmp[o+x]=acc/n;acc+=src[o+Math.min(w-1,x+r+1)]-src[o+Math.max(0,x-r)]}}
 for(let x=0;x<w;x++){let acc=0;for(let y=-r;y<=r;y++)acc+=tmp[Math.min(h-1,Math.max(0,y))*w+x];
  for(let y=0;y<h;y++){out[y*w+x]=acc/n;acc+=tmp[Math.min(h-1,y+r+1)*w+x]-tmp[Math.max(0,y-r)*w+x]}}
 return out}
const clamp=(v:number)=>v<0?0:v>255?255:v;
/** Clarity: contrast at a large scale, mostly in the midtones. amount -100..100 (negative softens). */
export function clarity(d:Uint8ClampedArray,w:number,h:number,amount:number){
 if(!amount)return;const n=w*h;const Y=new Float32Array(n);for(let i=0;i<n;i++){const j=i*4;Y[i]=.299*d[j]+.587*d[j+1]+.114*d[j+2]}
 const r=Math.max(2,Math.round(Math.min(w,h)*.03));let B=Y;for(let p=0;p<3;p++)B=box(B,w,h,r);const a=amount/100*1.2;
 for(let i=0;i<n;i++){const m=1-Math.pow(Math.abs(Y[i]/127.5-1),2);const add=(Y[i]-B[i])*a*m;const j=i*4;d[j]=clamp(d[j]+add);d[j+1]=clamp(d[j+1]+add);d[j+2]=clamp(d[j+2]+add)}}
/** Dehaze using a dark-channel estimate of the haze. amount -100..100 (negative adds haze). */
export function dehaze(d:Uint8ClampedArray,w:number,h:number,amount:number){
 if(!amount)return;const n=w*h;const mn=new Float32Array(n);const Y=new Float32Array(n);
 for(let i=0;i<n;i++){const j=i*4;mn[i]=Math.min(d[j],d[j+1],d[j+2]);Y[i]=mn[i]}
 const r=Math.max(2,Math.round(Math.min(w,h)*.02));
 // approximate a local minimum with a box blur of the minimum channel pulled toward its darker values
 const dc=box(mn,w,h,r);for(let i=0;i<n;i++)dc[i]=Math.min(dc[i],mn[i]*1.0+(dc[i]-mn[i])*.5);
 const sorted=Float32Array.from(dc).sort();const A=Math.max(120,sorted[Math.floor(n*.995)]||255);
 if(amount>0){const wgt=amount/100*.92;for(let i=0;i<n;i++){const t=Math.max(.2,1-wgt*dc[i]/A);const j=i*4;for(let c=0;c<3;c++)d[j+c]=clamp((d[j+c]-A)/t+A)}}
 else{const k=-amount/100*.5;for(let i=0;i<n;i++){const j=i*4;for(let c=0;c<3;c++)d[j+c]=d[j+c]*(1-k)+A*k}}}
/** Noise reduction: luma uses an edge-preserving 5x5 bilateral filter; colour blurs chroma only. Both 0..100. */
export function denoise(d:Uint8ClampedArray,w:number,h:number,luma:number,chroma:number){
 if(!luma&&!chroma)return;const n=w*h;const Y=new Float32Array(n),Cb=new Float32Array(n),Cr=new Float32Array(n);
 for(let i=0;i<n;i++){const j=i*4,r=d[j],g=d[j+1],b=d[j+2];Y[i]=.299*r+.587*g+.114*b;Cb[i]=-.1687*r-.3313*g+.5*b;Cr[i]=.5*r-.4187*g-.0813*b}
 let Y2=Y;
 if(luma){const sr=6+luma*.9,inv=1/(2*sr*sr),R=2;Y2=new Float32Array(n);const sp=[1,.8,.45];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,c=Y[i];let s=0,ws=0;
   for(let dy=-R;dy<=R;dy++){const yy=Math.min(h-1,Math.max(0,y+dy));for(let dx=-R;dx<=R;dx++){const xx=Math.min(w-1,Math.max(0,x+dx));const v=Y[yy*w+xx];const df=v-c;const wt=sp[Math.max(Math.abs(dx),Math.abs(dy))]*Math.exp(-df*df*inv)*(Math.abs(dx)+Math.abs(dy)>3?.5:1);s+=v*wt;ws+=wt}}
   Y2[i]=s/ws}}
 let Cb2=Cb,Cr2=Cr;if(chroma){const r=Math.max(1,Math.round(chroma/100*Math.min(w,h)*.012));Cb2=box(Cb,w,h,r);Cr2=box(Cr,w,h,r)}
 for(let i=0;i<n;i++){const j=i*4,y=Y2[i],cb=Cb2[i],cr=Cr2[i];d[j]=clamp(y+1.402*cr);d[j+1]=clamp(y-.34414*cb-.71414*cr);d[j+2]=clamp(y+1.772*cb)}}
