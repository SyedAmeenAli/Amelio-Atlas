// Palette extraction: weighted k-means in OKLab on a downscaled copy of an image.
// Deterministic (seeded), runs in the page, no data leaves the browser.
import {build,fit,lch,mix,toLch,toOk} from './palette';
import {hex2rgb} from './colour';

export type Swatch={hex:string;share:number;L:number;C:number;h:number;tag?:string};
export type ExtractOpts={count:number;skipWhite:boolean;skipBlack:boolean;maxSide?:number};
const H=(r:number,g:number,b:number)=>('#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')).toUpperCase();

/** Pixels from a canvas or image, as histogram bins: [r,g,b,count]. Transparent pixels are ignored. */
export function bins(src:CanvasImageSource&{width?:number;height?:number;naturalWidth?:number;naturalHeight?:number},o:ExtractOpts){
 const sw=(src as HTMLImageElement).naturalWidth||(src as HTMLCanvasElement).width||1,sh=(src as HTMLImageElement).naturalHeight||(src as HTMLCanvasElement).height||1;
 const k=Math.min(1,(o.maxSide||96)/Math.max(sw,sh));const w=Math.max(1,Math.round(sw*k)),h=Math.max(1,Math.round(sh*k));
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true})!;x.drawImage(src,0,0,w,h);
 const d=x.getImageData(0,0,w,h).data;const m=new Map<number,[number,number,number,number]>();
 for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const r=d[i],g=d[i+1],b=d[i+2];
  const key=(r>>3)<<10|(g>>3)<<5|(b>>3);const e=m.get(key);if(e){e[0]+=r;e[1]+=g;e[2]+=b;e[3]++}else m.set(key,[r,g,b,1])}
 const out:[number,number,number,number][]=[];
 for(const e of m.values()){const n=e[3];const r=e[0]/n,g=e[1]/n,b=e[2]/n;const hx=H(r,g,b);const[L,a,bb]=toOk(hx);const Cc=Math.hypot(a,bb);
  if(o.skipWhite&&L>.965&&Cc<.025)continue;if(o.skipBlack&&L<.12)continue;out.push([r,g,b,n])}
 return out}

const rng=(seed:number)=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const d2=(p:number[],q:number[])=>{const a=p[0]-q[0],b=p[1]-q[1],c=p[2]-q[2];return a*a+b*b+c*c};

export function extractFrom(src:Parameters<typeof bins>[0],o:ExtractOpts):Swatch[]{
 const pts=bins(src,o);if(!pts.length)return[];
 const lab=pts.map(p=>toOk(H(p[0],p[1],p[2])));const wt=pts.map(p=>p[3]);const total=wt.reduce((a,b)=>a+b,0);
 const K=Math.min(pts.length,Math.max(2,o.count*2));const rand=rng(12345);
 // k-means++ seeding
 const cen:number[][]=[lab[Math.floor(rand()*lab.length)].slice()];
 while(cen.length<K){const dist=lab.map((p,i)=>wt[i]*Math.min(...cen.map(c=>d2(p,c))));const s=dist.reduce((a,b)=>a+b,0);if(s<=0)break;let r=rand()*s,i=0;for(;i<dist.length-1;i++){r-=dist[i];if(r<=0)break}cen.push(lab[i].slice())}
 const asg=new Array(lab.length).fill(0);
 for(let it=0;it<14;it++){let moved=false;
  lab.forEach((p,i)=>{let best=0,bd=1e9;cen.forEach((c,j)=>{const dd=d2(p,c);if(dd<bd){bd=dd;best=j}});if(asg[i]!==best){asg[i]=best;moved=true}});
  const sum=cen.map(()=>[0,0,0,0]);lab.forEach((p,i)=>{const s=sum[asg[i]];s[0]+=p[0]*wt[i];s[1]+=p[1]*wt[i];s[2]+=p[2]*wt[i];s[3]+=wt[i]});
  sum.forEach((s,j)=>{if(s[3]>0){cen[j]=[s[0]/s[3],s[1]/s[3],s[2]/s[3]]}});if(!moved)break}
 // representative real colour per cluster: member nearest the centre
 let cl=cen.map((c,j)=>{let w=0,best=-1,bd=1e9;lab.forEach((p,i)=>{if(asg[i]!==j)return;w+=wt[i];const dd=d2(p,c);if(dd<bd){bd=dd;best=i}});return{c,w,best}}).filter(x=>x.w>0&&x.best>=0);
 // merge clusters closer than a just-noticeable-plus difference
 cl.sort((a,b)=>b.w-a.w);const kept:typeof cl=[];
 for(const x of cl){const near=kept.find(k=>Math.sqrt(d2(k.c,x.c))<.045);if(near)near.w+=x.w;else kept.push({...x})}
 kept.sort((a,b)=>b.w-a.w);
 const big=kept.filter((k,i)=>i===0||k.w/total>=.015);const sw:Swatch[]=big.slice(0,o.count).map(k=>{const p=pts[k.best];const hex=H(p[0],p[1],p[2]);const[L,C,h]=toLch(hex);return{hex,share:k.w/total,L,C,h}});
 return tag(sw)}

/** Labels like "Dominant", "Vibrant", "Muted", "Light", "Dark", each given to at most one swatch. */
export function tag(sw:Swatch[]):Swatch[]{
 const out=sw.map(s=>({...s,tag:undefined as string|undefined}));if(!out.length)return out;
 const take=(name:string,pick:()=>Swatch|undefined)=>{const s=pick();if(s&&!s.tag)s.tag=name};
 take('Dominant',()=>out[0]);
 take('Vibrant',()=>out.filter(s=>!s.tag&&s.C>.07&&s.L>.35&&s.L<.9&&s.share>=.01).sort((a,b)=>b.C-a.C)[0]);
 take('Light',()=>out.filter(s=>!s.tag&&s.L>.75).sort((a,b)=>b.L-a.L)[0]);
 take('Dark',()=>out.filter(s=>!s.tag&&s.L<.45).sort((a,b)=>a.L-b.L)[0]);
 take('Muted',()=>out.filter(s=>!s.tag&&s.C<.08&&s.C>.015).sort((a,b)=>b.share-a.share)[0]);
 return out}

export const fromHexes=(hs:string[]):Swatch[]=>tag(hs.map(h=>{const[L,C,hh]=toLch(h);return{hex:h.toUpperCase(),share:1/hs.length,L,C,h:hh}}));

/** Maps extracted colours onto the Colour lab's ten roles (light variant). System roles (success, warning, danger,
 *  border, muted) come from the generator; background, text and accents come from the image and are nudged to meet contrast. */
export function rolesFrom(sw:Swatch[]):string[]{
 if(!sw.length)return[];
 const vib=[...sw].filter(s=>s.C>.05).sort((a,b)=>b.C*Math.sqrt(b.share+.02)-a.C*Math.sqrt(a.share+.02))[0]||sw[0];
 const p=build(vib.hex,'analogous',false);
 const bgS=[...sw].filter(s=>s.L>=.9&&s.C<=.07).sort((a,b)=>b.share-a.share)[0];if(bgS)p[0]=bgS.hex;
 const txS=[...sw].filter(s=>s.L<=.4).sort((a,b)=>a.L-b.L)[0];
 p[2]=fit(txS?txS.hex:p[2],p[0],7);
 p[1]=mix(p[0],p[2],.06);p[9]=mix(p[0],p[2],.16);p[3]=fit(mix(p[2],p[0],.35),p[1],4.5);
 p[4]=fit(vib.hex,p[0],4.5);
 const a2=[...sw].filter(s=>s.C>.04&&Math.min(Math.abs(s.h-vib.h),360-Math.abs(s.h-vib.h))>=40).sort((a,b)=>b.C-a.C)[0];
 if(a2)p[5]=fit(a2.hex,p[0],3);
 return p}

export const cssVars=(sw:Swatch[])=>':root{\n'+sw.map((s,i)=>`  --image-${i+1}: ${s.hex.toLowerCase()};`).join('\n')+'\n}';
export const lum=(hex:string)=>{const[r,g,b]=hex2rgb(hex).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};


/** Rough rule-of-thumb chroma ceilings (OKLCH) for coated CMYK by hue. Not an ICC profile: it only flags colours that
 *  are likely to print duller than they look on screen and offers a pulled-back version. */
const ceil=(h:number)=>{const pts:[number,number][]=[[0,.19],[25,.19],[60,.17],[100,.16],[140,.16],[170,.13],[200,.11],[250,.16],[290,.17],[330,.19],[360,.19]];
 for(let i=1;i<pts.length;i++){if(h<=pts[i][0]){const[h0,c0]=pts[i-1],[h1,c1]=pts[i];return c0+(c1-c0)*(h-h0)/(h1-h0)}}return .19};
export function printCheck(hex:string):{risk:'ok'|'check'|'likely';safe:string;cmyk:number[]}{
 const[L,C,h]=toLch(hex);const lim=ceil(h);const safe=C>lim?lch(L,lim,h):hex.toUpperCase();
 const[r,g,b]=hex2rgb(hex).map(v=>v/255);const k=1-Math.max(r,g,b);const cm=k>=1?[0,0,0,100]:[(1-r-k)/(1-k),(1-g-k)/(1-k),(1-b-k)/(1-k),k].map(v=>Math.round(v*100));
 const risk=C>lim*1.15?'likely':C>lim*.9?'check':'ok';return{risk,safe,cmyk:cm}}
