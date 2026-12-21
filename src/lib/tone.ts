// Tone, colour balance and sharpening for the Image Studio. All work on 8-bit RGBA pixel data (ImageData.data).
export type ToneIn={ex:number;hl:number;sh:number;wh:number;bk:number;tmp:number;tnt:number;vib:number;shp:number;shr:number;sht:number};
export const toneOn=(s:ToneIn)=>!!(s.ex||s.hl||s.sh||s.wh||s.bk||s.tmp||s.tnt||s.vib);
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v));
/** Brightness-only mapping (0..1 -> 0..1) for exposure, blacks, whites, shadows and highlights. Colours are scaled by the same gain, so hues stay put. */
export function lumaCurve(s:ToneIn):Float32Array{
 const f=new Float32Array(256);const bp=-s.bk/100*.15,wp=1-s.wh/100*.15;
 for(let i=0;i<256;i++){let t=i/255;
  if(s.ex)t=Math.pow(Math.pow(t,2.2)*Math.pow(2,s.ex),1/2.2);
  t=clamp((t-bp)/Math.max(.2,wp-bp),0,1.5);
  const tt=clamp(t);
  t+= s.sh/100*.42*Math.pow(1-tt,2)*Math.min(1,tt*6+.15);   // shadows act on the dark half and fade out toward black so true black stays black
  t+= s.hl/100*.42*Math.pow(tt,2)*Math.min(1,(1-tt)*6+.15); // highlights act on the bright half and fade out toward white
  f[i]=clamp(t,0,1)}
 return f}
export function applyTone(d:Uint8ClampedArray,s:ToneIn){
 const f=lumaCurve(s);const gain=new Float32Array(256);for(let i=0;i<256;i++)gain[i]=i===0?1:f[i]*255/i;
 const tr=1+s.tmp/100*.25,tb=1-s.tmp/100*.25,tg=1-s.tnt/100*.2,tm=1+s.tnt/100*.08,v=s.vib/100;
 const lumaOn=!!(s.ex||s.hl||s.sh||s.wh||s.bk),col=!!(s.tmp||s.tnt),vib=!!s.vib;
 for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],b=d[i+2];
  if(lumaOn){const y=Math.round(.299*r+.587*g+.114*b);if(y<16){const dl=f[y]*255-y;r+=dl;g+=dl;b+=dl}else{const k=gain[y];r*=k;g*=k;b*=k}}
  if(col){r*=tr*tm;g*=tg;b*=tb*tm}
  if(vib){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=(mx-mn)/255,y=.299*r+.587*g+.114*b;const amt=v*(1-sat);r=y+(r-y)*(1+amt);g=y+(g-y)*(1+amt);b=y+(b-y)*(1+amt)}
  d[i]=r;d[i+1]=g;d[i+2]=b}}
function box(src:Float32Array,w:number,h:number,r:number){
 const tmp=new Float32Array(src.length),out=new Float32Array(src.length);const n=2*r+1;
 for(let y=0;y<h;y++){let acc=0;const o=y*w;for(let x=-r;x<=r;x++)acc+=src[o+Math.min(w-1,Math.max(0,x))];
  for(let x=0;x<w;x++){tmp[o+x]=acc/n;acc+=src[o+Math.min(w-1,x+r+1)]-src[o+Math.max(0,x-r)]}}
 for(let x=0;x<w;x++){let acc=0;for(let y=-r;y<=r;y++)acc+=tmp[Math.min(h-1,Math.max(0,y))*w+x];
  for(let y=0;y<h;y++){out[y*w+x]=acc/n;acc+=tmp[Math.min(h-1,y+r+1)*w+x]-tmp[Math.max(0,y-r)*w+x]}}
 return out}
/** Unsharp mask on brightness only (avoids coloured fringes). amount 0..200 %, radius in pixels, threshold 0..50 (ignore tiny differences, e.g. noise). */
export function unsharp(d:Uint8ClampedArray,w:number,h:number,amount:number,radius:number,thr:number){
 if(!amount||w<3||h<3)return;const n=w*h;let Y=new Float32Array(n);for(let i=0;i<n;i++){const j=i*4;Y[i]=.299*d[j]+.587*d[j+1]+.114*d[j+2]}
 const r=Math.max(1,Math.round(radius/1.6));let B=Y;for(let p=0;p<3;p++)B=box(B,w,h,r);
 const a=amount/100;for(let i=0;i<n;i++){let diff=Y[i]-B[i];if(Math.abs(diff)<thr)continue;const add=diff*a;const j=i*4;d[j]+=add;d[j+1]+=add;d[j+2]+=add}}
