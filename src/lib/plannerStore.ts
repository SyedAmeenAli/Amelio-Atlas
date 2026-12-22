// Plans in storage: one record each in IndexedDB (pictures included) plus a small list, like the other studios.
import {idbAll,idbDel,idbGet,idbSet,idbUpdate} from './io';
import {acquire,onRemote,release} from './tabs';
import {settled} from './autosave';
import {Block,INBOX,Op,Plan,Task,applyOp,colOf,copyBlocks,dropUnused,fixPlan,inboxPlan,isDone,planInfo,uid} from './planner';
export type PMeta={id:string;title:string;updated:number;created:number;info:string};
const IDX='plan-index',QUEUE='planner-queue',PRE='plan-proj:';export const pkey=(id:string)=>PRE+id;
const upd=(f:(a:PMeta[])=>PMeta[])=>idbUpdate<PMeta[]>(IDX,a=>f(a||[]));
export const listPlans=async()=>((await idbGet<PMeta[]>(IDX))||[]).filter(m=>m&&m.id);
/** Null = there is no such plan. Throws when it could not be read, or was made by a newer version ("newer"). */
export async function loadPlan(id:string):Promise<Plan|null>{const raw=await idbGet<unknown>(pkey(id));if(raw===undefined)return null;const p=fixPlan(raw);if(!p)throw new Error('damaged');return dropUnused(p)}
export async function savePlan(id:string,p:Plan){await idbSet(pkey(id),p);const now=Date.now();await upd(a=>{const old=a.find(x=>x.id===id);return[{id,title:p.title.trim()||'Untitled plan',info:planInfo(p),updated:now,created:old?.created||now},...a.filter(x=>x.id!==id)]})}
export const newPlanId=()=>'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
export async function createPlan(p:Plan){const id=newPlanId();await savePlan(id,p);return id}
export async function renamePlan(id:string,title:string){const p=await loadPlan(id);if(!p)throw new Error('missing');await idbSet(pkey(id),{...p,title});await upd(a=>a.map(x=>x.id===id?{...x,title,updated:Date.now()}:x))}
/** A true copy: new ids for tasks and lines, with their links kept inside the copy. */
export function clonePlan(p:Plan,title:string):Plan{const m=new Map(p.tasks.map(t=>[t.id,uid('t')]));return{...p,title,tasks:p.tasks.map(t=>({...t,id:m.get(t.id)!,subs:t.subs.map(s=>({...s,id:uid('s')}))})),blocks:copyBlocks(p.blocks).map((b,i)=>p.blocks[i].task?{...b,task:m.get(p.blocks[i].task!)}:b)}}
export async function duplicatePlan(id:string){const p=await loadPlan(id);return p?createPlan(clonePlan(p,p.title+' copy')):null}
export async function deletePlan(id:string){await idbDel(pkey(id));await upd(a=>a.filter(x=>x.id!==id))}
/** The id to restore a plan under. A new Inbox may exist by now, and it must not be replaced. */
export const freeId=async(id:string)=>(await idbGet(pkey(id)))===undefined?id:newPlanId();
// ---- changes from outside the open plan
// If the plan is open in this tab, the change goes into it. If nobody has it open, it is written now. If another tab has it open,
// the change waits in a small queue that the other tab picks up at once, so two tabs never write over each other.
type Q={id:string;op:Op};
const live=new Map<string,(o:Op)=>void>();
export function attach(id:string,f:(o:Op)=>void){live.set(id,f);return()=>{if(live.get(id)===f)live.delete(id)}}
export const queued=async(id?:string)=>((await idbGet<Q[]>(QUEUE))||[]).filter(q=>q&&q.op&&(!id||q.id===id));
export const dropQueued=async(ks:string[])=>{if(ks.length)await idbUpdate<Q[]>(QUEUE,a=>(a||[]).filter(q=>!ks.includes(q.op.k)))};
export const onQueue=(f:()=>void)=>onRemote(QUEUE,f);
let line:Promise<unknown>=Promise.resolve();
/** Resolves when every change that was already on its way has been written. */
export const idle=()=>line.catch(()=>{});
export function runOp(id:string,op:Op):Promise<void>{const p=line.catch(()=>{}).then(async()=>{
  const l=live.get(id);if(l){l(op);return}
  const k='plan:'+id;if(!await acquire(k)){await idbUpdate<Q[]>(QUEUE,a=>[...(a||[]),{id,op}]);return}
  try{await settled();const now=live.get(id);if(now){now(op);return}
   const cur=await loadPlan(id)||(id===INBOX?inboxPlan():null);if(!cur)throw new Error('missing');const q=await queued(id);await savePlan(id,[...q.map(x=>x.op),op].reduce(applyOp,cur));await dropQueued(q.map(x=>x.op.k))}
  finally{void release(k,Promise.resolve())}});line=p;return p}
type Raw=Op extends infer O?O extends Op?Omit<O,'k'>:never:never;
export const op=(x:Raw)=>({...x,k:uid('q')}) as Op;
/** Opens a plan for editing, together with changes that were waiting for it. The Inbox always exists. */
export async function openPlan(id:string):Promise<{plan:Plan;ops:string[]}|null>{await idle();const p=await loadPlan(id)||(id===INBOX?inboxPlan():null);if(!p)return null;const q=await queued(id).catch(()=>[]);return{plan:q.map(x=>x.op).reduce(applyOp,p),ops:q.map(x=>x.op.k)}}
// ---- all plans together: Today and search
export type Loaded={id:string;plan:Plan;updated:number};
export async function readAll():Promise<{plans:Loaded[];bad:number}>{
 const[rows,idx,q]=await Promise.all([idbAll<unknown>(PRE),listPlans(),queued()]);const m=new Map(idx.map(x=>[x.id,x]));const plans:Loaded[]=[];let bad=0;
 for(const[k,v]of rows){const id=k.slice(PRE.length);try{const p=fixPlan(v);if(!p){bad++;continue}plans.push({id,plan:q.filter(x=>x.id===id).map(x=>x.op).reduce(applyOp,p),updated:m.get(id)?.updated||0})}catch{bad++}}
 for(const x of q)if(x.id===INBOX&&!plans.some(p=>p.id===INBOX))plans.push({id:INBOX,plan:q.filter(y=>y.id===INBOX).map(y=>y.op).reduce(applyOp,inboxPlan()),updated:Date.now()});
 return{plans:plans.sort((a,b)=>b.updated-a.updated),bad}}
export type Row={pid:string;plan:Plan;task:Task};
export type Agenda={over:Row[];today:Row[];soon:Row[];doing:Row[]};
/** Open tasks from every plan: overdue, due or planned for today, the next seven days, and work already started that has no date near. */
export function agenda(plans:Loaded[],now:string,until:string):Agenda{const a:Agenda={over:[],today:[],soon:[],doing:[]};
 for(const{id,plan}of plans)for(const task of plan.tasks){if(isDone(plan,task))continue;const r={pid:id,plan,task};const s=task.start,d=task.due;
  if(d&&d<now)a.over.push(r);else if(d===now||s&&s<=now&&(d?d>=now:s===now))a.today.push(r);else if(d&&d<=until||s&&s>now&&s<=until)a.soon.push(r);else if(colOf(plan,task).id!==plan.cols[0].id)a.doing.push(r)}
 const by=(x:Row,y:Row)=>(x.task.due||x.task.start||'9').localeCompare(y.task.due||y.task.start||'9')||y.task.prio-x.task.prio;a.over.sort(by);a.soon.sort(by);a.today.sort((x,y)=>y.task.prio-x.task.prio||by(x,y));a.doing.sort((x,y)=>y.task.prio-x.task.prio);return a}
export type Found={pid:string;plan:string;kind:'Plan'|'Note'|'Task';id:string;title:string;text:string;done?:boolean};
/** Every word must appear in the same line or task. */
export function findIn(plans:Loaded[],q:string,limit=60):Found[]{const w=q.toLowerCase().split(/\s+/).filter(Boolean);if(!w.length)return[];const all=(s:string)=>{const l=s.toLowerCase();return w.every(x=>l.includes(x))};const out:Found[]=[];
 const cut=(s:string)=>{const t=s.replace(/\s+/g,' ');const i=Math.max(0,t.toLowerCase().indexOf(w[0])-50);return(i?'… ':'')+t.slice(i,i+150)+(t.length>i+150?' …':'')};
 for(const{id,plan}of plans){const x={pid:id,plan:plan.title};if(all(plan.title))out.push({...x,kind:'Plan',id:'',title:plan.title,text:planInfo(plan)});
  plan.tasks.forEach(t=>{const s=[t.title,t.tags.map(g=>'#'+g).join(' '),t.note,...t.subs.map(b=>b.text)].join(' ');if(all(s))out.push({...x,kind:'Task',id:t.id,title:t.title||'Untitled task',text:cut([t.note,...t.subs.map(b=>b.text)].join(' ')),done:isDone(plan,t)})});
  plan.blocks.forEach((b:Block)=>{if(!b.task&&all(b.text))out.push({...x,kind:'Note',id:b.id,title:cut(b.text),text:''})})}
 return out.slice(0,limit)}
export async function searchPlans(q:string,limit=8):Promise<Found[]>{return findIn((await readAll()).plans,q,60).filter(f=>f.kind!=='Plan').slice(0,limit)}
export const foundHref=(f:Found)=>`/planner/${f.pid}`+(f.kind==='Task'?'?task='+f.id:f.kind==='Note'?'?block='+f.id:'');
// ---- the project file (.json): the plan with its pictures inside
export async function planFile(p:Plan):Promise<string>{const images:Record<string,string>={};for(const[k,b]of Object.entries(p.images)){const u=new Uint8Array(await new Response(b).arrayBuffer());let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode(...u.subarray(i,i+0x8000));images[k]=`data:${b.type};base64,${btoa(s)}`}
 return JSON.stringify({kind:'amelio-plan',v:1,plan:{...p,images:{}},images})}
type PlanFile={plan?:unknown;images?:Record<string,unknown>};
/** Reads a project file. Throws a sentence that can be shown as it is. */
export function planFromFile(j:PlanFile):Plan{
 const images:Record<string,Blob>={};for(const[k,u]of Object.entries(j.images||{})){const m=typeof u==='string'?u.match(/^data:(image\/[\w.+-]+);base64,([A-Za-z0-9+/=]*)$/):null;if(m)images[k]=new Blob([Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))],{type:m[1]})}
 let p:Plan|null;try{p=fixPlan({...(j.plan as object),images})}catch{throw new Error('This plan was made by a newer version of the Atlas, so it was not imported.')}
 if(!p)throw new Error('That looks like a plan, but it is damaged, so it was not imported.');return clonePlan(p,p.title)}
export async function adoptPlan(j:PlanFile,name:(t:unknown)=>string):Promise<{id:string;title:string}>{const p=planFromFile(j);const title=name(p.title);return{id:await createPlan({...p,title}),title}}
