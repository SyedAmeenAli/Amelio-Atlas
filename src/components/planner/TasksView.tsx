import {useState} from 'react';
import {Task,addTask,colOf,isDone,setDone} from '../../lib/planner';
import type {Ed} from './edit';
import QuickAdd from './QuickAdd';
import {TaskRow} from './bits';
type Sort='board'|'due'|'prio'|'az'|'new';
export default function TasksView({ed,now,tasks,openTask,filtered}:{ed:Ed;now:string;tasks:Task[];openTask:(id:string)=>void;filtered:boolean}){
 const p=ed.plan;const[sort,setSort]=useState<Sort>('board');const[showDone,setShowDone]=useState(false);const ci=(t:Task)=>p.cols.indexOf(colOf(p,t));
 const cmp=(a:Task,b:Task)=>sort==='due'?(a.due||a.start||'9').localeCompare(b.due||b.start||'9')||b.prio-a.prio:sort==='prio'?b.prio-a.prio||(a.due||'9').localeCompare(b.due||'9'):sort==='az'?a.title.localeCompare(b.title):sort==='new'?b.created-a.created:ci(a)-ci(b);
 const open=tasks.filter(t=>!isDone(p,t)).sort(cmp),done=tasks.filter(t=>isDone(p,t)).sort((a,b)=>(b.doneAt||0)-(a.doneAt||0));
 const row=(t:Task)=><TaskRow key={t.id} t={t} done={isDone(p,t)} now={now} onTick={v=>ed.set(q=>setDone(q,t.id,v))} onOpen={()=>openTask(t.id)}/>;
 const groups=sort==='board'?p.cols.filter(c=>!c.done).map(c=>({c,l:open.filter(t=>t.status===c.id)})).filter(g=>g.l.length):null;
 return <div className="pl-tasks"><QuickAdd plan={p} now={now} onAdd={t=>ed.set(q=>addTask(q,t))}/>
  {!p.tasks.length?<div className="n9-empty"><h3>No tasks yet</h3><p>Write one above. Add a day, a priority, a tag and a time in the same line, for example “Logo sketches fri !high #brand 2h”. You see what was understood before it is saved.</p><p>You can also press “Make task” next to any list item in Notes.</p></div>:<>
  <div className="pl-sort"><p className="n9-note" role="status">{open.length} open{done.length?`, ${done.length} done`:''}</p><label className="n9-note" data-nohint="1">Sort by <select className="n9-in pl-sel" value={sort} onChange={e=>setSort(e.target.value as Sort)}><option value="board">Board column</option><option value="due">Date</option><option value="prio">Priority</option><option value="new">Newest</option><option value="az">Name</option></select></label></div>
  {!open.length&&<p className="pl-calm0">{filtered?'No open task matches these filters.':'Everything is done.'}</p>}
  {groups?groups.map(g=><section key={g.c.id} className="pl-tg"><h2>{g.c.name}<small>{g.l.length}</small></h2><ul className="pl-rows">{g.l.map(row)}</ul></section>):<ul className="pl-rows">{open.map(row)}</ul>}
  {!!done.length&&<section className="pl-tg fin"><button type="button" className="pl-dt" aria-expanded={showDone} onClick={()=>setShowDone(!showDone)}>{showDone?'Hide':'Show'} finished tasks<small>{done.length}</small></button>{showDone&&<ul className="pl-rows">{done.map(row)}</ul>}</section>}</>}</div>}
