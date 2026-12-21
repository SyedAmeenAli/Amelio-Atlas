// Levels and curves for the Image Studio. Both are turned into 256-entry lookup tables applied to every pixel, so the result is exact and cheap.
export type Pt=[number,number];
export type Curves=Record<string,Pt[]>; // keys: m (all colours), r, g, b. Missing key = straight line.
export type LevelsIn={lb:number;lw:number;lg:number;lob:number;low:number;cur:Curves};
const clamp=(v:number,a=0,b=255)=>Math.min(b,Math.max(a,v));
export const ID:Pt[]=[[0,0],[255,255]];
export const isIdentityCurve=(p?:Pt[])=>!p||(p.length===2&&p[0][0]===0&&p[0][1]===0&&p[1][0]===255&&p[1][1]===255);
/** Monotone cubic (Fritsch-Carlson) through the points, so the curve never overshoots between points. */
export function curveLut(pts?:Pt[]):Uint8Array{
 const lut=new Uint8Array(256);const p=[...(pts&&pts.length>=2?pts:ID)].sort((a,b)=>a[0]-b[0]);const n=p.length;
 const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);const d:number[]=[],m:number[]=new Array(n).fill(0);
 for(let i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/Math.max(1e-6,xs[i+1]-xs[i]));
 m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
 for(let i=0;i<n-1;i++){if(d[i]===0){m[i]=0;m[i+1]=0;continue}const a=m[i]/d[i],b=m[i+1]/d[i];const s=a*a+b*b;if(s>9){const t=3/Math.sqrt(s);m[i]=t*a*d[i];m[i+1]=t*b*d[i]}}
 let seg=0;for(let x=0;x<256;x++){while(seg<n-2&&x>xs[seg+1])seg++;
  if(x<=xs[0]){lut[x]=clamp(Math.round(ys[0]));continue}if(x>=xs[n-1]){lut[x]=clamp(Math.round(ys[n-1]));continue}
  const h=xs[seg+1]-xs[seg],t=(x-xs[seg])/h,t2=t*t,t3=t2*t;
  const v=(2*t3-3*t2+1)*ys[seg]+(t3-2*t2+t)*h*m[seg]+(-2*t3+3*t2)*ys[seg+1]+(t3-t2)*h*m[seg+1];lut[x]=clamp(Math.round(v))}
 return lut}
export function levelsLut(s:LevelsIn):Uint8Array{
 const lut=new Uint8Array(256);const lw=Math.max(s.lb+1,s.lw);
 for(let v=0;v<256;v++){let t=clamp((v-s.lb)/(lw-s.lb),0,1);t=Math.pow(t,1/Math.max(.05,s.lg));lut[v]=clamp(Math.round(s.lob+(s.low-s.lob)*t))}return lut}
/** One table per colour channel (r,g,b): levels, then the all-colours curve, then the channel's own curve. null when nothing is changed. */
export function buildLut(s:LevelsIn):[Uint8Array,Uint8Array,Uint8Array]|null{
 const lvId=s.lb===0&&s.lw===255&&s.lg===1&&s.lob===0&&s.low===255;
 const cur=s.cur||{};if(lvId&&isIdentityCurve(cur.m)&&isIdentityCurve(cur.r)&&isIdentityCurve(cur.g)&&isIdentityCurve(cur.b))return null;
 const L=levelsLut(s),M=curveLut(cur.m);
 const mk=(k:string)=>{const C=curveLut(cur[k]);const o=new Uint8Array(256);for(let v=0;v<256;v++)o[v]=C[M[L[v]]];return o};
 return[mk('r'),mk('g'),mk('b')]}
export type Hist={l:number[];r:number[];g:number[];b:number[]};
export function histogram(c:HTMLCanvasElement):Hist{
 const h:Hist={l:new Array(256).fill(0),r:new Array(256).fill(0),g:new Array(256).fill(0),b:new Array(256).fill(0)};
 if(!c.width||!c.height)return h;const d=c.getContext('2d',{willReadFrequently:true})!.getImageData(0,0,c.width,c.height).data;
 for(let i=0;i<d.length;i+=16){if(d[i+3]<8)continue;h.r[d[i]]++;h.g[d[i+1]]++;h.b[d[i+2]]++;h.l[Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2])]++}return h}
/** Auto levels: black and white points where 0.5% of pixels are clipped at each end. */
export function autoLevels(h:Hist,clip=.005):{lb:number;lw:number}{
 const tot=h.l.reduce((a,b)=>a+b,0);if(!tot)return{lb:0,lw:255};let a=0,lb=0;for(let i=0;i<256;i++){a+=h.l[i];if(a>tot*clip){lb=i;break}}
 a=0;let lw=255;for(let i=255;i>=0;i--){a+=h.l[i];if(a>tot*clip){lw=i;break}}return{lb,lw:Math.max(lb+8,lw)}}
export const CURVE_PRESETS:[string,Curves][]=[
 ['S-curve contrast',{m:[[0,0],[64,48],[192,208],[255,255]]}],
 ['Lift shadows',{m:[[0,28],[80,96],[255,255]]}],
 ['Faded blacks',{m:[[0,40],[255,255]]}],
 ['Brighten midtones',{m:[[0,0],[128,160],[255,255]]}],
 ['Darken midtones',{m:[[0,0],[128,96],[255,255]]}],
 ['Invert',{m:[[0,255],[255,0]]}],
 ['Cross-process',{r:[[0,0],[100,70],[200,225],[255,255]],g:[[0,0],[128,135],[255,255]],b:[[0,40],[255,215]]}],
 ['Warm highlights',{r:[[0,0],[160,175],[255,255]],b:[[0,0],[160,145],[255,235]]}]];
