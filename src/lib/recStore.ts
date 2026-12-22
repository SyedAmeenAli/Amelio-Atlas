import {useEffect,useState} from 'react';
import {idbAll,idbBatch,idbDel,idbGet} from './io';
import {makeAutosave} from './autosave';
import {onRemote} from './tabs';
import {keep,read,sig} from './ls';
// A list of projects held in memory (so pages can read it at once) and kept in IndexedDB, one record per project.
// One record each matters: saving project A can no longer overwrite project B, even from another tab.
//
// Moving from the old format (every project in ONE localStorage entry):
//  1. the old projects are COPIED into IndexedDB, 2. the copy is read back and compared, 3. only then is the new place used.
//  The old entry is never changed or removed here. If any step fails, the app keeps using the old place, as before.
export type SaveState='saved'|'saving'|'error';
type Rec={id:string;title:string;created?:number;updated?:number};
type Moved={at:number;n:number;sig:string};
export const movedKey=(old:string)=>'moved:'+old;
export const FLAG='atlas.moved.';
export function recStore<T extends Rec>(o:{pre:string;old:string;list:string;norm:(x:any)=>T}){
 let items:T[]=[];let state:SaveState='saved';let place:'idb'|'old'='idb';
 const subs=new Set<()=>void>();const saved=new Map<string,string>();// project id -> its JSON as last known to be stored
 let chain:Promise<unknown>=Promise.resolve();const inTurn=<R,>(f:()=>Promise<R>):Promise<R>=>{const p=chain.then(f,f);chain=p.catch(()=>{});return p};
 const emit=(s=state)=>{state=s;subs.forEach(f=>f())};
 async function write(){
  if(place==='old')return keep(o.old,{v:1,[o.list]:items});
  const put:[string,unknown][]=[],txt:[string,string][]=[];const live=new Set<string>();
  for(const p of items){live.add(p.id);const s=JSON.stringify(p);if(saved.get(p.id)!==s){put.push([o.pre+p.id,JSON.parse(s)]);txt.push([p.id,s])}}
  const gone=[...saved.keys()].filter(id=>!live.has(id));
  await idbBatch(put,gone.map(id=>o.pre+id));txt.forEach(([id,s])=>saved.set(id,s));gone.forEach(id=>saved.delete(id));return true}
 const auto=makeAutosave(async()=>{let ok=false;try{ok=await inTurn(write)}catch{/* reported through state */}if(!auto.pending())emit(ok?'saved':'error');return ok},350);
 const commit=()=>{items=[...items];emit('saving');auto.later()};
 /** Takes in what other tabs saved. A project changed here and not stored yet always wins over the stored one. */
 const pull=()=>inTurn(async()=>{
  if(place==='old')return;const rows=await idbAll<any>(o.pre);const at=new Map(items.map((p,i)=>[p.id,i]));const seen=new Set<string>();let next=[...items],ch=false;const fresh:T[]=[];
  for(const[,r]of rows){const n=o.norm(r);const s=JSON.stringify(n);const was=saved.get(n.id);seen.add(n.id);const i=at.get(n.id);
   if(i===undefined){if(was!==undefined)continue;/* deleted here a moment ago */fresh.push(n);saved.set(n.id,s);ch=true}
   else if(s!==was&&JSON.stringify(items[i])===was){next[i]=n;saved.set(n.id,s);ch=true}}
  next=next.filter(p=>{if(seen.has(p.id)||!saved.has(p.id)||JSON.stringify(p)!==saved.get(p.id))return true;saved.delete(p.id);ch=true;return false});
  if(ch){items=[...fresh,...next];emit()}});
 const parse=(raw:string|null):T[]|null=>{if(!raw)return null;try{const j=JSON.parse(raw);return Array.isArray(j?.[o.list])?j[o.list].filter((x:any)=>x&&typeof x.id==='string').map(o.norm):null}catch{return null}};
 /** Call once, before the app draws. Rejects only when projects were already moved and cannot be read now. */
 async function hydrate(){
  const raw=read(o.old);let m:Moved|undefined;
  try{m=await idbGet<Moved>(movedKey(o.old))}catch(e){if(read(FLAG+o.old))throw e;place='old';items=parse(raw)||[];return}
  if(raw&&(!m||m.sig!==sig(raw))){const old=parse(raw);
   // Unreadable old data is left exactly where it is. It is not marked as moved, so nothing claims it was.
   if(old)try{
    const have=new Map((await idbAll<any>(o.pre)).map(([,r])=>[r.id as string,r]));const add:T[]=[];
    for(const p of old){const h=have.get(p.id);if(!h)add.push(p);
     // an older version of the app was used again afterwards: keep both rather than guess
     else if(m&&(p.updated||0)>(h.updated||0))add.push({...p,id:p.id+'o'+Date.now().toString(36),title:p.title+' (from older version)'})}
    await idbBatch([...add.map(p=>[o.pre+p.id,JSON.parse(JSON.stringify(p))] as [string,unknown]),[movedKey(o.old),{at:Date.now(),n:old.length,sig:sig(raw)} satisfies Moved]]);
    for(const p of add)if(JSON.stringify(await idbGet(o.pre+p.id))!==JSON.stringify(p))throw new Error('The copy does not match.');
    keep(FLAG+o.old,'1')
   }catch(e){if(m)throw e;await idbDel(movedKey(o.old)).catch(()=>{});place='old';items=old;return}}
  const rows=(await idbAll<any>(o.pre)).map(([,r])=>o.norm(r)).sort((a,b)=>(b.created||0)-(a.created||0));
  items=[...items.filter(p=>!rows.some(r=>r.id===p.id)),...rows];rows.forEach(r=>saved.set(r.id,JSON.stringify(r)))}
 let soon=0;onRemote(o.pre,()=>{clearTimeout(soon);soon=window.setTimeout(()=>{void pull().catch(()=>{})},120)});
 return{all:()=>items,set:(l:T[])=>{items=l;commit()},commit,retry:()=>{emit('saving');auto.later(0)},pull,hydrate,
  use(){const[,n]=useState(0);useEffect(()=>{const f=()=>n(x=>x+1);subs.add(f);return()=>{subs.delete(f)}},[]);return{items,state}}}}
