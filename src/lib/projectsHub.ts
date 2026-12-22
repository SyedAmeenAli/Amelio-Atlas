import {idbGet,idbSet,idbUpdate} from './io';
import {addTrash,takeTrash,TrashItem} from './trash';
import {toast} from './feedback';
import * as PO from './posterProjects';
import * as UI from './uiProjects';
import * as IM from './imageProjects';
import * as SH from './shapeProjects';
import * as BO from './boardProjects';
import * as TR from './trace';
import * as MB from './moodboard';
import * as DR from './drawProjects';
import * as PN from './plannerStore';
// One read/write model over every studio's own storage. Nothing is copied or migrated: each studio keeps its records where it always did,
// and this file only lists, renames, duplicates, hides (archive/star flags kept separately) and moves records to Trash and back.
export type Studio='Poster'|'UI / UX'|'Image'|'Shape'|'Whiteboard'|'Logo'|'Trace'|'Moodboard'|'Drawing'|'Plan';
export const STUDIO_LIST:Studio[]=['Poster','UI / UX','Logo','Whiteboard','Shape','Image','Trace','Moodboard','Drawing','Plan'];
export type HItem={uid:string;studio:Studio;id:string;title:string;updated:number;created:number;sub:string;open:string;legacy?:boolean;thumb?:string};
export const LAUNCH:{studio:Studio;to:string;note:string}[]=[
 {studio:'Poster',to:'/poster',note:'Posters and social graphics'},{studio:'UI / UX',to:'/uibuilder',note:'Screens and click-through flows'},{studio:'Logo',to:'/logo',note:'Marks, wordmarks and lockups'},{studio:'Whiteboard',to:'/board',note:'Flows, maps and brainstorms'},
 {studio:'Shape',to:'/shape',note:'Grid art and 3D objects'},{studio:'Image',to:'/image',note:'Edit and export images'},{studio:'Trace',to:'/trace',note:'Trace a reference into vectors'},{studio:'Moodboard',to:'/moodboard',note:'Direction, colour and type'},{studio:'Drawing',to:'/drawings',note:'Sizes and structure of a component'},{studio:'Plan',to:'/planner',note:'Notes, tasks, board and calendar'}];
const IDB:Record<'Poster'|'UI / UX'|'Image'|'Shape'|'Whiteboard'|'Drawing'|'Plan',{idx:string;key:(id:string)=>string}>={
 Poster:{idx:'poster-index',key:PO.pkey},'UI / UX':{idx:'ui-index',key:UI.pkey},Image:{idx:'image-index',key:IM.pkey},Shape:{idx:'shape-index',key:SH.skey},Whiteboard:{idx:'board-index',key:BO.bkey},Drawing:{idx:'drawing-index',key:DR.dkey},Plan:{idx:'plan-index',key:PN.pkey}};
const ROUTE:Record<Studio,string>={Poster:'/poster/',  'UI / UX':'/uibuilder/',Image:'/image/',Shape:'/shape/',Whiteboard:'/board/',Logo:'/logo/',Trace:'/trace/',Moodboard:'/moodboard/',Drawing:'/drawings/',Plan:'/planner/'};
const mk=(studio:Studio,id:string,title:string,updated:number,created:number,sub:string,extra:Partial<HItem>={}):HItem=>({uid:studio+':'+id,studio,id,title,updated,created,sub,open:ROUTE[studio]+id,...extra});
const plural=(n:number,w:string)=>n+' '+w+(n===1?'':'s');
export async function listAll():Promise<{items:HItem[];failed:Studio[]}>{
 const failed:Studio[]=[];const items:HItem[]=[];
 const run=async(s:Studio,f:()=>Promise<HItem[]>|HItem[])=>{try{items.push(...await f())}catch{failed.push(s)}};
 await Promise.all([
  run('Poster',async()=>(await PO.listPosters(true)).map(m=>mk('Poster',m.id,m.title,m.updated,m.created,`${m.w&&m.h?m.w+' × '+m.h+' · ':''}${plural(m.pages,'page')}`,{legacy:m.id==='legacy'}))),
  run('UI / UX',async()=>(await UI.listProjects()).map(m=>mk('UI / UX',m.id,m.title,m.updated,m.created,`${plural(m.screens,'screen')} · ${plural(m.links,'link')}`,{legacy:m.id==='legacy'}))),
  run('Image',async()=>(await IM.listProjects()).map(m=>mk('Image',m.id,m.title,m.updated,m.created,m.w&&m.h?`${m.w} × ${m.h}`:'Image project',{legacy:m.id==='legacy',thumb:m.thumb}))),
  run('Shape',async()=>(await SH.listShapes(true)).map(m=>mk('Shape',m.id,m.title,m.updated,m.created,m.info,{legacy:m.id==='legacy'}))),
  run('Whiteboard',async()=>(await BO.listBoards(true)).map(m=>mk('Whiteboard',m.id,m.title,m.updated,m.created,`${plural(m.objs,'object')} · ${plural(m.conns,'connector')}`,{legacy:m.id==='legacy'}))),
  run('Logo',()=>TR.getAllProjects().filter(p=>p.kind==='logo').map(p=>mk('Logo',p.id,p.title,p.updated,p.created,`${p.w} × ${p.h} · ${plural(p.objs.length,'object')}`))),
  run('Trace',()=>TR.getAllProjects().filter(p=>p.kind!=='logo').map(p=>mk('Trace',p.id,p.title,p.updated,p.created,`${p.w} × ${p.h} · ${plural(p.objs.length,'object')}`))),
  run('Drawing',async()=>(await DR.listDrawings()).map(m=>mk('Drawing',m.id,m.title,m.updated,m.created,m.info))),
  run('Plan',async()=>(await PN.listPlans()).map(m=>mk('Plan',m.id,m.title,m.updated,m.created,m.info))),
  run('Moodboard',()=>MB.getAllBoards().map(b=>mk('Moodboard',b.id,b.title,b.updated,b.created,`${plural(b.items.length,'item')} · ${b.status}`)))]);
 return{items,failed}}
// ---- star / archive flags (a thin overlay, so no studio record is changed) ----
const FK='atlas.proj.flags';type Flags=Record<string,{star?:1;arch?:1}>;
export const getFlags=():Flags=>{try{return JSON.parse(localStorage.getItem(FK)||'{}')}catch{return{}}};
export function setFlag(uid:string,k:'star'|'arch',on:boolean){const f=getFlags();const e={...(f[uid]||{})};if(on)e[k]=1;else delete e[k];if(e.star||e.arch)f[uid]=e;else delete f[uid];localStorage.setItem(FK,JSON.stringify(f));window.dispatchEvent(new Event('atlas-projflags'))}
// ---- rename / duplicate ----
export async function rename(it:HItem,title:string){const t=title.trim();if(!t)throw new Error('empty');
 switch(it.studio){case'Poster':return PO.renamePoster(it.id,t);case'UI / UX':return UI.renameProject(it.id,t);case'Image':return IM.renameProject(it.id,t);case'Shape':return SH.renameShape(it.id,t);case'Whiteboard':return BO.renameBoard(it.id,t);case'Drawing':return DR.renameDrawing(it.id,t);case'Plan':return PN.renamePlan(it.id,t);
  case'Logo':case'Trace':{const p=TR.getProject(it.id);if(!p)throw new Error('missing');p.title=t;TR.touch(p);return}
  case'Moodboard':MB.patchBoard(it.id,{title:t})}}
export async function duplicate(it:HItem):Promise<string|null>{
 switch(it.studio){case'Poster':return PO.duplicatePoster(it.id);case'UI / UX':return UI.duplicateProject(it.id);case'Image':return IM.duplicateProject(it.id);case'Shape':return SH.duplicateShape(it.id);case'Whiteboard':return BO.duplicateBoard(it.id);case'Drawing':return DR.duplicateDrawing(it.id);case'Plan':return PN.duplicatePlan(it.id);
  case'Logo':case'Trace':return TR.duplicateProject(it.id)?.id||null;case'Moodboard':return MB.duplicateBoard(it.id)?.id||null}}
// ---- Trash: snapshot first, delete second; a failed delete puts the snapshot back out of Trash ----
type Snap={studio:Studio;id:string;meta?:any;rec?:any;proj?:any;board?:any;assets?:Record<string,any>};
async function snapshot(it:HItem):Promise<Snap>{
 if(it.studio==='Logo'||it.studio==='Trace'){const p=TR.getProject(it.id);if(!p)throw new Error('missing');const assets:Record<string,any>={};for(const a of TR.assetKeys(p)){const v=await idbGet<any>('traceasset:'+a);if(v)assets[a]=v}return{studio:it.studio,id:it.id,proj:JSON.parse(JSON.stringify(p)),assets}}
 if(it.studio==='Moodboard'){const b=MB.getBoard(it.id);if(!b)throw new Error('missing');const assets:Record<string,any>={};for(const a of MB.assetKeys(b)){const v=await idbGet<any>('mbasset:'+a);if(v)assets[a]=v}return{studio:it.studio,id:it.id,board:JSON.parse(JSON.stringify(b)),assets}}
 const d=IDB[it.studio];const meta=((await idbGet<any[]>(d.idx))||[]).find(x=>x.id===it.id);const rec=await idbGet<any>(d.key(it.id));if(rec==null)throw new Error('missing');return{studio:it.studio,id:it.id,meta,rec}}
async function remove(it:HItem){switch(it.studio){case'Poster':return PO.deletePoster(it.id);case'UI / UX':return UI.deleteProject(it.id);case'Image':return IM.deleteProject(it.id);case'Shape':return SH.deleteShape(it.id);case'Whiteboard':return BO.deleteBoard(it.id);case'Drawing':return DR.deleteDrawing(it.id);case'Plan':return PN.deletePlan(it.id);case'Logo':case'Trace':return TR.deleteProject(it.id);case'Moodboard':return MB.deleteBoard(it.id)}}
export async function moveToTrash(it:HItem):Promise<TrashItem>{
 const snap=await snapshot(it);const t=await addTrash({scope:'project',kind:it.studio,title:it.title,sub:it.sub,payload:snap});
 try{await remove(it)}catch(e){await takeTrash(t.id);throw e}
 const f=getFlags();if(f[it.uid]){/* keep flags: they return with the project */}
 return t}
export async function restoreFromTrash(t:TrashItem){
 const s=t.payload as Snap;
 if(s.proj){for(const[k,v]of Object.entries(s.assets||{}))await idbSet('traceasset:'+k,v);TR.restoreProject(s.proj)}
 else if(s.board){for(const[k,v]of Object.entries(s.assets||{}))await idbSet('mbasset:'+k,v);MB.restoreBoard(s.board)}
 else{const d=IDB[s.studio as keyof typeof IDB];if(s.studio==='Plan'){s.id=await PN.freeId(s.id);if(s.meta)s.meta={...s.meta,id:s.id}}await idbSet(d.key(s.id),s.rec);if(s.meta)await idbUpdate<any[]>(d.idx,a=>[...(a||[]).filter(x=>x.id!==s.id),s.meta])}
 await takeTrash(t.id);return ROUTE[s.studio]+s.id}

/** Soft delete used by the studios' own delete buttons: the project goes to Trash, with Undo. */
export async function softDelete(studio:Studio,id:string,title:string,sub=''){
 const it:HItem={uid:studio+':'+id,studio,id,title,sub,updated:0,created:0,open:ROUTE[studio]+id};
 try{const t=await moveToTrash(it);toast({msg:`“${title}” moved to Trash`,action:{label:'Undo',run:async()=>{try{await restoreFromTrash(t)}catch{toast({msg:'We couldn’t restore it. It is still in Trash (My Projects).',kind:'error'})}}},ms:8000})}
 catch{toast({msg:'We couldn’t move this project to Trash. Nothing was changed.',kind:'error'})}}
