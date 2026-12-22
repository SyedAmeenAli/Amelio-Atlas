import {idbGet,idbSet,idbDel,idbUpdate} from './io';
import {ACCENTS,Block,Theme,Al,Props,VPS,comp} from './uiKit';
import {TPLS,B,bump} from './uiTemplates';
// UI / UX Studio projects. Each project payload lives under its own IndexedDB key; the index holds small metadata only.
export type Cmp={id:number;name:string;c:string;p:Props;vars:{id:string;name:string;p:Props}[]};
export type FrameD={id:number;name:string;vp:string;cw:number;ch:number;blocks:Block[];tpl:string;al?:Al};
export type UPay={v:2;frames:FrameD[];aid:number;theme:Theme;comps:Cmp[];title?:string;desc?:string;platform?:string;startId?:number;fpos?:Record<number,{x:number;y:number}>};
export type UProj={id:string;title:string;desc?:string;platform?:string;updated:number;created:number;screens:number;links:number};
export const PLATFORMS=[['mobile','Mobile','iphone'],['tablet','Tablet','tabp'],['desktop','Desktop / Web','d1440'],['responsive','Responsive','iphone'],['custom','Custom size','custom']] as const;
export const defTheme:Theme={mode:'light',acc:ACCENTS[0],r:10,dens:'comfortable',fh:'Bricolage Grotesque',fb:'Plus Jakarta Sans'};
const IDX='ui-index';export const LEGACY='uikit-project';
export const pkey=(id:string)=>id==='legacy'?LEGACY:'ui-proj:'+id;
export const newId=()=>'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const rd=async()=>(await idbGet<UProj[]>(IDX))||[];
export const countLinks=(fs:FrameD[])=>fs.reduce((n,f)=>n+f.blocks.filter(b=>b.go).length,0);
export async function listProjects():Promise<UProj[]>{
 const a=await rd();
 if(!a.some(p=>p.id==='legacy')){const l=await idbGet<any>(LEGACY);if(l){const fs:FrameD[]=Array.isArray(l.frames)?l.frames:[];a.push({id:'legacy',title:'Earlier saved project',updated:0,created:0,screens:fs.length||1,links:countLinks(fs)})}}
 return a.sort((x,y)=>y.updated-x.updated)}
const upd=(f:(a:UProj[])=>UProj[])=>idbUpdate<UProj[]>(IDX,a=>f(a||[]));
/** Adds or updates one entry. The day a project was created never changes once it is known. */
export const putMeta=(p:UProj)=>upd(a=>{const old=a.find(x=>x.id===p.id);return[...a.filter(x=>x.id!==p.id),{...p,created:old?old.created:p.created}]});
export async function renameProject(id:string,title:string){await upd(a=>{const i=a.findIndex(x=>x.id===id);if(i<0){if(id==='legacy')a.push({id,title,updated:0,created:0,screens:1,links:0})}else a[i]={...a[i],title};return a});const p=await idbGet<UPay>(pkey(id));if(p)await idbSet(pkey(id),{...p,title})}
export async function deleteProject(id:string){await idbDel(pkey(id));await upd(a=>a.filter(x=>x.id!==id))}
export const loadPay=(id:string)=>idbGet<any>(pkey(id));
export const savePay=(id:string,p:UPay)=>idbSet(pkey(id),p);
export async function duplicateProject(id:string):Promise<string|null>{
 const pay=await idbGet<UPay>(pkey(id));if(!pay)return null;const meta=(await listProjects()).find(x=>x.id===id);const nid=newId();const now=Date.now();const title=(meta?.title||'Project')+' copy';
 await idbSet(pkey(nid),{...pay,title});await putMeta({id:nid,title,desc:meta?.desc,platform:meta?.platform,updated:now,created:now,screens:meta?.screens||1,links:meta?.links||0});return nid}
const vpOf=(p:string)=>PLATFORMS.find(q=>q[0]===p)?.[2]||'iphone';
const fresh=(id:number,name:string,vp:string,blocks:Block[],tpl:string,al?:Al):FrameD=>{const v=vp==='custom'?{w:480,h:800}:VPS.find(q=>q.id===vp)!;return{id,name,vp,cw:v.w,ch:v.h,blocks,tpl,al}};
const RESP:Al={dir:'column',wrap:false,gap:16,px:16,py:16,align:'stretch',just:'start'};
export function blankPay(title:string,platform:string,desc=''):UPay{const vp=vpOf(platform);return{v:2,title,desc,platform,aid:1,frames:[fresh(1,'Screen 1',vp,[],'',platform==='responsive'?RESP:undefined)],theme:{...defTheme},comps:[]}}
export function tplPay(title:string,platform:string,ids:string[],desc=''):UPay{
 const ok=ids.filter(id=>TPLS.some(t=>t.id===id));const fs=ok.map((id,i)=>{const t=TPLS.find(q=>q.id===id)!;return fresh(i+1,t.name,t.vp,t.build(),id)});
 bump(Math.max(0,...fs.flatMap(f=>f.blocks.map(b=>b.id))));
 const dark=ok.length===1&&!!TPLS.find(q=>q.id===ok[0])?.dark;
 return{v:2,title,desc,platform,aid:1,frames:fs.length?fs:[fresh(1,'Screen 1',vpOf(platform),[],'')],theme:{...defTheme,mode:dark?'dark':'light'},comps:[]}}
/** Links the first linkable block of each frame to the next frame, so a flow is clickable at once. Returns frames lacking a linkable block. */
export function linkFlow(fs:FrameD[]){const miss:string[]=[];fs.forEach((f,i)=>{const nx=fs[i+1];if(!nx)return;const b=['btn','hero','form','side','nav','tabbar'].map(c=>f.blocks.find(q=>q.c===c)).find(Boolean);if(b){b.go=nx.id;b.tx='slide'}else miss.push(f.name)});return miss}
export function flowPay(title:string,ids:string[],desc=''):UPay{const p=tplPay(title,'mobile',ids,desc);linkFlow(p.frames);return p}
export type Kit={id:string;name:string;note:string;vp:string;comps:string[]};
export const KITS:Kit[]=[
 {id:'mobile',name:'Mobile essentials',note:'Heading, search, list, button, alert and tab bar for a phone screen.',vp:'iphone',comps:['head','search','list','btn','alert','tabbar']},
 {id:'commerce',name:'E-commerce UI',note:'Navigation, breadcrumbs, product grid, card, pagination and footer.',vp:'d1280',comps:['nav','crumbs','products','card','pager','footer']},
 {id:'dashboard',name:'Dashboard system',note:'Sidebar, KPI cards, chart, table, list and tabs.',vp:'d1440',comps:['side','head','tabs','kpis','chart','table','list']},
 {id:'forms',name:'Forms and inputs',note:'Text input, select, checkbox, radios, toggle, upload and buttons.',vp:'iphone',comps:['form','input','select','check','radios','toggle','upload','btn']},
 {id:'navigation',name:'Navigation patterns',note:'Top bar, sidebar, tab bar, tabs, segmented control and breadcrumbs.',vp:'d1280',comps:['nav','crumbs','tabs','seg','pager','tabbar']},
 {id:'editorial',name:'Editorial web kit',note:'Hero, about, work, testimonials, call to action and footer sections.',vp:'d1440',comps:['hero','about','work','testimonials','cta','footer']}];
export function kitPay(k:Kit):UPay{const bl=k.comps.map(c=>B(c,{},c==='nav'||c==='side'||c==='tabbar'?'none':'md'));bump(Math.max(0,...bl.map(b=>b.id)));return{v:2,title:k.name,desc:k.note,platform:k.vp==='iphone'?'mobile':'desktop',aid:1,frames:[fresh(1,k.name,k.vp,bl,'')],theme:{...defTheme},comps:[]}}
export type Flow={id:string;name:string;note:string;ids:string[]};
export const FLOWS:Flow[]=[
 {id:'onboarding',name:'Onboarding',note:'Welcome, sign in, then the first screen of the app.',ids:['onboard','login','travel']},
 {id:'checkout',name:'Checkout',note:'Browse products, pay, and get a confirmation.',ids:['shop','checkout','notif']},
 {id:'booking',name:'Booking',note:'Pick a time, pay, and receive a notification.',ids:['booking','checkout','notif']},
 {id:'discovery',name:'Search and discovery',note:'Browse places, food and homes from one app.',ids:['travel','food','property']},
 {id:'account',name:'User account',note:'Sign in, manage settings and review notifications.',ids:['login','settings','notif']}];
export const compName=(id:string)=>{try{return comp(id).name}catch{return id}};
