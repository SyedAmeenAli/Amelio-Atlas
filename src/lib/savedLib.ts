import {useEffect,useState} from 'react';
import {A,Page,getStore,loadPages,setStore} from './data';
import {addTrash,takeTrash} from './trash';
import {toast} from './feedback';
import {Cols,getCols,setCols} from './collections';
import {keep} from './ls';
// The Saved library: ONE read model over everything the user deliberately keeps. Nothing is copied; each source keeps its own storage key.
//  pages / resources / palettes / font pairings -> atlas.v1 (existing)   effect presets -> atlas.fxpresets   template favourites -> atlas.tplfav
//  glossary terms -> atlas.glossfav   references -> the Collections store (lib/collections)   resource notes -> atlas.resnotes
export type SType='page'|'reference'|'resource'|'effect'|'palette'|'pair'|'template'|'term';
export const TYPE_LABEL:Record<SType,string>={page:'Page',reference:'Reference',resource:'Resource',effect:'Effect',palette:'Palette',pair:'Font pairing',template:'Template',term:'Glossary term'};
export const TYPE_TABS:{id:SType|'all';label:string}[]=[{id:'all',label:'All'},{id:'page',label:'Pages'},{id:'reference',label:'References'},{id:'resource',label:'Resources'},{id:'effect',label:'Effects'},{id:'palette',label:'Palettes'},{id:'pair',label:'Font pairings'},{id:'template',label:'Templates'},{id:'term',label:'Glossary'}];
export type FxPreset={pid?:string;id:string;name:string;dur:number;ease:string;k:number;rm?:boolean;at:string;ts?:number;tags?:string[]};
export type SItem={uid:string;type:SType;title:string;sub:string;at?:number;tags:string[];open:string;raw:any};
const rd=<T,>(k:string,d:T):T=>{try{const v=JSON.parse(localStorage.getItem(k)||'');return v??d}catch{return d}};
const wr=(k:string,v:unknown)=>{localStorage.setItem(k,JSON.stringify(v));window.dispatchEvent(new Event('atlas-store'))};
export const FX='atlas.fxpresets',TF='atlas.tplfav',GF='atlas.glossfav',RN='atlas.resnotes';
export const newPid=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
export const loadPresets=():FxPreset[]=>{const a=rd<FxPreset[]>(FX,[]);let ch=false;const o=a.map(p=>{if(p.pid)return p;ch=true;return{...p,pid:newPid(),ts:p.ts||Date.parse(p.at)||undefined}});if(ch)keep(FX,o);return o};
export const savePresets=(a:FxPreset[])=>wr(FX,a);
export const tplFavs=()=>rd<string[]>(TF,[]);
export function toggleTplFav(key:string){const a=tplFavs();const on=a.includes(key);wr(TF,on?a.filter(x=>x!==key):[...a,key]);return !on}
export const termFavs=()=>rd<string[]>(GF,[]);
export function toggleTermFav(key:string){const a=termFavs();const on=a.includes(key);wr(GF,on?a.filter(x=>x!==key):[...a,key]);return !on}
export const resNotes=()=>rd<Record<string,string>>(RN,{});
export const setResNote=(id:string,t:string)=>{const o=resNotes();if(t.trim())o[id]=t;else delete o[id];wr(RN,o)};
export const boardsOf=():Cols=>getCols();
export const pairKey=(p:{h:string;b:string})=>p.h+' / '+p.b;
export function useSavedTick(){const[n,set]=useState(0);useEffect(()=>{const f=()=>set(x=>x+1);window.addEventListener('atlas-store',f);window.addEventListener('storage',f);return()=>{window.removeEventListener('atlas-store',f);window.removeEventListener('storage',f)}},[]);return n}
export function useSaved():{items:SItem[];ready:boolean}{
 const tick=useSavedTick();const[pages,setPages]=useState<Page[]|null>(null);useEffect(()=>{loadPages().then(setPages).catch(()=>setPages([]))},[]);
 const s=getStore();const items:SItem[]=[];
 s.bookmarks.forEach((n,i)=>{const p=pages?.find(x=>x.pdfPage===n);items.push({uid:'page:'+n,type:'page',title:p?.title||'PDF page '+n,sub:`${p?p.partName||p.section:'Encyclopedia'} · PDF page ${n}${p?' · folio '+p.printedFolio:''}`,tags:p?[p.section]:[],open:'/book/'+n,raw:{n,i}})});
 s.resBookmarks.forEach((id,i)=>{const r=A.resources.find(x=>x.id===id);if(r)items.push({uid:'resource:'+id,type:'resource',title:r.name,sub:`${r.type} · ${hostOf(r.url)||'no link'}`,tags:[r.category],open:'/resources?open='+encodeURIComponent(id),raw:{id,i}})});
 s.palettes.forEach((p,i)=>items.push({uid:'palette:'+i+':'+p.colors.join(''),type:'palette',title:p.name,sub:`${p.colors.length} colours`+((p as any).src?` · from ${(p as any).src}`:''),at:(p as any).at,tags:[],open:'/colour?palette='+encodeURIComponent(p.name),raw:{...p,i}}));
 s.pairs.forEach((p,i)=>items.push({uid:'pair:'+pairKey(p),type:'pair',title:pairKey(p),sub:'Heading / body',at:(p as any).at,tags:[],open:'/typography?h='+encodeURIComponent(p.h)+'&b='+encodeURIComponent(p.b),raw:{...p,i}}));
 loadPresets().forEach(p=>items.push({uid:'effect:'+p.pid,type:'effect',title:p.name,sub:`${p.dur} ms · intensity ${p.k}${p.rm?' · reduced motion':''}`,at:p.ts,tags:p.tags||[],open:'/effects?preset='+p.pid,raw:p}));
 tplFavs().forEach(k=>{items.push({uid:'template:'+k,type:'template',title:k,sub:'Template',tags:[],open:'/templates?open='+encodeURIComponent(k),raw:{key:k}})});
 termFavs().forEach(k=>{const[g,t]=k.split('::');const d=A.glossary.find(x=>x.group===g)?.terms.find(x=>x.term===t);if(d)items.push({uid:'term:'+k,type:'term',title:t,sub:d.def_,tags:[g],open:'/glossary?term='+encodeURIComponent(t),raw:{key:k}})});
 Object.entries(boardsOf()).forEach(([name,list])=>list.forEach((r,i)=>items.push({uid:'reference:'+name+':'+r.id,type:'reference',title:r.title||'Reference',sub:`${r.creator||'Unknown creator'} · in ${name}`,tags:[name],open:'/collections/'+encodeURIComponent(name),raw:{name,i,ref:r}})));
 void tick;return{items,ready:pages!==null}}
export const hostOf=(u:string)=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return''}};
const sorry=()=>{toast({msg:'We couldn’t remove that. It is still saved.',kind:'error'});return undefined};
/** Removes a saved item immediately and offers Undo. The item also waits in Trash for 30 days. */
export const removeSaved=(it:SItem,label?:string)=>doRemove(it,label).catch(sorry);
async function doRemove(it:SItem,label?:string){
 const snap=JSON.parse(JSON.stringify(it.raw));
 const s=getStore();
 // into Trash first, out of Saved second: if either step fails, nothing is lost
 const t=await addTrash({scope:'saved',kind:it.type,title:it.title,sub:TYPE_LABEL[it.type],payload:{type:it.type,raw:snap}});
 try{switch(it.type){
  case'page':setStore({bookmarks:s.bookmarks.filter(x=>x!==snap.n)});break;
  case'resource':setStore({resBookmarks:s.resBookmarks.filter(x=>x!==snap.id)});break;
  case'palette':setStore({palettes:s.palettes.filter((_,i)=>i!==snap.i)});break;
  case'pair':setStore({pairs:s.pairs.filter((_,i)=>i!==snap.i)});break;
  case'effect':savePresets(loadPresets().filter(p=>p.pid!==snap.pid));break;
  case'template':wr(TF,tplFavs().filter(x=>x!==snap.key));break;
  case'term':wr(GF,termFavs().filter(x=>x!==snap.key));break;
  case'reference':{const b=boardsOf();b[snap.name]=(b[snap.name]||[]).filter(r=>r.id!==snap.ref.id);setCols(b);break}}}catch(e){await takeTrash(t.id);throw e}
 toast({msg:label||'Moved to Trash',action:{label:'Undo',run:()=>{void restoreSaved(t.id)}}});return t}
export async function restoreSaved(id:string){
 const t=await takeTrash(id);if(!t)return false;const{type,raw}=t.payload as{type:SType;raw:any};const s=getStore();
 const ins=<T,>(a:T[],i:number,v:T)=>{const o=[...a];o.splice(Math.min(i,o.length),0,v);return o};
 switch(type){
  case'page':if(!s.bookmarks.includes(raw.n))setStore({bookmarks:ins(s.bookmarks,raw.i,raw.n)});break;
  case'resource':if(!s.resBookmarks.includes(raw.id))setStore({resBookmarks:ins(s.resBookmarks,raw.i,raw.id)});break;
  case'palette':{const{i,...p}=raw;setStore({palettes:ins(s.palettes,i,p)});break}
  case'pair':{const{i,...p}=raw;setStore({pairs:ins(s.pairs,i,p)});break}
  case'effect':savePresets([raw,...loadPresets()]);break;
  case'template':if(!tplFavs().includes(raw.key))wr(TF,[...tplFavs(),raw.key]);break;
  case'term':if(!termFavs().includes(raw.key))wr(GF,[...termFavs(),raw.key]);break;
  case'reference':{const b=boardsOf();const l=b[raw.name]||[];if(!l.some(r=>r.id===raw.ref.id))b[raw.name]=ins(l,raw.i,raw.ref);setCols(b);break}}
 return true}
/** Toggle helpers used by the other pages. They save on the spot and show a small toast. */
export function toggleResource(id:string,name:string){const s=getStore();const on=s.resBookmarks.includes(id);setStore({resBookmarks:on?s.resBookmarks.filter(x=>x!==id):[...s.resBookmarks,id]});toast({msg:on?'Removed “'+name+'” from Saved':'Saved “'+name+'”',action:on?{label:'Undo',run:()=>setStore({resBookmarks:[...getStore().resBookmarks,id]})}:undefined})}
