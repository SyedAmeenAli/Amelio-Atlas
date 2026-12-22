import {idbGet,idbSet} from './io';
import {onRemote} from './tabs';
// Recently deleted: one store for everything the user moves to Trash (projects, decks, saved items).
// Payloads are full snapshots so "Restore" and "Undo" bring back the exact item. Kept for RETAIN_DAYS, then removed.
export type TrashScope='project'|'saved'|'deck';
export type TrashItem={id:string;scope:TrashScope;kind:string;title:string;sub?:string;deletedAt:number;payload:any};
export const RETAIN_DAYS=30;
const K='atlas-trash';
let cache:TrashItem[]|null=null;
const emit=()=>window.dispatchEvent(new Event('atlas-trash'));
/** Forgets the copy in memory, so the next read comes from storage. */
export const refreshTrash=()=>{cache=null;emit()};
onRemote(K,refreshTrash);
async function load():Promise<TrashItem[]>{
 if(cache)return cache;
 const a=(await idbGet<TrashItem[]>(K).catch(()=>undefined))||[];const lim=Date.now()-RETAIN_DAYS*864e5;
 cache=a.filter(x=>x&&x.deletedAt>lim);if(cache.length!==a.length)await idbSet(K,cache).catch(()=>{});return cache}
const save=async()=>{await idbSet(K,cache!);emit()};
export const listTrash=async(scope?:TrashScope)=>(await load()).filter(x=>!scope||x.scope===scope).sort((a,b)=>b.deletedAt-a.deletedAt);
export async function addTrash(i:Omit<TrashItem,'id'|'deletedAt'>):Promise<TrashItem>{await load();const t:TrashItem={...i,id:'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),deletedAt:Date.now()};cache=[t,...cache!];await save();return t}
/** Removes an entry from Trash and returns it (used by Restore and Undo). */
export async function takeTrash(id:string):Promise<TrashItem|undefined>{await load();const t=cache!.find(x=>x.id===id);if(!t)return;cache=cache!.filter(x=>x.id!==id);await save();return t}
export async function putBack(t:TrashItem){await load();if(!cache!.some(x=>x.id===t.id)){cache=[t,...cache!];await save()}}
export async function emptyTrash(scope?:TrashScope){await load();cache=cache!.filter(x=>scope&&x.scope!==scope);await save()}
export const daysLeft=(t:TrashItem)=>Math.max(0,Math.ceil((t.deletedAt+RETAIN_DAYS*864e5-Date.now())/864e5));
import {useEffect,useState} from 'react';
export function useTrash(scope?:TrashScope){const[a,set]=useState<TrashItem[]>([]);useEffect(()=>{let on=true;const f=()=>listTrash(scope).then(x=>on&&set(x));f();window.addEventListener('atlas-trash',f);return()=>{on=false;window.removeEventListener('atlas-trash',f)}},[scope]);return a}
