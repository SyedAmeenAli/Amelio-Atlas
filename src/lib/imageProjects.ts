import {idbGet,idbSet,idbDel,idbUpdate} from './io';
// Image Studio project index. Each project payload lives under its own IndexedDB key; the index holds only small metadata and a thumbnail.
export type IProj={id:string;title:string;updated:number;created:number;w:number;h:number;thumb?:string};
const IDX='image-index';
export const pkey=(id:string)=>id==='legacy'?'image-project':'image-proj:'+id;
export const newId=()=>'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const rd=async()=>(await idbGet<IProj[]>(IDX))||[];
export async function listProjects():Promise<IProj[]>{
 const a=await rd();
 if(!a.some(p=>p.id==='legacy')){const l=await idbGet<unknown>('image-project');if(l)a.push({id:'legacy',title:'Earlier saved project',updated:0,created:0,w:0,h:0})}
 return a.sort((x,y)=>y.updated-x.updated)}
const upd=(f:(a:IProj[])=>IProj[])=>idbUpdate<IProj[]>(IDX,a=>f(a||[]));
/** Adds or updates one entry. Keeps the last thumbnail when a save could not make a new one. */
export const putMeta=(p:IProj)=>upd(a=>[...a.filter(x=>x.id!==p.id),{...p,thumb:p.thumb??a.find(x=>x.id===p.id)?.thumb}]);
export async function renameProject(id:string,title:string){await upd(a=>{const i=a.findIndex(x=>x.id===id);if(i<0){if(id==='legacy')a.push({id,title,updated:0,created:0,w:0,h:0})}else a[i]={...a[i],title};return a})}
export async function deleteProject(id:string){await idbDel(pkey(id));await idbDel('work-out:Image:'+id);await upd(a=>a.filter(x=>x.id!==id))}
export async function duplicateProject(id:string):Promise<string|null>{
 const pay=await idbGet<any>(pkey(id));if(!pay)return null;const meta=(await listProjects()).find(x=>x.id===id);const nid=newId();const now=Date.now();
 await idbSet(pkey(nid),{...pay,title:(meta?.title||'Image')+' copy'});await putMeta({id:nid,title:(meta?.title||'Image')+' copy',updated:now,created:now,w:meta?.w||0,h:meta?.h||0,thumb:meta?.thumb});return nid}
