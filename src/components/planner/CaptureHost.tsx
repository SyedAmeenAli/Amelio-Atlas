import {useEffect,useState} from 'react';import {Part} from '../Recovery';import {part} from '../../lib/load';
const Capture=part(()=>import('./Capture'));
/** Opens quick capture from anywhere, with words already filled in if there are any. */
export const openCapture=(text='')=>window.dispatchEvent(new CustomEvent('atlas-capture',{detail:text}));
// Listens for Alt + N on every page. The sheet itself is only loaded when it is first used.
export default function CaptureHost(){const[c,set]=useState<{n:number;t:string}|null>(null);
 useEffect(()=>{const o=(e:Event)=>set(x=>({n:(x?.n||0)+1,t:String((e as CustomEvent).detail||'')}));
  const k=(e:KeyboardEvent)=>{if(e.code!=='KeyN'||!e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;const t=e.target as HTMLElement;
   // on a Mac, Option + N types the ñ accent, so it is left alone while writing
   if(/Mac/.test(navigator.platform)&&(/^(INPUT|TEXTAREA)$/.test(t.tagName)||t.isContentEditable))return;e.preventDefault();set(x=>x?null:{n:1,t:''})};
  window.addEventListener('atlas-capture',o);window.addEventListener('keydown',k);return()=>{window.removeEventListener('atlas-capture',o);window.removeEventListener('keydown',k)}},[]);
 return c&&<Part key={'p'+c.n} onClose={()=>set(null)}><Capture key={c.n} first={c.t} onClose={()=>set(null)}/></Part>}
