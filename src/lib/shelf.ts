// The shelf: one place for finished pieces of work, shared by every studio. Make a logo once, then place it anywhere.
// Storage: 'shelf-index' = small facts and a thumbnail per piece, 'shelf:<id>' = the file itself. The id comes from the content, so the same
// file is never stored twice. Everything stays in this browser and is part of "Back up everything" (see backup.ts).
import {useEffect,useState} from 'react';
import {idbBatch,idbGet,idbUpdate} from './io';
import {crc32} from './pack';
import {onRemote} from './tabs';
import {toast} from './feedback';
import type {Studio} from './projectsHub';
export type WKind='svg'|'png'|'jpg';
/** Where a picture came from. `at` is the source project's "last changed" time when the picture was made, so we can tell when it is out of date. */
export type SrcRef={studio:Studio;id:string;page?:number;title:string;at:number};
/** A finished picture on its way from one studio to another. */
export type Work={blob:Blob;kind:WKind;name:string;w:number;h:number;source?:SrcRef};
export type ShelfItem={id:string;name:string;kind:WKind;w:number;h:number;size:number;thumb:string;source?:SrcRef;created:number};
type Rec=Omit<ShelfItem,'thumb'|'size'>&{blob:Blob};
const IDX='shelf-index';export const shelfKey=(id:string)=>'shelf:'+id;
export const SHELF_MB=25;
export const FULL='This browser is out of space, so nothing was added. Remove a few old projects or shelf items, then try again.';
const MIME:Record<WKind,string>={svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg'};
export const mimeOf=(k:WKind)=>MIME[k];
export const isFull=(e:unknown)=>(e as DOMException)?.name==='QuotaExceededError';
/** The same bytes always give the same id. */
export async function hashOf(b:Blob):Promise<string>{const u=new Uint8Array(await b.arrayBuffer());
 if(globalThis.crypto?.subtle){const d=new Uint8Array(await crypto.subtle.digest('SHA-256',u));return[...d.slice(0,10)].map(n=>n.toString(16).padStart(2,'0')).join('')}
 return crc32(u).toString(16)+'-'+u.length.toString(16)}
/** Stops early, with a clear reason, when a file is too big or the browser has no room for it. */
export async function roomFor(size:number,name:string){
 if(size>SHELF_MB*1048576)throw new Error(`“${name}” is ${(size/1048576).toFixed(1)} MB. The limit is ${SHELF_MB} MB for one piece.`);
 try{const e=await navigator.storage?.estimate?.();if(e?.quota&&e.usage!=null&&e.quota-e.usage<size*1.5+1048576)throw new Error(FULL)}catch(e){if((e as Error).message===FULL)throw e}}
export const blobUrl=(b:Blob)=>new Promise<string>((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result));r.onerror=()=>no(r.error);r.readAsDataURL(b)});
/** A small picture for lists. SVG and PNG keep their transparency. Empty when the browser cannot draw it. */
export async function thumbOf(b:Blob,px=240):Promise<string>{if(typeof document==='undefined'||!URL.createObjectURL)return'';const u=URL.createObjectURL(b);
 try{const i=await new Promise<HTMLImageElement|null>(ok=>{const m=new Image(),t=setTimeout(()=>ok(null),6000);m.onload=()=>{clearTimeout(t);ok(m)};m.onerror=()=>{clearTimeout(t);ok(null)};m.src=u});
  if(!i||!i.width||!i.height)return'';const k=Math.min(1,px/Math.max(i.width,i.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*k));c.height=Math.max(1,Math.round(i.height*k));const g=c.getContext('2d');if(!g)return'';g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c.toDataURL(b.type==='image/jpeg'?'image/jpeg':'image/webp',.8)}
 catch{return''}finally{URL.revokeObjectURL(u)}}
export const listShelf=async():Promise<ShelfItem[]>=>((await idbGet<ShelfItem[]>(IDX))||[]).filter(i=>i&&i.id).sort((a,b)=>b.created-a.created);
export async function getShelf(id:string):Promise<Work&{id:string;created:number}|null>{const r=await idbGet<Rec>(shelfKey(id));return r?.blob?{...r}:null}
/** Adds a finished picture. The same picture twice gives the item that is already there (`isNew` is false). */
export async function addShelf(w:Work):Promise<{item:ShelfItem;isNew:boolean}>{
 const id='k'+await hashOf(w.blob);const old=(await listShelf()).find(i=>i.id===id);if(old&&await idbGet(shelfKey(id)))return{item:old,isNew:false};
 await roomFor(w.blob.size,w.name);const now=Date.now();const name=w.name.trim().slice(0,80)||'Untitled';
 const base={id,name,kind:w.kind,w:Math.round(w.w),h:Math.round(w.h),created:now,...(w.source?{source:w.source}:{})};
 const item:ShelfItem={...base,size:w.blob.size,thumb:await thumbOf(w.blob)};
 try{await idbBatch([[shelfKey(id),{...base,blob:w.blob} satisfies Rec]]);await idbUpdate<ShelfItem[]>(IDX,a=>[item,...(a||[]).filter(i=>i.id!==id)])}catch(e){if(isFull(e))throw new Error(FULL);throw e}
 return{item,isNew:true}}
export async function renameShelf(id:string,name:string){const t=name.trim().slice(0,80);if(!t)return;await idbUpdate<ShelfItem[]>(IDX,a=>(a||[]).map(i=>i.id===id?{...i,name:t}:i));const r=await idbGet<Rec>(shelfKey(id));if(r)await idbBatch([[shelfKey(id),{...r,name:t}]])}
/** Takes a piece off the shelf. Work that already uses it keeps its own copy. Returns a function that puts it back. */
export async function removeShelf(id:string):Promise<()=>Promise<void>>{
 const rec=await idbGet<Rec>(shelfKey(id));const item=(await listShelf()).find(i=>i.id===id);
 await idbUpdate<ShelfItem[]>(IDX,a=>(a||[]).filter(i=>i.id!==id));await idbBatch([],[shelfKey(id)]);
 return async()=>{if(!rec||!item)return;await idbBatch([[shelfKey(id),rec]]);await idbUpdate<ShelfItem[]>(IDX,a=>[item,...(a||[]).filter(i=>i.id!==id)])}}
export async function removeWithUndo(i:ShelfItem){try{const back=await removeShelf(i.id);toast({msg:`“${i.name}” removed from the shelf`,ms:8000,action:{label:'Undo',run:()=>void back().catch(()=>toast({msg:'It could not be put back. Free some space, then send it to the shelf again.',kind:'error'}))}})}catch{toast({msg:'It could not be removed. Nothing was changed.',kind:'error'})}}
/** The shelf as a live list: updates when this tab or another one changes it. null while loading. */
export function useShelf(){const[list,setList]=useState<ShelfItem[]|null>(null);const[err,setErr]=useState(false);
 useEffect(()=>{let on=true;const f=()=>void listShelf().then(l=>{if(on){setList(l);setErr(false)}},()=>on&&setErr(true));f();
  const g=(e:Event)=>{const k=String((e as CustomEvent).detail);if(k===IDX||k==='*')f()};window.addEventListener('atlas:saved',g);const off=onRemote(IDX,f);return()=>{on=false;window.removeEventListener('atlas:saved',g);off()}},[]);
 return{list,err}}
