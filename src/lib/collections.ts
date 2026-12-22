import {useEffect,useState} from 'react';
import {idbBatch,idbGet,idbSet} from './io';
import {makeAutosave} from './autosave';
import {onRemote} from './tabs';
import {FLAG,movedKey} from './recStore';
import {keep,read,sig} from './ls';
import {toast} from './feedback';
// Collections: { [name]: saved reference[] }. ONE store used by the Gallery, Asset Finder, Boards, Saved, Collections, Moodboard and search.
// Kept in IndexedDB ('collections'). The older localStorage entry ('atlas.boards') is copied over once and left in place.
export type Ref={id:string;kind:string;title:string;creator:string;license:string;licenseUrl?:string;source:string;thumb:string;full?:string;at?:number;[k:string]:unknown};
export type Cols=Record<string,Ref[]>;
export const COLS='collections',OLD_COLS='atlas.boards';
let mem:Cols={};let place:'idb'|'old'='idb';
const ok=(x:any):x is Cols=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.values(x).every(Array.isArray);
const parse=(raw:string|null):Cols|null=>{try{const j=JSON.parse(raw||'');return ok(j)?j:null}catch{return null}};
const emit=()=>window.dispatchEvent(new Event('atlas-store'));
const auto=makeAutosave(async()=>place==='old'?keep(OLD_COLS,mem):(await idbSet(COLS,{v:1,boards:mem}),true),0,retry=>toast({msg:'Your collections could not be saved. The change is still here until you close this tab.',kind:'error',ms:60000,action:{label:'Try again',run:retry}}));
/** A copy that is safe to change. */
export const getCols=():Cols=>({...mem});
export function setCols(next:Cols|((c:Cols)=>Cols)){const n=typeof next==='function'?next(mem):next;if(n===mem)return;mem=n;auto.later(0);emit()}
export function useCols():[Cols,typeof setCols]{const[b,s]=useState(mem);useEffect(()=>{const f=()=>s(mem);f();window.addEventListener('atlas-store',f);return()=>window.removeEventListener('atlas-store',f)},[]);return[b,setCols]}
/** Adds references that are not there yet. Never removes or replaces any. */
export const joinCols=(a:Cols,b:Cols):Cols=>{const o={...a};for(const[k,l]of Object.entries(b)){const have=new Set((o[k]||[]).map(r=>r.id));o[k]=[...(o[k]||[]),...l.filter(r=>r&&!have.has(r.id))]}return o};
export async function pullCols(){if(place==='old'||auto.pending())return;const r=await idbGet<{boards:Cols}>(COLS);if(r&&ok(r.boards)&&!auto.pending()){mem=r.boards;emit()}}
export async function hydrateCols(){
 const raw=read(OLD_COLS);let m:{sig:string}|undefined;let cur:Cols={};
 try{m=await idbGet(movedKey(OLD_COLS));const r=await idbGet<{boards:Cols}>(COLS);if(r&&ok(r.boards))cur=r.boards}catch(e){if(read(FLAG+OLD_COLS))throw e;place='old';mem=parse(raw)||{};return}
 if(raw&&(!m||m.sig!==sig(raw))){const old=parse(raw);
  if(old)try{const next=joinCols(cur,old);await idbBatch([[COLS,{v:1,boards:next}],[movedKey(OLD_COLS),{at:Date.now(),n:Object.values(old).reduce((n,l)=>n+l.length,0),sig:sig(raw)}]]);
   const back=await idbGet<{boards:Cols}>(COLS);if(JSON.stringify(back?.boards)!==JSON.stringify(next))throw new Error('The copy does not match.');
   cur=next;keep(FLAG+OLD_COLS,'1')
  }catch(e){if(m)throw e;place='old';mem=old;return}}
 mem=cur}
onRemote(COLS,()=>{void pullCols().catch(()=>{})});
