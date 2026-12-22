import {useLayoutEffect,useRef} from 'react';
import {toast} from './feedback';
// ONE autosave for every studio. It waits a moment after the last change, then saves. It never drops a change that is still waiting:
// leaving the page, hiding the tab or closing it saves first. A save returns false (or throws) when it failed.
type Save=()=>Promise<unknown>|unknown;
export type Autosave={later:(ms?:number)=>void;flush:()=>void;cancel:()=>void;pending:()=>boolean};
const due=new Set<()=>void>();const busy=new Set<Promise<unknown>>();const failed=new Set<Save>();
export const flushAll=()=>[...due].forEach(f=>f());
/** Saves whatever is waiting and resolves when every save has finished, worked or not. */
export async function settled(){flushAll();while(busy.size)await Promise.allSettled([...busy])}
/** True when a save failed and has not worked since. */
export const hasFailed=()=>failed.size>0;
export function makeAutosave(save:Save,ms=800,onFail?:(retry:()=>void)=>void):Autosave{
 let t:number|undefined;let last:Promise<unknown>|null=null;
 const go=()=>{const once=async()=>{let ok=true;try{ok=(await save())!==false}catch{ok=false}if(ok)failed.delete(save);else{failed.add(save);onFail?.(go)}};
  // saves of one thing run one after another, so an older version can never land on top of a newer one
  const p:Promise<unknown>=last?last.then(once):once();last=p;busy.add(p);void p.then(()=>{busy.delete(p);if(last===p)last=null})};
 const flush=()=>{if(t===undefined)return;cancel();go()};
 const cancel=()=>{clearTimeout(t);t=undefined;due.delete(flush)};
 return{later:(d=ms)=>{clearTimeout(t);t=window.setTimeout(flush,d);due.add(flush)},flush,cancel,pending:()=>t!==undefined}}
/** Autosave for a component. `save` may read the latest props and state: the newest version is always the one that runs. */
export function useAutosave(save:Save,ms=800):Autosave{
 const fn=useRef(save);fn.current=save;const gone=useRef(false);const a=useRef<Autosave>(null);
 if(!a.current)a.current=makeAutosave(()=>fn.current(),ms,retry=>{if(gone.current)toast({msg:'Your last change could not be saved. It is still here until you close this tab.',kind:'error',ms:60000,action:{label:'Try again',run:retry}})});
 // a layout effect, so the canvas still exists when the last save makes its thumbnail
 useLayoutEffect(()=>{gone.current=false;return()=>{gone.current=true;a.current!.flush()}},[]);
 return a.current}
if(typeof window!=='undefined'){
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushAll()});
 window.addEventListener('pagehide',flushAll);
 // Browsers only allow their own message here, so it is used only while something really is unsaved.
 window.addEventListener('beforeunload',e=>{const open=due.size>0||busy.size>0||failed.size>0;flushAll();if(open){e.preventDefault();e.returnValue=''}})}
