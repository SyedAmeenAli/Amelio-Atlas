import {tell} from './tabs';
export function download(name:string,data:Blob|string,type='text/plain'){window.dispatchEvent(new CustomEvent('atlas:saved',{detail:'*'}));const b=data instanceof Blob?data:new Blob([data],{type});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
export async function svgToPng(svg:string,w:number,h:number,bg?:string):Promise<Blob>{const img=new Image();const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await new Promise((res,rej)=>{img.onload=()=>res(0);img.onerror=rej;img.src=url});const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d')!;if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}x.drawImage(img,0,0,w,h);return new Promise(r=>c.toBlob(b=>r(b!),'image/png'))}
export const b64=async(url:string)=>{const buf=await (await fetch(url)).arrayBuffer();let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode(...u.subarray(i,i+0x8000));return btoa(s)};
// tiny IndexedDB key-value. Every write either fully happens or rejects (including when the disk is full), so callers can trust the result.
const open=()=>new Promise<IDBDatabase>((res,rej)=>{const r=indexedDB.open('atlas',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function tx<T>(mode:IDBTransactionMode,f:(s:IDBObjectStore,out:(v:T)=>void)=>void):Promise<T>{const d=await open();return new Promise<T>((res,rej)=>{let v:T;const fail=()=>{d.close();rej(t.error||new Error('Storage stopped before it finished.'))};
 const t=d.transaction('kv',mode);t.oncomplete=()=>{d.close();res(v)};t.onerror=fail;t.onabort=fail;try{f(t.objectStore('kv'),x=>{v=x})}catch(e){try{t.abort()}catch{/* already over */}rej(e)}})}
const said=(k:string)=>{window.dispatchEvent(new CustomEvent('atlas:saved',{detail:k}));tell('saved',k)};
export const idbSet=async(k:string,v:unknown)=>{await tx<void>('readwrite',s=>{s.put(v,k)});said(k)};
export const idbGet=<T,>(k:string)=>tx<T|undefined>('readonly',(s,out)=>{const r=s.get(k);r.onsuccess=()=>out(r.result)});
export const idbDel=async(k:string)=>{await tx<void>('readwrite',s=>{s.delete(k)});tell('saved',k)};
/** Reads, changes and writes one record in a single step, so two saves at the same moment (or two tabs) cannot undo each other. */
export const idbUpdate=async<T,>(k:string,f:(cur:T|undefined)=>T)=>{await tx<void>('readwrite',s=>{const r=s.get(k);r.onsuccess=()=>{s.put(f(r.result),k)}});said(k)};
/** Several writes and deletes that all happen together, or not at all. */
export const idbBatch=async(put:[string,unknown][],del:string[]=[])=>{if(!put.length&&!del.length)return;await tx<void>('readwrite',s=>{put.forEach(([k,v])=>s.put(v,k));del.forEach(k=>s.delete(k))});const ks=[...put.map(p=>p[0]),...del];if(ks.length>12)said('*');else ks.forEach(said)};
/** Every record whose key starts with `pre` ('' = everything). */
export const idbAll=<T,>(pre='')=>tx<[string,T][]>('readonly',(s,out)=>{const a:[string,T][]=[];out(a);const r=s.openCursor(pre?IDBKeyRange.bound(pre,pre+'\uffff'):undefined);r.onsuccess=()=>{const c=r.result;if(!c)return;a.push([String(c.key),c.value]);c.continue()}});
