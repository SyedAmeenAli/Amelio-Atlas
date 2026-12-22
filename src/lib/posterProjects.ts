import {idbGet,idbSet,idbDel,idbUpdate} from './io';
import {Page,O,bumpUid,nid} from './posterTemplates';
import {PALS} from './posterData';
// Poster Studio projects. Each payload lives under its own IndexedDB key; the index holds small metadata only.
export type TStyle={id:string;name:string;font:string;fs:number;fw:number;lh:number;ls:number;al:'left'|'center'|'right';up:boolean};
export type PDoc={presetId:string;w:number;h:number;pages:Page[];title?:string;fmt?:string;palName?:string;famId?:string;linked?:boolean;styles?:TStyle[]};
export type PMeta={id:string;title:string;fmt:string;presetId:string;w:number;h:number;pages:number;updated:number;created:number;archived?:boolean;famId?:string;linked?:boolean};
export type Fam={id:string;name:string;campId:string;palName:string;created:number;members:{pid:string;label:string}[]};
const IDX='poster-index',FAMS='poster-fams',LEGACY='poster-project';
export const pkey=(id:string)=>id==='legacy'?LEGACY:'poster-proj:'+id;
export const newId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const rd=async()=>(await idbGet<PMeta[]>(IDX))||[];
export async function listPosters(withArchived=false):Promise<PMeta[]>{
 const a=await rd();
 if(!a.some(p=>p.id==='legacy')){const l=await idbGet<PDoc>(LEGACY);if(l&&Array.isArray(l.pages))a.push({id:'legacy',title:'Earlier saved poster',fmt:'custom',presetId:l.presetId,w:l.w,h:l.h,pages:l.pages.length,updated:0,created:0})}
 return a.filter(p=>withArchived||!p.archived).sort((x,y)=>y.updated-x.updated)}
const upd=(f:(a:PMeta[])=>PMeta[])=>idbUpdate<PMeta[]>(IDX,a=>f(a||[]));
export const putMeta=(p:PMeta)=>upd(a=>[...a.filter(x=>x.id!==p.id),p]);
const ids=(d:PDoc)=>d.pages.flatMap(p=>[p.id,...p.objs.map(o=>o.id)]);
export const maxId=(d:PDoc)=>Math.max(0,...ids(d).filter(Number.isFinite));
/** False when a page or layer has no id, or two layers share one (an earlier import could cause that). */
export const idsOk=(d:PDoc)=>{const o=d.pages.flatMap(p=>p.objs.map(x=>x.id));return ids(d).every(Number.isFinite)&&new Set(o).size===o.length&&new Set(d.pages.map(p=>p.id)).size===d.pages.length};
export async function loadDoc(id:string):Promise<PDoc|null>{const d=await idbGet<PDoc>(pkey(id));if(!d||!Array.isArray(d.pages)||!d.w||!d.h)return null;bumpUid(maxId(d));return idsOk(d)?d:cloneDoc(d)}
export async function saveDoc(id:string,d:PDoc,title:string,fmt:string){
 await idbSet(pkey(id),{...d,title,fmt});const now=Date.now();
 await upd(a=>{const i=a.findIndex(x=>x.id===id);const m:PMeta={id,title,fmt,presetId:d.presetId,w:d.w,h:d.h,pages:d.pages.length,updated:now,created:i>=0?a[i].created:now,archived:i>=0?a[i].archived:false,famId:d.famId,linked:d.linked};
  if(i>=0)a[i]=m;else a.push(m);return a})}
export async function createDoc(title:string,fmt:string,d:PDoc):Promise<string>{const id=newId();await saveDoc(id,{...d,title,fmt},title,fmt);return id}
export async function renamePoster(id:string,title:string){await upd(a=>{const i=a.findIndex(x=>x.id===id);if(i<0){if(id==='legacy')a.push({id,title,fmt:'custom',presetId:'custom',w:0,h:0,pages:1,updated:0,created:0})}else a[i]={...a[i],title};return a});const d=await idbGet<PDoc>(pkey(id));if(d)await idbSet(pkey(id),{...d,title})}
export const archivePoster=(id:string,flag:boolean)=>upd(a=>a.map(x=>x.id===id?{...x,archived:flag}:x));
export async function deletePoster(id:string){await idbDel(pkey(id));await upd(a=>a.filter(x=>x.id!==id))}
/** Copies a document. Object and page ids are renewed so they stay unique inside the copy. */
export const cloneDoc=(d:PDoc):PDoc=>({...d,pages:d.pages.map(p=>({...p,id:nid(),objs:p.objs.map((o:O)=>({...o,id:nid()}))}))});
export async function duplicatePoster(id:string):Promise<string|null>{const d=await loadDoc(id);if(!d)return null;const m=(await listPosters(true)).find(x=>x.id===id);const title=(m?.title||'Design')+' copy';return createDoc(title,m?.fmt||d.fmt||'custom',{...cloneDoc(d),famId:undefined,linked:undefined})}
// ---- design families (campaign sets)
export const listFams=async()=>(await idbGet<Fam[]>(FAMS))||[];
export const saveFams=(f:Fam[])=>idbSet(FAMS,f);
const hex=(c:string)=>c.toLowerCase();
/** Replaces the colours of one palette with those of another across every page. Colours that are not from the old palette are left alone. */
type PalL={bg:string;ink:string;acc:string;alt:string};
export function recolourDoc(d:PDoc,from:string|PalL,to:string|PalL):{doc:PDoc;n:number}{
 const a=typeof from==='string'?PALS[from]:from,b=typeof to==='string'?PALS[to]:to;if(!a||!b)return{doc:d,n:0};const map=new Map<string,string>();(['bg','ink','acc','alt'] as const).forEach(k=>{if(!map.has(hex(a[k])))map.set(hex(a[k]),b[k])});let n=0;
 const m=(c:string)=>{const r=map.get(hex(c));if(r&&hex(r)!==hex(c)){n++;return r}return c};
 return{doc:{...d,palName:typeof to==='string'?to:d.palName,pages:d.pages.map(p=>({...p,bg:{...p.bg,c1:m(p.bg.c1),c2:m(p.bg.c2)},objs:p.objs.map(o=>({...o,fill:m(o.fill),stroke:m(o.stroke)}))}))},n}}
