import {ReactNode,useRef,useState} from 'react';
import Icon from '../Icons';
import {Plan,Task,mkTask} from '../../lib/planner';
import {Quick,parseQuick,showDay} from '../../lib/plannerDates';
// One line that becomes a task. What it understood is shown as chips before anything is saved, and each chip can be switched off.
export function useQuick(now:string){const[text,setText]=useState('');const[off,setOff]=useState<string[]>([]);const[picks,setPicks]=useState<Record<string,string>>({});const q=parseQuick(text,now,off,picks);
 return{text,q,setText:(s:string)=>{setText(s);if(!s.trim()){setOff([]);setPicks({})}},drop:(k:string)=>setOff(o=>[...o,k]),pick:(k:string,d:string)=>setPicks(p=>({...p,[k]:d})),clear:()=>{setText('');setOff([]);setPicks({})}}}
export type QuickState=ReturnType<typeof useQuick>;
export const quickTask=(p:Plan,q:Quick,x:Partial<Task>={}):Task=>mkTask(p,{title:q.title,prio:q.prio,tags:q.tags,...x,...(q.due?{due:q.due}:{}),...(q.start?{start:q.start}:{}),...(q.est?{est:q.est}:{})});
const ICON={due:'boards',start:'arrow',range:'arrow',prio:'trends',tag:'tag',est:'reset'} as const;
/** `back` gives the focus back to the text after a chip was used, so Enter still saves. */
export function Chips({s,extra,back}:{s:QuickState;extra?:ReactNode;back:()=>void}){const{q}=s;
 return <div className="pl-chips" role="group" aria-label="Understood so far" aria-live="polite" onClick={back}>{q.chips.map(c=><button type="button" key={c.key+c.src} className="pl-chip" title={`Keep “${c.src}” as plain text instead`} aria-label={`${c.label}. Select to keep “${c.src}” as plain text instead`} onClick={()=>s.drop(c.key)}><Icon n={ICON[c.kind]} s={13}/>{c.label}<Icon n="close" s={12}/></button>)}
  {q.ask&&<span className="pl-ask"><span>“{q.ask.src}” is</span>{q.ask.options.map(o=><button type="button" key={o.day} className="pl-chip" onClick={()=>s.pick(q.ask!.key,o.day)}>{o.label}</button>)}<button type="button" className="pl-chip" onClick={()=>s.drop(q.ask!.key)}>not a date</button></span>}{extra}</div>}
export default function QuickAdd({plan,now,onAdd,preset,onClose,auto,label='Add a task',ph='Add a task: Logo sketches fri !high #brand 2h',children}:{plan:Plan;now:string;onAdd:(t:Task)=>void|Promise<unknown>;preset?:Partial<Task>;onClose?:()=>void;auto?:boolean;label?:string;ph?:string;children?:ReactNode}){
 const s=useQuick(now);const inp=useRef<HTMLInputElement>(null);const[busy,setBusy]=useState(false);
 const go=async()=>{if(busy||!s.q.title)return;const t=quickTask(plan,s.q,preset);if(t.start&&t.due&&t.start>t.due)delete t.start;setBusy(true);try{await onAdd(t);s.clear()}catch{/* the caller says why; the words stay here */}finally{setBusy(false)}};
 return <form className="pl-quick" onSubmit={e=>{e.preventDefault();void go()}}><div className="pl-ql"><Icon n="plus" s={18}/><input ref={inp} className="pl-qi" aria-label={label} data-own-undo="1" autoFocus={auto} placeholder={ph} value={s.text} maxLength={300} onChange={e=>s.setText(e.target.value)} onKeyDown={e=>{if(e.key==='Escape'&&(s.text||onClose)){e.stopPropagation();if(s.text)s.clear();else onClose?.()}}}/>{children}<button className="n9-btn sm pri" disabled={!s.q.title||busy}>Add</button>{onClose&&<button type="button" className="n9-icon" aria-label="Close" onClick={onClose}><Icon n="close" s={14}/></button>}</div>
  {s.text.trim()&&<Chips s={s} back={()=>inp.current?.focus()} extra={<>{preset?.due&&!s.q.due&&<span className="pl-chip still">Due {showDay(preset.due,now)}</span>}{!s.q.title&&<span className="n9-note">Add a few words for the task itself.</span>}</>}/>}</form>}
