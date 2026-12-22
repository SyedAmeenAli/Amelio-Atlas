// Planner: the shape of a plan and every change that can be made to it. Pure functions only: no storage, no React.
// Notes, the task list, the board, the calendar and the timeline are five views of this one record.
import {isDay} from './plannerDates';
export type BT='p'|'h1'|'h2'|'h3'|'check'|'ul'|'ol'|'quote'|'callout'|'code'|'hr'|'image'|'link';
/** One piece of a note. `task` ties a checklist item to a task; `hint` is the prompt a template shows while the line is empty. */
export type Block={id:string;t:BT;text:string;hint?:string;done?:boolean;task?:string;depth?:number;url?:string;img?:string};
export type Prio=0|1|2|3;
export type Sub={id:string;text:string;done:boolean};
export type PLink={uid:string;title:string;studio:string;open:string};
export type Task={id:string;title:string;note:string;status:string;prev?:string;prio:Prio;start?:string;due?:string;est?:number;tags:string[];subs:Sub[];link?:PLink;created:number;doneAt?:number};
export type Col={id:string;name:string;done?:boolean};
export type Plan={v:1;title:string;blocks:Block[];tasks:Task[];cols:Col[];images:Record<string,Blob>;tpl?:string};
export const INBOX='inbox';
export const PRIO=['None','Low','Medium','High'] as const;
export const BLOCK_NAME:Record<BT,string>={p:'Text',h1:'Heading 1',h2:'Heading 2',h3:'Heading 3',check:'Checklist',ul:'Bullet list',ol:'Numbered list',quote:'Quote',callout:'Callout',code:'Code',hr:'Divider',image:'Image',link:'Link'};
const TYPES=Object.keys(BLOCK_NAME) as BT[];
export const isList=(t:BT)=>t==='ul'||t==='ol'||t==='check';
/** Types that may hold more than one line. */
export const isMulti=(t:BT)=>t==='p'||t==='quote'||t==='callout'||t==='code';
export const hasText=(t:BT)=>t!=='hr'&&t!=='image'&&t!=='link';
let n=0;export const uid=(p:string)=>p+Date.now().toString(36)+(n++%1296).toString(36)+Math.random().toString(36).slice(2,6);
export const baseCols=():Col[]=>[{id:'todo',name:'To do'},{id:'doing',name:'Doing'},{id:'review',name:'Review'},{id:'done',name:'Done',done:true}];
export const blk=(t:BT,text='',x:Partial<Block>={}):Block=>({id:uid('b'),t,text,...x});
export const blankPlan=(title='Untitled plan'):Plan=>({v:1,title,blocks:[blk('p')],tasks:[],cols:baseCols(),images:{}});
export const inboxPlan=():Plan=>({...blankPlan('Inbox'),blocks:[]});
export const mkTask=(p:Plan,x:Partial<Task>):Task=>({id:uid('t'),title:'',note:'',status:p.cols[0].id,prio:0,tags:[],subs:[],created:Date.now(),...x});
// ---- reading odd or older data: keep everything usable, never crash, never lose the text
const str=(v:unknown)=>typeof v==='string'?v:typeof v==='number'?String(v):'';
const obj=(v:unknown):Record<string,unknown>=>v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};
const arr=(v:unknown):unknown[]=>Array.isArray(v)?v:[];
const num=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)?v:undefined;
const isBlob=(v:unknown)=>/^\[object (Blob|File)\]$/.test(Object.prototype.toString.call(v));
/** Only addresses that are safe to open: web, mail and pages of the Atlas itself. */
export function safeUrl(u:unknown):string{const s=str(u).trim();if(/^#\/[^\s]*$/.test(s))return s;try{const x=new URL(/^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(s)?'https://'+s:s);return['http:','https:','mailto:'].includes(x.protocol)?x.href:''}catch{return''}}
/** Turns whatever was stored into a plan. Returns null when it is not a plan at all. */
export function fixPlan(x:unknown):Plan|null{
 const o=obj(x);if(!Array.isArray(o.blocks)&&!Array.isArray(o.tasks))return null;
 if((num(o.v)??1)>1)throw new Error('newer');
 const seen=new Set<string>();const id=(v:unknown,p:string)=>{let s=str(v);if(!s||seen.has(s))s=uid(p);seen.add(s);return s};
 let cols:Col[]=arr(o.cols).map(obj).filter(c=>str(c.name).trim()||str(c.id)).map(c=>({id:id(c.id,'c'),name:str(c.name).trim()||'Column',...(c.done?{done:true}:{})}));
 if(cols.length<2)cols=baseCols();if(!cols.some(c=>c.done))cols=cols.map((c,i)=>i===cols.length-1?{...c,done:true}:c);if(cols.every(c=>c.done))cols=cols.map((c,i)=>i?c:{id:c.id,name:c.name});
 const has=new Set(cols.map(c=>c.id));
 const tasks:Task[]=arr(o.tasks).map(obj).filter(t=>Object.keys(t).length).map(t=>{const status=has.has(str(t.status))?str(t.status):cols[0].id;const l=obj(t.link);const open=str(l.open);const est=num(t.est);const p=num(t.prio);
  return{id:id(t.id,'t'),title:str(t.title),note:str(t.note),status,...(has.has(str(t.prev))?{prev:str(t.prev)}:{}),prio:(p!==undefined&&p>=0&&p<=3?Math.round(p):0) as Prio,...(isDay(t.start)?{start:t.start}:{}),...(isDay(t.due)?{due:t.due}:{}),...(est&&est>0?{est:Math.round(est)}:{}),
   tags:[...new Set(arr(t.tags).map(str).filter(Boolean))],subs:arr(t.subs).map(obj).map(s=>({id:id(s.id,'s'),text:str(s.text),done:!!s.done})),...(/^\/\w/.test(open)?{link:{uid:str(l.uid),title:str(l.title)||'Project',studio:str(l.studio),open}}:{}),created:num(t.created)??0,...(num(t.doneAt)?{doneAt:num(t.doneAt)}:{})}});
 const known=new Set(tasks.map(t=>t.id));const used=new Set<string>();const images:Record<string,Blob>={};for(const[k,v]of Object.entries(obj(o.images)))if(isBlob(v))images[k]=v as Blob;
 const blocks:Block[]=arr(o.blocks).map(obj).filter(b=>Object.keys(b).length).map(b=>{const t=(TYPES.includes(b.t as BT)?b.t:'p') as BT;const d=num(b.depth);const link=str(b.task);const ok=t==='check'&&known.has(link)&&!used.has(link);if(ok)used.add(link);
  return{id:id(b.id,'b'),t,text:str(b.text),...(str(b.hint)?{hint:str(b.hint)}:{}),...(t==='check'?{done:!!b.done}:{}),...(ok?{task:link}:{}),...(isList(t)&&d&&d>0?{depth:Math.min(3,Math.round(d))}:{}),...(t==='link'?{url:safeUrl(b.url)}:{}),...(t==='image'?{img:str(b.img)}:{})}});
 return{v:1,title:str(o.title)||'Untitled plan',blocks,tasks,cols,images,...(str(o.tpl)?{tpl:str(o.tpl)}:{})}}
// ---- tasks
export const colOf=(p:Plan,t:Task)=>p.cols.find(c=>c.id===t.status)||p.cols[0];
export const isDone=(p:Plan,t:Task)=>!!colOf(p,t).done;
const doneCol=(p:Plan)=>p.cols.find(c=>c.done)||p.cols[p.cols.length-1];const openCol=(p:Plan)=>p.cols.find(c=>!c.done)||p.cols[0];
const place=(p:Plan,t:Task,status:string):Task=>{const was=isDone(p,t),now=!!p.cols.find(c=>c.id===status)?.done;const{doneAt,prev,...rest}=t;return{...rest,status,...(now?{doneAt:was&&doneAt?doneAt:Date.now(),prev:was?prev:t.status}:{})}};
const swap=<T extends {id:string}>(a:T[],id:string,f:(x:T)=>T)=>a.map(x=>x.id===id?f(x):x);
/** Changes a task. The checklist item it came from follows along. */
export function patchTask(p:Plan,id:string,x:Partial<Omit<Task,'id'>>):Plan{
 const t=p.tasks.find(k=>k.id===id);if(!t)return p;let u:Task={...t,...x,status:t.status};if(x.status&&x.status!==t.status&&p.cols.some(c=>c.id===x.status))u=place(p,u,x.status);
 (Object.keys(u) as (keyof Task)[]).forEach(k=>{if(u[k]===undefined)delete u[k]});
 const d=isDone(p,u);return{...p,tasks:swap(p.tasks,id,()=>u),blocks:p.blocks.some(b=>b.task===id&&(b.text!==u.title||!!b.done!==d))?p.blocks.map(b=>b.task===id?{...b,text:u.title,done:d}:b):p.blocks}}
/** Ticks a task off, or puts it back in the column it came from. */
export function setDone(p:Plan,id:string,on:boolean):Plan{const t=p.tasks.find(k=>k.id===id);if(!t||isDone(p,t)===on)return p;const back=p.cols.find(c=>c.id===t.prev&&!c.done)||openCol(p);return patchTask(p,id,{status:on?doneCol(p).id:back.id})}
export const addTask=(p:Plan,t:Task):Plan=>p.tasks.some(k=>k.id===t.id)?p:{...p,tasks:[...p.tasks,t]};
export const removeTask=(p:Plan,id:string):Plan=>({...p,tasks:p.tasks.filter(t=>t.id!==id),blocks:p.blocks.map(b=>{if(b.task!==id)return b;const{task:_,...r}=b;void _;return r})});
/** Moves a card to a column, before another card or to the end. */
export function moveTask(p:Plan,id:string,col:string,before?:string|null):Plan{
 if(before===id)return p;const q=patchTask(p,id,{status:col});const t=q.tasks.find(k=>k.id===id);if(!t)return p;const rest=q.tasks.filter(k=>k.id!==id);
 let i=before?rest.findIndex(k=>k.id===before):-1;if(i<0){i=rest.length;for(let j=rest.length-1;j>=0;j--)if(rest[j].status===col){i=j+1;break}}
 const tasks=[...rest.slice(0,i),t,...rest.slice(i)];return tasks.every((k,j)=>k===p.tasks[j])?p:{...q,tasks}}
/** Moves a card up or down inside its own column. */
export function nudgeTask(p:Plan,id:string,d:-1|1):Plan{const t=p.tasks.find(k=>k.id===id);if(!t)return p;const c=p.tasks.filter(k=>k.status===t.status);const i=c.findIndex(k=>k.id===id);if(i+d<0||i+d>=c.length)return p;return moveTask(p,id,t.status,d<0?c[i-1].id:c[i+2]?.id)}
// ---- columns: there is always at least one that counts as done and one that does not
export const addCol=(p:Plan,name:string):Plan=>{const i=p.cols.findIndex(c=>c.done);const c:Col={id:uid('c'),name};return{...p,cols:i<0?[...p.cols,c]:[...p.cols.slice(0,i),c,...p.cols.slice(i)]}};
export const renameCol=(p:Plan,id:string,name:string):Plan=>({...p,cols:swap(p.cols,id,c=>({...c,name}))});
export function shiftCol(p:Plan,id:string,d:-1|1):Plan{const i=p.cols.findIndex(c=>c.id===id),j=i+d;if(i<0||j<0||j>=p.cols.length)return p;const cols=[...p.cols];[cols[i],cols[j]]=[cols[j],cols[i]];return{...p,cols}}
const syncDone=(p:Plan):Plan=>{const m=new Map(p.tasks.map(t=>[t.id,isDone(p,t)]));return{...p,tasks:p.tasks.map(t=>{const d=m.get(t.id);if(d&&!t.doneAt)return{...t,doneAt:Date.now()};if(!d&&t.doneAt){const{doneAt:_,...r}=t;void _;return r}return t}),blocks:p.blocks.map(b=>b.task&&!!b.done!==m.get(b.task)?{...b,done:!!m.get(b.task)}:b)}};
export const canToggleDone=(p:Plan,id:string)=>{const c=p.cols.find(k=>k.id===id);return!!c&&p.cols.some(k=>k.id!==id&&!!k.done===!!c.done)};
export const toggleDoneCol=(p:Plan,id:string):Plan=>canToggleDone(p,id)?syncDone({...p,cols:swap(p.cols,id,c=>c.done?{id:c.id,name:c.name}:{...c,done:true})}):p;
export const canDropCol=(p:Plan,id:string)=>p.cols.length>2&&canToggleDone(p,id);
/** Deletes a column. Its cards move to the column next to it. */
export function dropCol(p:Plan,id:string):Plan{if(!canDropCol(p,id))return p;const i=p.cols.findIndex(c=>c.id===id);const same=p.cols.filter(c=>c.id!==id&&!!c.done===!!p.cols[i].done);const to=(same.filter(c=>p.cols.indexOf(c)<i).pop()||same[0]).id;return syncDone({...p,cols:p.cols.filter(c=>c.id!==id),tasks:p.tasks.map(t=>{const u=t.status===id?{...t,status:to}:t;if(u.prev!==id)return u;const{prev:_,...r}=u;void _;return r})})}
// ---- note blocks
export function patchBlock(p:Plan,id:string,x:Partial<Omit<Block,'id'>>):Plan{
 const b=p.blocks.find(k=>k.id===id);if(!b)return p;
 if(b.task&&x.t&&x.t!=='check')x={...x,task:undefined};
 const u:Block={...b,...x};if(u.t!=='check'){delete u.done;delete u.task}else u.done=!!u.done;if(!isList(u.t))delete u.depth;(Object.keys(u) as (keyof Block)[]).forEach(k=>{if(u[k]===undefined)delete u[k]});
 let q:Plan={...p,blocks:swap(p.blocks,id,()=>u)};
 if(u.task){if(x.text!==undefined&&x.text!==b.text)q=patchTask(q,u.task,{title:x.text});if(x.done!==undefined)q=setDone(q,u.task,x.done)}
 return q}
export const insertBlocks=(p:Plan,at:number,bs:Block[]):Plan=>({...p,blocks:[...p.blocks.slice(0,at),...bs,...p.blocks.slice(at)]});
/** Removes blocks. A task made from a checklist item stays in the task list. */
export const removeBlocks=(p:Plan,ids:string[]):Plan=>{const s=new Set(ids);return{...p,blocks:p.blocks.filter(b=>!s.has(b.id))}};
/** Moves blocks a..b (inclusive) so that they start before position `to` (counted before the move). */
export function moveBlocks(p:Plan,a:number,b:number,to:number):Plan{if(a<0||b>=p.blocks.length||a>b||to>=a&&to<=b+1||to<0||to>p.blocks.length)return p;const cut=p.blocks.slice(a,b+1);const rest=[...p.blocks.slice(0,a),...p.blocks.slice(b+1)];const i=to>b?to-cut.length:to;return{...p,blocks:[...rest.slice(0,i),...cut,...rest.slice(i)]}}
/** A copy with new ids. Copies of a linked checklist item are not linked: one task has one line. */
export const copyBlocks=(bs:Block[]):Block[]=>bs.map(({task:_,...b})=>{void _;return{...b,id:uid('b')}});
/** Turns a checklist item (or any line of text) into a task that stays linked to it. */
export function toTask(p:Plan,id:string,x:Partial<Task>={}):Plan{const b=p.blocks.find(k=>k.id===id);if(!b||b.task||!hasText(b.t)||!b.text.trim())return p;const t=mkTask(p,{title:b.text.replace(/\s*\n\s*/g,' '),...x});
 const q=addTask({...p,blocks:swap(p.blocks,id,k=>{const{hint:_,...r}=k;void _;return{...r,t:'check' as BT,text:t.title,done:!!k.done,task:t.id}})},t);return b.done?setDone(q,t.id,true):q}
export const unlink=(p:Plan,id:string):Plan=>({...p,blocks:swap(p.blocks,id,b=>{const{task:_,...r}=b;void _;return r})});
/** The number shown before a numbered item, counted per level. */
export function numbers(bs:Block[]):number[]{const c=[0,0,0,0];return bs.map(b=>{if(!isList(b.t)){c.fill(0);return 0}const d=b.depth||0;c.fill(0,d+1);if(b.t!=='ol'){c[d]=0;return 0}return++c[d]})}
/** Pictures no block uses any more. They are dropped when the plan is opened again, not while Undo could still need them. */
export function dropUnused(p:Plan):Plan{const used=new Set(p.blocks.map(b=>b.img).filter(Boolean));const keep=Object.entries(p.images).filter(([k])=>used.has(k));return keep.length===Object.keys(p.images).length?p:{...p,images:Object.fromEntries(keep)}}
// ---- changes that can arrive from outside the open plan (quick capture, the Today list, another tab). Safe to apply twice.
export type Op={k:string;op:'add';task:Task}|{k:string;op:'blocks';blocks:Block[]}|{k:string;op:'done';id:string;on:boolean}|{k:string;op:'patch';id:string;x:Partial<Omit<Task,'id'>>};
export function applyOp(p:Plan,o:Op):Plan{
 if(o.op==='add')return addTask(p,p.cols.some(c=>c.id===o.task.status)?o.task:{...o.task,status:p.cols[0].id});
 if(o.op==='blocks'){const add=o.blocks.filter(b=>!p.blocks.some(k=>k.id===b.id));if(!add.length)return p;const last=p.blocks[p.blocks.length-1];const base=last&&last.t==='p'&&!last.text&&!last.hint?p.blocks.slice(0,-1):p.blocks;return{...p,blocks:[...base,...add]}}
 return o.op==='done'?setDone(p,o.id,o.on):patchTask(p,o.id,o.x)}
/** One line about the plan for lists: how far along it is. */
export function planInfo(p:Plan):string{const d=p.tasks.filter(t=>isDone(p,t)).length;const w=p.blocks.filter(b=>b.text.trim()).length;return p.tasks.length?`${d} of ${p.tasks.length} task${p.tasks.length===1?'':'s'} done`:w?`Notes, ${w} line${w===1?'':'s'}`:'Empty'}
