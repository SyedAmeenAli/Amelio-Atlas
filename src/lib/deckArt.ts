// Pictures of your work inside a Client Mode deck. A slide keeps its own copy ('deck-art:<hash>'), so it never changes by itself and survives when the
// original is deleted. Removing a slide never touches the original.
import {idbAll,idbBatch,idbGet,idbSet} from './io';
import {settled} from './autosave';
import {listTrash} from './trash';
import {FULL,SrcRef,WKind,Work,blobUrl,hashOf,isFull} from './shelf';
import type {Deck,Entry} from './clientDeck';
import {DeckRec,loadDecks,makeRec,refreshDecks,saveDecks} from './clientDecks';
/** One picture on a slide. */
export type Pic={art:string;kind:WKind;w:number;h:number;name:string;source?:SrcRef};
type Art={blob:Blob;at:number};
export const artKey=(h:string)=>'deck-art:'+h;
export async function addArt(w:Work):Promise<Pic>{const{forDesign}=await import('./sendWork');const p=await forDesign(w);const art=await hashOf(p.blob);
 try{await idbSet(artKey(art),{blob:p.blob,at:Date.now()} satisfies Art)}catch(e){throw isFull(e)?new Error(FULL):e}
 return{art,kind:p.kind,w:p.w,h:p.h,name:w.name,...(w.source?{source:w.source}:{})}}
export const loadArt=async(h:string)=>{const a=await idbGet<Art>(artKey(h));return a?.blob?blobUrl(a.blob):null};
export const artsOf=(e:Pick<Entry,'pic'|'ab'>):string[]=>[e.pic?.art,e.ab?.a.art,e.ab?.b.art].filter((x):x is string=>!!x);
export const isWork=(e:Pick<Entry,'pic'|'ab'>)=>!!(e.pic||e.ab);
const WHAT:Partial<Record<string,string>>={Logo:'The logo on its own, so you can judge the shape before anything else.',Poster:'The poster as it will be printed or posted.','UI / UX':'A screen from the product.',Image:'The finished image.',Shape:'A shape for the visual language of the brand.',Trace:'The drawing, redrawn as clean lines.',Moodboard:'The mood we are aiming for: colours, type and pictures together.',Whiteboard:'How the pieces fit together.',Drawing:'The construction drawing, with its measurements.'};
const freeKey=(b:string,have:Entry[])=>{if(!have.some(e=>e.key===b))return b;let n=2;while(have.some(e=>e.key===b+'~'+n))n++;return b+'~'+n};
const base={why:[],alts:[],compare:false,tech:false,full:false} as Pick<Entry,'why'|'alts'|'compare'|'tech'|'full'>;
export const picEntry=(pic:Pic,have:Entry[]):Entry=>({...base,key:freeKey('work:'+pic.art,have),title:pic.name,purpose:WHAT[pic.source?.studio||'']||'Part of the work so far.',ask:'Does this feel right to you? What would you change?',pic});
export const abEntry=(a:Pic,b:Pic,have:Entry[]):Entry=>({...base,key:freeKey(`ab:${a.art}-${b.art}`,have),title:a.name===b.name?a.name+': two options':`${a.name} or ${b.name}`,purpose:'Two directions side by side.',ask:'Which one is closer to what you want, and why?',ab:{a,b,la:'Option A',lb:'Option B'}});
/** Adds a picture slide to a deck, or to a new deck when `id` is null. */
export async function addToDeck(w:Work,id:string|null):Promise<{id:string;name:string;isNew:boolean}>{const pic=await addArt(w);await settled();refreshDecks();const all=await loadDecks();const r=id?all.find(d=>d.id===id):null;if(id&&!r)throw new Error('That deck is not here any more.');
 try{if(r){const deck:Deck={...r.deck,entries:[...r.deck.entries,picEntry(pic,r.deck.entries)]};await saveDecks(all.map(d=>d.id===r.id?{...r,deck,updated:Date.now()}:d));return{id:r.id,name:r.name,isNew:false}}
  const n=makeRec(w.name.slice(0,60));n.deck={...n.deck,project:w.name.slice(0,60),entries:[picEntry(pic,[])]};await saveDecks([n,...all]);return{id:n.id,name:n.name,isNew:true}}catch(e){refreshDecks();throw isFull(e)?new Error(FULL):e}}
/** Frees pictures that no deck uses any more, in the list or in the Trash. Anything younger than a day stays, so Undo always works. */
export async function pruneArt(now=Date.now()){const rows=(await idbAll<Art>()).filter(([k])=>k.startsWith('deck-art:'));if(!rows.length)return 0;refreshDecks();const used=new Set<string>();
 const see=(d?:DeckRec)=>d?.deck?.entries?.forEach(e=>artsOf(e).forEach(a=>used.add(a)));(await loadDecks()).forEach(see);(await listTrash('deck')).forEach(t=>see(t.payload as DeckRec));
 const del=rows.filter(([k,v])=>!used.has(k.slice(9))&&now-(v?.at||now)>864e5).map(([k])=>k);if(del.length)await idbBatch([],del);return del.length}
