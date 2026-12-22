import {useEffect,useState} from 'react';
import {idbGet,idbSet} from './io';
import {onRemote} from './tabs';
import {addTrash,takeTrash} from './trash';
import {ACCENTS} from './uiKit';
import {Deck,Src,Entry,autoEntry,byKey,sources} from './clientDeck';
import {listProjects,loadPay} from './uiProjects';
// Client Mode keeps several decks. Storage: IndexedDB 'client-decks' = {v:1,decks:DeckRec[]}. The older single deck ('client-deck') is read once and kept as "Earlier deck"; it is never deleted.
// A deck only stores references to sources (a built-in screen or a UI / UX project frame) plus its own notes. Removing a slide from a deck never touches the source design.
export type DeckRec={id:string;name:string;created:number;updated:number;deck:Deck};
const K='client-decks',OLD='client-deck';
const today=()=>new Date().toISOString().slice(0,10);
export const newDeck=():Deck=>({client:'Client name',project:'Website and app design review',by:'',date:today(),acc:ACCENTS[0],appendix:true,entries:['screen:landing','screen:dash'].map(k=>autoEntry(byKey(k)!))});
const uid=()=>'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let cache:DeckRec[]|null=null;
/** Forgets the copy in memory, so the next read comes from storage. */
export const refreshDecks=()=>{cache=null};
onRemote('client-decks',refreshDecks);
export async function loadDecks():Promise<DeckRec[]>{
 if(cache)return cache;const r=await idbGet<{v:number;decks:DeckRec[]}>(K);
 if(r&&Array.isArray(r.decks))return cache=r.decks.filter(d=>d&&d.deck&&Array.isArray(d.deck.entries));
 const old=await idbGet<Deck>(OLD);const now=Date.now();const out:DeckRec[]=[];
 if(old&&Array.isArray(old.entries))out.push({id:uid(),name:old.project?'Earlier deck: '+old.project:'Earlier deck',created:now,updated:now,deck:old});
 cache=out;if(out.length)await idbSet(K,{v:1,decks:out});return cache}
export async function saveDecks(d:DeckRec[]){cache=d;await idbSet(K,{v:1,decks:d})}
export const makeRec=(name:string,deck?:Deck):DeckRec=>{const n=Date.now();return{id:uid(),name,created:n,updated:n,deck:deck||newDeck()}};
export const cloneRec=(r:DeckRec):DeckRec=>({...makeRec(r.name+' copy',JSON.parse(JSON.stringify(r.deck)))});
export async function trashDeck(r:DeckRec){const all=await loadDecks();const t=await addTrash({scope:'deck',kind:'Deck',title:r.name,sub:`${r.deck.entries.length} slide${r.deck.entries.length===1?'':'s'} · ${r.deck.client||'no client'}`,payload:r});try{await saveDecks(all.filter(d=>d.id!==r.id))}catch(e){await takeTrash(t.id);throw e}return t}
export async function restoreDeck(trashId:string){const t=await takeTrash(trashId);if(!t)return null;const r=t.payload as DeckRec;const all=await loadDecks();if(!all.some(d=>d.id===r.id))await saveDecks([r,...all]);return r}
// ---- sources: built-in screens plus real screens from the user's UI / UX projects ----
export type PSrc=Src&{projectId:string;projectTitle:string};
export async function projectSources():Promise<PSrc[]>{
 const out:PSrc[]=[];const list=await listProjects();
 for(const m of list){try{const p=await loadPay(m.id);if(!p||!Array.isArray(p.frames))continue;
  for(const f of p.frames)out.push({key:`proj:${m.id}:${f.id}`,group:'Your UI / UX projects',title:`${m.title} · ${f.name}`,vp:f.vp,theme:p.theme,intro:`A screen from your own project “${m.title}”. Describe what it is for before you send this.`,blocks:f.blocks,comps:Array.isArray(p.comps)?p.comps:[],al:f.al,cw:f.cw,ch:f.ch,projectId:m.id,projectTitle:m.title})}catch{}}
 return out}
export const baseKey=(k:string)=>k.split('~')[0];
export function useAllSources(){const[extra,set]=useState<PSrc[]>([]);const[err,setErr]=useState(false);const[loaded,setLoaded]=useState(false);useEffect(()=>{projectSources().then(set).catch(()=>setErr(true)).finally(()=>setLoaded(true))},[]);
 const all=[...sources(),...extra];return{all,extra,err,loaded,find:(k:string)=>all.find(s=>s.key===baseKey(k))}}
export const dupEntry=(e:Entry,existing:Entry[]):Entry=>{const b=baseKey(e.key);let n=2;while(existing.some(x=>x.key===b+'~'+n))n++;return{...e,key:b+'~'+n,title:e.title+' (copy)'}};
