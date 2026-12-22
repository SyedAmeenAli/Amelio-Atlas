// Talking to other open tabs of the Atlas, and making sure only one tab edits a project at a time.
// Uses two browser features: BroadcastChannel (messages) and Web Locks (a lock the browser frees by itself when a tab closes).
export type Msg={t:'saved'|'ask'|'refused';k:string;from:string};
export const TAB=Math.random().toString(36).slice(2);
const ch:BroadcastChannel|null=typeof BroadcastChannel==='undefined'?null:new BroadcastChannel('amelio-atlas');
(ch as unknown as {unref?:()=>void}|null)?.unref?.();
const subs=new Set<(m:Msg)=>void>();
if(ch)ch.onmessage=e=>{const m=e.data as Msg;if(m?.t)subs.forEach(f=>f(m))};
export const tell=(t:Msg['t'],k:string)=>{try{ch?.postMessage({t,k,from:TAB})}catch{/* messaging is a courtesy, never a reason to fail a save */}};
export const listen=(f:(m:Msg)=>void)=>{subs.add(f);return()=>{subs.delete(f)}};
/** Runs when ANOTHER tab saved the record `k` (or anything whose key starts with `k`). */
export const onRemote=(k:string,f:()=>void)=>listen(m=>{if(m.t==='saved'&&(m.k==='*'||m.k.startsWith(k)))f()});

// Locks held by this tab. Leaving a project and coming straight back reuses the lock instead of mistaking ourselves for another tab.
const held=new Map<string,{n:number;free:()=>void}>();
/** Resolves true when this tab may edit `k`. With `signal` it waits for its turn; without, it answers at once. */
export function acquire(k:string,signal?:AbortSignal):Promise<boolean>{
 const h=held.get(k);if(h){h.n++;return Promise.resolve(true)}
 if(typeof navigator==='undefined'||!navigator.locks)return Promise.resolve(true);
 return new Promise(res=>{navigator.locks.request('amelio:'+k,signal?{signal}:{ifAvailable:true},l=>{
  if(!l){res(false);return}
  return new Promise<void>(free=>{held.set(k,{n:1,free});res(true)})}).catch(()=>res(false))})}
/** Gives `k` back once `after` (pending saves) is done, unless this tab opened it again meanwhile. */
export async function release(k:string,after:Promise<unknown>){
 const h=held.get(k);if(!h)return;h.n--;await after.catch(()=>{});if(h.n<=0&&held.get(k)===h){held.delete(k);h.free()}}
