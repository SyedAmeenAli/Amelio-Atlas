// Every page arrives in pieces: code and design files. When a piece does not arrive, this asks again, waits for the connection, or moves to the new version if the Atlas was updated while the tab was open.
// A page is only shown once all of its design files are in.
import {createElement,lazy} from 'react';import type {ComponentProps,ComponentType,ReactElement} from 'react';
import {hasFailed,settled} from './autosave';import {toast} from './feedback';
const lost=new Set<string>();
/** True for "a file did not arrive", false for a real mistake in the code. */
export const isLoad=(e:unknown)=>/dynamically imported|module script|Importing a module|Loading chunk|preload CSS/i.test(String((e as Error|null)?.message||''));
/** Asks again for design files that did not arrive. The browser never does this by itself. Each keeps its place, so the order of the styles stays the same. */
export async function mend(){await Promise.all([...lost].map(async href=>{const old=[...document.querySelectorAll<HTMLLinkElement>('link[rel=stylesheet]')].filter(x=>x.href===href);const at=old[0];const l=(at?at.cloneNode():Object.assign(document.createElement('link'),{rel:'stylesheet',href})) as HTMLLinkElement;
 try{await new Promise<void>((ok,no)=>{l.onload=()=>ok();l.onerror=()=>no(new Error('Unable to preload CSS for '+href));if(at)at.after(l);else document.head.append(l)});old.forEach(x=>x.remove());lost.delete(href)}catch(e){l.remove();throw e}}))}
// ---- Is this tab running an old version?
const mine=()=>document.querySelector<HTMLScriptElement>('script[type=module][src*="assets/index-"]')?.src.split('/').pop();
/** 'same', 'new' (the Atlas was updated) or 'off' (it cannot be reached). */
export async function version():Promise<'same'|'new'|'off'>{if(navigator.onLine===false)return'off';try{const r=await fetch(location.pathname,{cache:'no-store',signal:AbortSignal.timeout(6000)});if(!r.ok)return'off';const t=await r.text();if(!t.includes('id="root"'))return'off';const m=mine();return m&&!t.includes(m)?'new':'same'}catch{return'off'}}
/** Reloads by itself, but only when everything is saved, and never twice in a row. */
async function fresh(){await settled();if(hasFailed())return false;try{const k='atlas.reloaded',was=Number(sessionStorage.getItem(k)||0);if(Date.now()-was<30000)return false;sessionStorage.setItem(k,String(Date.now()))}catch{return false}location.reload();return true}
// ---- "Reconnecting": shown while a page waits for the connection
let waiting=false;const subs=new Set<()=>void>();const say=(v:boolean)=>{if(v!==waiting){waiting=v;subs.forEach(f=>f())}};
export const isWaiting=()=>waiting;export const onWaiting=(f:()=>void)=>{subs.add(f);return()=>{subs.delete(f)}};
let wake=()=>{};export const tryNow=()=>wake();
const pause=(ms:number)=>new Promise<void>(ok=>{const t=setTimeout(done,ms);function done(){clearTimeout(t);removeEventListener('online',done);wake=()=>{};ok()}addEventListener('online',done);wake=done});
const WAIT=[300,1000,2000,3000,5000];let active=0;
/** Loads a piece. For a whole page (`page`) it keeps trying as long as you stay on that page; for a part of one it gives up after a few tries and never reloads. */
export async function load<T>(get:()=>Promise<T>,page:boolean):Promise<T>{const here=()=>location.hash.split('?')[0];const from=here();let bad=0;active++;
 try{for(let i=0;;i++){try{const m=await get();await mend();return m}catch(e){if(!isLoad(e))throw e;const v=await version();
   if(v==='new'){if(page&&await fresh())return await new Promise<T>(()=>{});throw e}
   if(v==='same'&&++bad>=4){if(page&&await fresh())return await new Promise<T>(()=>{});throw e}
   if(page?here()!==from:i>=3)throw e;
   if(page&&(i>0||v==='off'))say(true);await pause(WAIT[Math.min(i,WAIT.length-1)])}}}
 finally{active--;if(page)say(false)}}
// ---- Lazy pieces that can be asked for again. React alone remembers a failure for as long as the tab is open.
// So a failure is forgotten a moment after it was shown, and the next visit asks again.
function make<T extends ComponentType<any>>(get:()=>Promise<{default:T}>,whole:boolean){
 const next=()=>lazy(()=>load(get,whole).catch(e=>{setTimeout(()=>{L=next()},300);throw e}));let L=next();
 return function Piece(p:ComponentProps<T>):ReactElement{return createElement(L as unknown as ComponentType<ComponentProps<T>>,p)}}
export const page=<T extends ComponentType<any>>(get:()=>Promise<{default:T}>)=>make(get,true);
export const part=<T extends ComponentType<any>>(get:()=>Promise<{default:T}>)=>make(get,false);
/** After an update an open tab cannot fetch its old files. Offers the new version; nothing reloads until the person says so. */
let told=0,asking:Promise<boolean>|null=null;
export const offerNew=()=>asking??=(async()=>{if(await version()!=='new')return false;if(Date.now()-told>20000){told=Date.now();toast({msg:'The Atlas was updated. Reload to carry on with the new version.',ms:60000,action:{label:'Reload',run:()=>{void settled().then(()=>location.reload())}}})}return true})().finally(()=>{asking=null});
if(typeof window!=='undefined'){
 window.addEventListener('error',e=>{const t=e.target;if(t instanceof HTMLLinkElement&&t.rel==='stylesheet'&&t.href.startsWith(location.origin))lost.add(t.href)},true);
 window.addEventListener('vite:preloadError',()=>{if(!active)void offerNew()})}
