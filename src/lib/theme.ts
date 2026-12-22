import {keep} from './ls';
// Theme: Light / Dark / System, persisted in localStorage 'atlas.theme'. index.html applies it before first paint.
export type Mode='light'|'dark'|'system';
const K='atlas.theme';
// First visit is Light. Auto (follow the system) is used only when the user picks it.
export const getMode=():Mode=>{const v=localStorage.getItem(K);return v==='dark'||v==='light'||v==='system'?v:'light'};
export const resolve=(m:Mode):'light'|'dark'=>m==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):m;
const set=(m:Mode)=>{const e=document.documentElement;e.dataset.theme=resolve(m);e.dataset.mode=m};
let latest:Mode='light';
const subs=new Set<(m:Mode)=>void>();
// One global store: every component that shows the theme subscribes here, so the rail pill, Home and any other control never disagree.
export const subscribeMode=(f:(m:Mode)=>void)=>{subs.add(f);return()=>{subs.delete(f)}};// the newest request wins even if an earlier view transition has not run its callback yet
export function applyMode(m:Mode,origin?:{x:number;y:number},persist=true){
 if(persist)keep(K,m);
 latest=m;subs.forEach(f=>f(m));
 const e=document.documentElement;const same=resolve(m)===e.dataset.theme;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const vt=(document as any).startViewTransition;
 if(same||reduced||!origin||typeof vt!=='function'){
  if(!same&&!reduced){e.classList.add('theme-fade');set(m);setTimeout(()=>e.classList.remove('theme-fade'),350)}else set(m);return}
 if(!inkReady){e.classList.add('theme-fade');set(m);setTimeout(()=>e.classList.remove('theme-fade'),350);prepareInk();return}
 e.classList.add('vt-ink');const t=vt.call(document,()=>set(latest));
 t.ready.then(()=>{e.animate(inkKeyframes() as any,{duration:1650,easing:'linear',fill:'forwards',pseudoElement:'::view-transition-new(root)'})}).catch(()=>{e.classList.remove('vt-ink')});
 t.finished.finally(()=>e.classList.remove('vt-ink'))}
// The ink wipe, matched frame by frame to the reference reel: the new theme appears from the right through a wide, torn band of ink that moves left.
// The front starts quickly, then slows down. Points are [time 0..1, how far across the screen the front has travelled].
const INK:[number,number][]=[[0,0],[.06,.04],[.09,.13],[.15,.3],[.27,.5],[.36,.57],[.45,.63],[.55,.68],[.64,.73],[.73,.79],[.82,.85],[.91,.93],[1,1]];
// The reveal is five small layers that slide independently, so it behaves like ink and spray rather than one rigid slab:
//   a solid fill that follows the band, the torn band itself, and three drifts of specks that run ahead of it at different speeds and rise slightly as they go.
// Each picture is small (the band is under a screen wide), drawn once while the page is idle and decoded before it is ever needed, so the first frame does not stall.
// They reach the browser as blob addresses inside their own <style> rule, so nothing large is stored on the page or inherited by elements.
const BAND=80,SA=80,SB=70,SC=60;// widths in vw
export function inkKeyframes(){return INK.map(([o,p])=>{const c=128-176*p;const s=Math.sin(Math.PI*o);
 const pos=[c-BAND/2+'vw 0', c+10-SA-9*s+'vw '+(-4*o)+'vh', c+4-SB-18*s+'vw '+(-8*o)+'vh', c-SC-30*s+'vw '+(-5*o*o)+'vh', c+BAND/2-.3+'vw 0'].join(',');
 return{offset:o,maskPosition:pos,webkitMaskPosition:pos}})}
let inkReady=false,inkKey='',inkTimer=0;let inkStyle:HTMLStyleElement|null=null;let inkUrls:string[]=[];let inkKeep:HTMLImageElement[]=[];
const h2=(x:number,y:number)=>{let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
const vn=(x:number,y:number)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const a=h2(ix,iy),b=h2(ix+1,iy),c=h2(ix,iy+1),d=h2(ix+1,iy+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const toUrl=(c:HTMLCanvasElement)=>new Promise<string>(res=>c.toBlob(b=>res(b?URL.createObjectURL(b):''),'image/png'));
// kind 0 is the band: transparent on the left, torn in the middle, solid on the right. Kinds 1..3 are specks that thin out toward the left (the direction of travel).
function drawLayer(kind:number,W:number,H:number){
 const vw=[BAND,SA,SB,SC][kind],sc=.5,cw=Math.max(8,Math.round(vw/100*W*sc)),ch=Math.max(8,Math.round(H*sc*(kind===0?1:1+kind*.04)));
 const c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');if(!g)return null;
 const img=g.createImageData(cw,ch);const d=img.data;const wS=vw/100;// width in screens
 const K=[0,[20,52,.14,0],[40,100,.17,.05],[72,190,.2,.1]][kind] as any;
 for(let y=0;y<ch;y++){const yn=y/ch;const wave=.07*Math.sin(yn*5.2+1)+.035*Math.sin(yn*13+2)+.015*Math.sin(yn*31);
  for(let x=0;x<cw;x++){const xw=x/(cw/wS);// position in screens, from the layer's left edge
   const wx=xw+(vn(xw*3+kind*5,yn*6)-.5)*.16,wy=yn+(vn(xw*3+9,yn*6+4+kind*7)-.5)*.14;// swirl first, so shapes curl like spilled ink
   let a=0;
   if(kind===0){const u=(xw-wS/2+wave)/.2;
    if(u<-1.45)a=0;else if(u>1.45)a=1;else{const n=(vn(wx*8,wy*16)*.38+vn(wx*19+7,wy*42)*.28+vn(wx*44+3,wy*100)*.22+vn(wx*95+5,wy*210)*.12)-.5;a=u+n*1.45*2.6>0?1:0}}
   else{const dist=wS-xw;const dens=Math.exp(-dist/K[2])*Math.min(1,dist/.14);// 1 beside the band, falling off with distance ahead of it
    const n=(vn(wx*K[0]+kind*13,wy*K[1])*.6+vn(wx*K[0]*2.3+3,wy*K[1]*2.1+kind)*.4);
    const thr=.7+K[3]-dens*1.1+Math.max(0,1-xw/(.2*wS))*2;a=(n-.5)*2>thr?1:0}
   const k=(y*cw+x)*4;d[k]=d[k+1]=d[k+2]=0;d[k+3]=a*255}}
 g.putImageData(img,0,0);return c}
function prepareInk(){const W=innerWidth,H=innerHeight;const key=W+'x'+H;if(key===inkKey)return;inkKey=key;
 (async()=>{const cs=[0,1,2,3].map(k=>drawLayer(k,W,H));if(cs.some(c=>!c))return;
  const urls=await Promise.all(cs.map(c=>toUrl(c as HTMLCanvasElement)));if(key!==inkKey||urls.some(u=>!u))return;
  const imgs=urls.map(u=>{const i=new Image();i.src=u;return i});await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));if(key!==inkKey)return;
  const old=inkUrls;inkUrls=urls;inkKeep=imgs;
  if(!inkStyle){inkStyle=document.createElement('style');document.head.appendChild(inkStyle)}
  const L=urls.map(u=>'url('+u+')').concat('linear-gradient(#000,#000)').join(',');
  const rest='mask-size:'+BAND+'vw 100%,'+SA+'vw 104%,'+SB+'vw 108%,'+SC+'vw 112%,200vw 100%;mask-repeat:no-repeat;mask-position:88vw 0,58vw 0,62vw 0,68vw 0,168vw 0;';
  inkStyle.textContent='::view-transition-new(root){-webkit-mask-image:'+L+';mask-image:'+L+';-webkit-'+rest.replace(/;mask-/g,';-webkit-mask-')+rest+'}';
  inkReady=true;setTimeout(()=>old.forEach(u=>URL.revokeObjectURL(u)),2500)})()}
const idle=(f:()=>void)=>{const ric=(window as any).requestIdleCallback;ric?ric(f,{timeout:2500}):setTimeout(f,1200)};
if(typeof window!=='undefined'){idle(prepareInk);addEventListener('resize',()=>{clearTimeout(inkTimer);inkTimer=window.setTimeout(()=>idle(prepareInk),500)})}
