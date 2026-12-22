// Saved drawings: one record each in IndexedDB plus a small list, like the other studios.
import {idbDel,idbGet,idbSet,idbUpdate} from './io';
import {Geo,Look,PRESETS} from './drawing';
export type DDoc={v:1;title:string;src:'preset'|'html'|'ui';preset?:string;p?:Record<string,number>;html?:string;width?:number;from?:string;geo?:Geo;look:Look};
export type DMeta={id:string;title:string;updated:number;created:number;info:string};
const IDX='drawing-index';export const dkey=(id:string)=>'drawing-proj:'+id;
const upd=(f:(a:DMeta[])=>DMeta[])=>idbUpdate<DMeta[]>(IDX,a=>f(a||[]));
export const geoOf=(d:DDoc):Geo|null=>{if(d.src!=='preset')return d.geo||null;const q=PRESETS.find(x=>x.id===d.preset);return q?q.geo({...q.def,...d.p}):null};
const info=(d:DDoc)=>{const g=geoOf(d);return g?`${Math.round(g.w)} × ${Math.round(g.h)} px`:'Not measured yet'};
export const presetDoc=(id:string):DDoc=>{const q=PRESETS.find(x=>x.id===id)!;return{v:1,title:q.name,src:'preset',preset:id,p:{...q.def},look:{show:'both',theme:'paper'}}};
export const listDrawings=async()=>(await idbGet<DMeta[]>(IDX))||[];
export const loadDrawing=(id:string)=>idbGet<DDoc>(dkey(id));
export async function saveDrawing(id:string,d:DDoc){await idbSet(dkey(id),d);const now=Date.now();await upd(a=>{const old=a.find(x=>x.id===id);return[{id,title:d.title,info:info(d),updated:now,created:old?.created||now},...a.filter(x=>x.id!==id)]})}
export async function createDrawing(d:DDoc){const id='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);await saveDrawing(id,d);return id}
export async function renameDrawing(id:string,title:string){const d=await loadDrawing(id);if(!d)throw new Error('missing');await idbSet(dkey(id),{...d,title});await upd(a=>a.map(x=>x.id===id?{...x,title,updated:Date.now()}:x))}
export async function duplicateDrawing(id:string){const d=await loadDrawing(id);return d?createDrawing({...d,title:d.title+' copy'}):null}
export async function deleteDrawing(id:string){await idbDel(dkey(id));await upd(a=>a.filter(x=>x.id!==id))}
