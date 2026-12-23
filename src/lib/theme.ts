import {keep} from './ls';
import {makeInk} from './ink';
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
 // The new theme spills out of the button that was pressed, like ink, and flows over the old one (see ink.ts).
 e.classList.add('vt-ink');const mine=++turn;const t=vt.call(document,()=>set(latest));
 t.ready.then(()=>{const pseudoElement='::view-transition-new(root)';const box=getComputedStyle(e,pseudoElement);
  const W=parseFloat(box.width)||innerWidth,H=parseFloat(box.height)||innerHeight;// on phones the picture also covers the space under the address bar
  const ink=makeInk(W,H,origin.x,origin.y+Math.max(0,H-innerHeight),(mine*2.4)%40);
  const shape=(k:number)=>{const clipPath='path(evenodd,"'+(ink(k)||'M0 0Z')+'")';return[{clipPath},{clipPath}]};
  const a=e.animate(shape(0),{duration:INK_MS,easing:'linear',fill:'forwards',pseudoElement} as KeyframeAnimationOptions);const fx=a.effect as KeyframeEffect;
  const step=()=>{if(a.playState!=='running'||mine!==turn)return;try{fx.setKeyframes(shape(Math.min(1,Number(a.currentTime||0)/INK_MS)))}catch{a.finish();return}requestAnimationFrame(step)};requestAnimationFrame(step)}).catch(()=>{});
 t.finished.finally(()=>{if(mine===turn)e.classList.remove('vt-ink')})}
let turn=0;
/** How long the ink takes to cross the page. */
export const INK_MS=1500;
