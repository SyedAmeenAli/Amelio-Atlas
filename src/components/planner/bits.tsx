import React,{ReactNode,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import Icon from '../Icons';
import {Col,PLink,PRIO,Plan,Prio,Task,isDone} from '../../lib/planner';
import {diffDays,nearDay,showDay,showEst} from '../../lib/plannerDates';
import {HItem,listAll} from '../../lib/projectsHub';
// Small parts used by several Planner views.
export type Item={label:string;note?:string;icon?:string;run:()=>void;on?:boolean;danger?:boolean;off?:boolean}|'-'|{head:string};
/** A button with a menu: arrow keys move, Escape closes and gives the focus back. */
export function Menu({label,items,children,cls='n9-icon',side='right',tab,btn}:{label:string;items:Item[]|(()=>Item[]);children:ReactNode;cls?:string;side?:'left'|'right';tab?:number;btn?:React.ButtonHTMLAttributes<HTMLButtonElement>&Record<`data-${string}`,string>}){
 const[open,setOpen]=useState(false);const[up,setUp]=useState(false);const box=useRef<HTMLSpanElement>(null),pop=useRef<HTMLSpanElement>(null);const list=open?(typeof items==='function'?items():items):[];
 const close=(back=true)=>{setOpen(false);if(back)box.current?.querySelector('button')?.focus()};
 useLayoutEffect(()=>{if(!open||!pop.current)return;const r=pop.current.getBoundingClientRect();setUp(r.bottom>innerHeight-8&&r.top>r.height);pop.current.querySelector<HTMLElement>('[role^=menuitem]:not(:disabled)')?.focus({preventScroll:true})},[open]);
 useEffect(()=>{if(!open)return;const f=(e:PointerEvent)=>{if(!box.current?.contains(e.target as Node))setOpen(false)};window.addEventListener('pointerdown',f);return()=>window.removeEventListener('pointerdown',f)},[open]);
 const key=(e:React.KeyboardEvent)=>{if(!open)return;const b=[...pop.current!.querySelectorAll<HTMLElement>('[role^=menuitem]:not(:disabled)')];const i=b.indexOf(document.activeElement as HTMLElement);const go=(n:number)=>{e.preventDefault();e.stopPropagation();b[(n+b.length)%b.length]?.focus()};
  if(e.key==='ArrowDown')go(i+1);else if(e.key==='ArrowUp')go(i-1);else if(e.key==='Home')go(0);else if(e.key==='End')go(-1);else if(e.key==='Escape'){e.stopPropagation();e.preventDefault();close()}else if(e.key==='Tab')setOpen(false);else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey){const n=b.findIndex((x,j)=>j>i&&x.textContent!.trim().toLowerCase().startsWith(e.key.toLowerCase()));const m=n<0?b.findIndex(x=>x.textContent!.trim().toLowerCase().startsWith(e.key.toLowerCase())):n;if(m>=0)go(m);else e.stopPropagation()}};
 return <span className="pl-mw" ref={box} onKeyDown={key}><button type="button" tabIndex={tab} {...btn} className={cls} aria-label={label} title={cls.includes('n9-icon')?label:undefined} aria-haspopup="menu" aria-expanded={open} onClick={()=>setOpen(!open)}>{children}</button>
  {open&&<span className={'n9-menu pl-menu '+side+(up?' up':'')} role="menu" aria-label={label} ref={pop}>{list.map((x,i)=>x==='-'?<hr key={i}/>:'head' in x?<span key={i} className="pl-mh" role="presentation">{x.head}</span>:<button type="button" key={i} role={x.on===undefined?'menuitem':'menuitemradio'} aria-checked={x.on} disabled={x.off} className={x.danger?'dng':undefined} onClick={()=>{close();x.run()}}>{x.icon&&<Icon n={x.icon} s={15}/>}<span>{x.label}{x.note&&<small>{x.note}</small>}</span>{x.on&&<Icon n="check" s={14}/>}</button>)}</span>}</span>}
/** A text area that is always as tall as its text. */
export const Grow=React.forwardRef<HTMLTextAreaElement,React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function Grow(p,out){
 const r=useRef<HTMLTextAreaElement|null>(null);
 useLayoutEffect(()=>{if(SIZED)return;const e=r.current;if(!e)return;const f=()=>{e.style.height='auto';e.style.height=e.scrollHeight+'px'};f();window.addEventListener('resize',f);return()=>window.removeEventListener('resize',f)},[p.value]);
 return <textarea rows={1} {...p} ref={e=>{r.current=e;if(typeof out==='function')out(e);else if(out)out.current=e}}/>});
const SIZED=typeof CSS!=='undefined'&&!!CSS.supports?.('field-sizing','content');
export function useBlob(b:Blob|undefined){const[u,set]=useState('');useEffect(()=>{if(!b){set('');return}const x=URL.createObjectURL(b);set(x);return()=>URL.revokeObjectURL(x)},[b]);return u}
export function PrioTag({p}:{p:Prio}){return p?<span className={'pl-prio p'+p}><i aria-hidden="true"><b/><b/><b/></i>{PRIO[p]}<span className="sr">{' '}priority</span></span>:null}
/** The date of a task in words. Late is said in words too, not only in colour. */
export function When({t,done,now}:{t:Task;done:boolean;now:string}){
 if(t.due){const late=!done&&t.due<now;const n=diffDays(t.due,now);return <span className={'pl-when'+(late?' late':!done&&t.due===now?' now':'')}>{late?<><Icon n="warn" s={13}/>Overdue {n===1?'since yesterday':`${n} days`}, {showDay(t.due,now)}</>:<><span className="sr">Due </span>{t.start&&t.start<=t.due&&t.start!==t.due&&!done?`${showDay(t.start,now)} to `:''}{nearDay(t.due,now)}</>}</span>}
 return t.start?<span className="pl-when">Starts {nearDay(t.start,now)}</span>:null}
export function Meta({t,done,now,tags=true}:{t:Task;done:boolean;now:string;tags?:boolean}){const n=t.subs.filter(s=>s.done).length;
 return <span className="pl-meta"><When t={t} done={done} now={now}/>{!done&&<PrioTag p={t.prio}/>}{t.est?<span className="pl-m">{showEst(t.est)}</span>:null}{t.subs.length?<span className="pl-m"><Icon n="check" s={12}/><span className="sr">Steps done: </span>{n}/{t.subs.length}</span>:null}{t.link&&<span className="pl-m lk"><Icon n="projects" s={12}/>{t.link.title}</span>}{tags&&t.tags.map(x=><span key={x} className="pl-m">#{x}</span>)}</span>}
export function Tick({on,label,set}:{on:boolean;label:string;set:(v:boolean)=>void}){return <input type="checkbox" className="pl-tick" checked={on} aria-label={label} onChange={e=>set(e.target.checked)}/>}
export function TaskRow({t,done,now,onTick,onOpen,where,href,children,id}:{t:Task;done:boolean;now:string;onTick:(v:boolean)=>void;onOpen?:()=>void;where?:string;href?:string;children?:ReactNode;id?:string}){
 const name=t.title.trim()||'Untitled task';const body=<><b>{name}</b><Meta t={t} done={done} now={now}/>{where&&<span className="pl-where">{where}</span>}</>;
 return <li className={'pl-row'+(done?' done':'')} data-task={id}><Tick on={done} label={(done?'Reopen ':'Finish ')+name} set={onTick}/>{href?<a className="pl-rb" href={href}>{body}</a>:<button type="button" className="pl-rb" onClick={onOpen}>{body}</button>}{children}</li>}
// ---- choosing one of the user's real projects
const CLASH=new Set(['Plan']);
let cache:{t:number;p:Promise<HItem[]>}|null=null;
/** Every saved project, read again at most every few seconds. */
export const projects=(fresh=false)=>{if(!cache||fresh||Date.now()-cache.t>4000)cache={t:Date.now(),p:listAll().then(r=>r.items)};return cache.p};
export function useProjects(){const[l,set]=useState<HItem[]|null>(null);useEffect(()=>{let on=true;const f=()=>void projects().then(x=>on&&set(x),()=>on&&set([]));f();return()=>{on=false}},[]);return l}
export function LinkPick({v,set,self}:{v?:PLink;set:(l:PLink|undefined)=>void;self:string}){
 const all=useProjects();const[open,setOpen]=useState(false);const[q,setQ]=useState('');const live=v&&all?.find(x=>x.uid===v.uid);
 const list=useMemo(()=>(all||[]).filter(x=>x.uid!=='Plan:'+self).filter(x=>(x.title+' '+x.studio).toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>+CLASH.has(a.studio)-+CLASH.has(b.studio)||b.updated-a.updated),[all,q,self]);
 if(v&&!open)return <div className="pl-link"><Icon n="projects" s={16}/><span><b>{live?.title||v.title}</b><small>{all&&!live?'Not in this browser. It may be in Trash.':v.studio}</small></span>{(!all||live)&&<a className="n9-btn sm" href={'#'+v.open}>Open</a>}<button type="button" className="n9-btn sm" onClick={()=>setOpen(true)}>Change</button><button type="button" className="n9-icon" aria-label="Remove the project link" onClick={()=>set(undefined)}><Icon n="close" s={14}/></button></div>;
 if(!open)return <button type="button" className="n9-btn sm" onClick={()=>setOpen(true)}><Icon n="projects" s={14}/>Link a project</button>;
 return <div className="pl-pick"><div className="pl-pickh"><input className="n9-in" type="search" autoFocus aria-label="Find a project" placeholder="Find a project by name or studio" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setOpen(false)}}}/><button type="button" className="n9-btn sm" onClick={()=>setOpen(false)}>Cancel</button></div>
  {all===null?<p className="n9-note">Loading…</p>:!list.length?<p className="n9-note">{all.length?'No project matches.':'You have no projects yet. Make one in any studio and it appears here.'}</p>:<ul>{list.slice(0,40).map(x=><li key={x.uid}><button type="button" onClick={()=>{set({uid:x.uid,title:x.title,studio:x.studio,open:x.open});setOpen(false);setQ('')}}><b>{x.title||'Untitled'}</b><small>{x.studio}, {x.sub}</small></button></li>)}</ul>}</div>}
// ---- filters shared by the list, the board and the calendar
export type Filter={q:string;status:string;prio:string;tag:string;due:string;link:string};
export const NOFILTER:Filter={q:'',status:'',prio:'',tag:'',due:'',link:''};
export const filtering=(f:Filter)=>Object.values(f).some(Boolean);
export function passes(p:Plan,t:Task,f:Filter,now:string,week:string):boolean{
 const done=isDone(p,t);if(f.q&&!f.q.toLowerCase().split(/\s+/).every(w=>[t.title,t.note,...t.tags.map(x=>'#'+x),...t.subs.map(s=>s.text),t.link?.title||''].join(' ').toLowerCase().includes(w)))return false;
 if(f.status==='open'?done:f.status&&t.status!==f.status)return false;if(f.prio&&t.prio!==+f.prio)return false;if(f.tag&&!t.tags.includes(f.tag))return false;if(f.link&&t.link?.uid!==f.link)return false;
 if(f.due==='late')return !done&&!!t.due&&t.due<now;if(f.due==='today')return t.due===now;if(f.due==='week')return !!t.due&&t.due>=now&&t.due<=week;if(f.due==='none')return !t.due&&!t.start;return true}
export function Filters({p,f,set,status=true}:{p:Plan;f:Filter;set:(f:Filter)=>void;status?:boolean}){
 const tags=[...new Set(p.tasks.flatMap(t=>t.tags))].sort((a,b)=>a.localeCompare(b));const links=[...new Map(p.tasks.filter(t=>t.link).map(t=>[t.link!.uid,t.link!.title])).entries()];
 const S=(l:string,k:keyof Filter,o:[string,string][])=><select className={'n9-in pl-sel'+(f[k]?' on':'')} aria-label={l} value={f[k]} onChange={e=>set({...f,[k]:e.target.value})}><option value="">{l}</option>{o.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select>;
 return <div className="pl-filt" role="group" aria-label="Filters"><input className="n9-in pl-fq" type="search" aria-label="Find in tasks" placeholder="Find in tasks" value={f.q} onChange={e=>set({...f,q:e.target.value})}/>
  {status&&S('Any status','status',[['open','Not done'],...p.cols.map((c:Col)=>[c.id,c.name] as [string,string])])}{S('Any date','due',[['late','Overdue'],['today','Due today'],['week','Next 7 days'],['none','No date']])}{S('Any priority','prio',[['3','High'],['2','Medium'],['1','Low']])}
  {!!tags.length&&S('Any tag','tag',tags.map(t=>[t,'#'+t]))}{!!links.length&&S('Any project','link',links)}{filtering(f)&&<button type="button" className="n9-btn sm" onClick={()=>set(NOFILTER)}>Clear filters</button>}</div>}
