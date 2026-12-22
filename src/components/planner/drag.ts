import type React from 'react';
// One small pointer drag for the whole Planner (note lines, cards, calendar bars). A press only becomes a drag after a few pixels, so clicks stay clicks.
export type DragOpts={/** element to show under the pointer, or words */ghost?:HTMLElement|string;over:(x:number,y:number,at:Element|null)=>void;drop:(x:number,y:number,at:Element|null)=>void;end?:()=>void};
/** Call from onPointerDown. On a touch screen a drag may only start on an element marked data-grip, so the page can still be scrolled. */
export function startDrag(e:React.PointerEvent,o:DragOpts){
 if(e.button!==0||e.pointerType==='touch'&&!(e.target as Element).closest('[data-grip]'))return;
 const sx=e.clientX,sy=e.clientY,id=e.pointerId;let on=false,g:HTMLElement|null=null,x=sx,y=sy,raf=0,dx=0,dy=0;
 const at=()=>document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,x)),Math.min(innerHeight-1,Math.max(0,y)));
 const sides=(el:Element|null)=>{for(let n=el;n;n=n.parentElement)if(n.scrollWidth>n.clientWidth+4&&/auto|scroll/.test(getComputedStyle(n).overflowX))return n;return null};
 // scrolls the page, or a wide board, while the pointer rests near an edge
 const loop=()=>{raf=requestAnimationFrame(loop);const v=y<70?-10:y>innerHeight-60?10:0;if(v)window.scrollBy(0,v);const s=sides(at());if(s){const r=s.getBoundingClientRect();const h=x<r.left+40?-10:x>r.right-40?10:0;if(h)s.scrollLeft+=h;if(!v&&!h)return}else if(!v)return;o.over(x,y,at())};
 const begin=()=>{on=true;document.body.classList.add('pl-dragging');if(o.ghost){if(typeof o.ghost==='string'){g=document.createElement('div');g.textContent=o.ghost;g.className='pl-ghost txt';dx=-12;dy=-12}else{const r=o.ghost.getBoundingClientRect();g=o.ghost.cloneNode(true) as HTMLElement;g.removeAttribute('id');g.classList.add('pl-ghost');g.style.width=r.width+'px';dx=sx-r.left;dy=sy-r.top}g.setAttribute('aria-hidden','true');g.inert=true;document.body.appendChild(g)}raf=requestAnimationFrame(loop)};
 const move=(ev:PointerEvent)=>{if(ev.pointerId!==id)return;x=ev.clientX;y=ev.clientY;if(!on){if(Math.hypot(x-sx,y-sy)<5)return;begin()}ev.preventDefault();if(g)g.style.transform=`translate(${x-dx}px,${y-dy}px)`;o.over(x,y,at())};
 const stop=(ok:boolean)=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',cancel);window.removeEventListener('keydown',key,true);cancelAnimationFrame(raf);g?.remove();document.body.classList.remove('pl-dragging');
  if(on){const no=(ev:Event)=>{ev.preventDefault();ev.stopPropagation()};window.addEventListener('click',no,{capture:true,once:true});setTimeout(()=>window.removeEventListener('click',no,true),50);if(ok)o.drop(x,y,at())}o.end?.()};
 const up=(ev:PointerEvent)=>{if(ev.pointerId===id)stop(true)},cancel=(ev:PointerEvent)=>{if(ev.pointerId===id)stop(false)},key=(ev:KeyboardEvent)=>{if(ev.key==='Escape'&&on){ev.preventDefault();ev.stopPropagation();stop(false)}};
 window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);window.addEventListener('keydown',key,true)}
