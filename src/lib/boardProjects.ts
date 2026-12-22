import {idbGet,idbSet,idbDel,idbUpdate} from './io';
import type {Doc} from '../pages/Whiteboard';
// Whiteboard projects. Each board lives under its own IndexedDB key; 'board-index' holds small metadata only.
// The single board older versions saved ('board-project') is kept untouched and listed as "Earlier saved board".
export type BMeta={id:string;title:string;updated:number;created:number;objs:number;conns:number;archived?:boolean};
const IDX='board-index',LEGACY='board-project';
export const bkey=(id:string)=>id==='legacy'?LEGACY:'board-proj:'+id;
export const newBoardId=()=>'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const rd=async()=>(await idbGet<BMeta[]>(IDX))||[];
const upd=(f:(a:BMeta[])=>BMeta[])=>idbUpdate<BMeta[]>(IDX,a=>f(a||[]));
export const BOARD_TPL_NAMES:Record<string,string>={appflow:'App flow with screens',brainstorm:'Brainstorm',flowchart:'Flowchart',sitemap:'Sitemap',journey:'User journey',matrix:'Priority matrix'};
const okDoc=(d:any):d is Doc=>!!d&&Array.isArray(d.objs)&&Array.isArray(d.conns);
export async function listBoards(withArchived=true):Promise<BMeta[]>{
 const a=await rd();
 if(!a.some(p=>p.id==='legacy')){const l=await idbGet<Doc>(LEGACY);if(okDoc(l))a.push({id:'legacy',title:'Earlier saved board',updated:0,created:0,objs:l.objs.length,conns:l.conns.length})}
 return a.filter(p=>withArchived||!p.archived).sort((x,y)=>y.updated-x.updated)}
export async function loadBoard(id:string):Promise<Doc|null>{const d=await idbGet<Doc>(bkey(id));return okDoc(d)?d:null}
export async function saveBoard(id:string,d:Doc,title?:string){
 await idbSet(bkey(id),d);const now=Date.now();
 await upd(a=>{const i=a.findIndex(x=>x.id===id);const m:BMeta={id,title:title||(i>=0?a[i].title:id==='legacy'?'Earlier saved board':'Untitled board'),updated:now,created:i>=0?a[i].created:now,objs:d.objs.length,conns:d.conns.length,archived:i>=0?a[i].archived:false};
  if(i>=0)a[i]=m;else a.push(m);return a});window.dispatchEvent(new CustomEvent('atlas:saved',{detail:LEGACY}))}
export async function createBoard(title:string,d:Doc):Promise<string>{const id=newBoardId();await saveBoard(id,d,title);return id}
export async function renameBoard(id:string,title:string){const d=id==='legacy'?await loadBoard('legacy'):null;await upd(a=>{const i=a.findIndex(x=>x.id===id);if(i>=0)a[i]={...a[i],title};else if(id==='legacy')a.push({id,title,updated:0,created:0,objs:d?.objs.length||0,conns:d?.conns.length||0});return a})}
export async function deleteBoard(id:string){await idbDel(bkey(id));await upd(a=>a.filter(x=>x.id!==id))}
export async function duplicateBoard(id:string):Promise<string|null>{const d=await loadBoard(id);if(!d)return null;const m=(await listBoards()).find(x=>x.id===id);return createBoard((m?.title||'Board')+' copy',JSON.parse(JSON.stringify(d)))}
