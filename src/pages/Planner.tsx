import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import '../planner.css';
import Icon from '../components/Icons';
import {toast} from '../lib/feedback';
import {download} from '../lib/io';
import {settled} from '../lib/autosave';
import {INBOX,Op,Plan,applyOp} from '../lib/planner';
import {addDays,today} from '../lib/plannerDates';
import {attach,clonePlan,createPlan,openPlan,planFile} from '../lib/plannerStore';
import {datedTasks,toIcs,toMd,toPrompt} from '../lib/plannerText';
import {softDelete} from '../lib/projectsHub';
import {Ed,useEditor,useToday} from '../components/planner/edit';
import {Filter,Filters,Item,Menu,NOFILTER,filtering,passes} from '../components/planner/bits';
import {mdFile,slug} from '../components/planner/files';
import PlannerHome from '../components/planner/PlannerHome';
import NotesView from '../components/planner/NotesView';
import TasksView from '../components/planner/TasksView';
import BoardView from '../components/planner/BoardView';
import {MonthView,TimelineView} from '../components/planner/CalendarView';
import TaskPanel from '../components/planner/TaskPanel';
import Doc from '../components/planner/Doc';
import {TimerChip} from '../components/planner/Timer';
// Planner: notes, tasks, board, calendar and timeline over one saved plan. Everything stays in this browser.
type View='notes'|'tasks'|'board'|'calendar'|'timeline';
const VIEWS:[View,string][]=[['notes','Notes'],['tasks','Tasks'],['board','Board'],['calendar','Calendar'],['timeline','Timeline']];
type What='notes'|'tasks'|'all';
/** A clean copy of the plan that only exists while the browser prints. */
function Print({p,what,now,done}:{p:Plan;what:What;now:string;done:()=>void}){const box=useRef<HTMLDivElement>(null);
 useEffect(()=>{let on=true;const title=document.title;const end=()=>{document.body.classList.remove('pl-printing');document.title=title;if(on)done()};
  const go=async()=>{await new Promise(r=>setTimeout(r,60));await Promise.all([...(box.current?.querySelectorAll('img')||[])].map(i=>i.decode().catch(()=>{})));if(!on)return;document.body.classList.add('pl-printing');document.title=p.title;window.addEventListener('afterprint',end,{once:true});window.print()};void go();
  return()=>{on=false;window.removeEventListener('afterprint',end);document.body.classList.remove('pl-printing');document.title=title}},[]);// eslint-disable-line react-hooks/exhaustive-deps
 return createPortal(<div className="pl-print" ref={box} data-theme="light"><Doc p={p} what={what} now={now}/></div>,document.body)}
function Editor({ed,view,task,block}:{ed:Ed;view:View;task?:string;block?:string}){
 const p=ed.plan;const now=useToday(today);const[open,setOpen]=useState(task||'');const[goal,setGoal]=useState(block||'');const[f,setF]=useState<Filter>(NOFILTER);const[read,setRead]=useState(false);const[print,setPrint]=useState<What|null>(null);const root=useRef<HTMLDivElement>(null);const home='#/planner/'+ed.id;
 const go=useCallback((v:View)=>{location.replace(home+(v==='notes'?'':'?v='+v))},[home]);
 // links from search or Today name a task or a line; show it, then clean the address
 useEffect(()=>{if(task)setOpen(task);if(block)setGoal(block);if(task||block)location.replace(home+(view==='notes'?'':'?v='+view))},[task,block]);// eslint-disable-line react-hooks/exhaustive-deps
 const shut=useCallback(()=>setOpen(''),[]);const reached=useCallback(()=>setGoal(''),[]);
 const{undo,redo}=ed;useEffect(()=>{const k=(e:KeyboardEvent)=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const c=e.key.toLowerCase();if(c!=='z'&&c!=='y')return;const t=e.target as HTMLElement;if(t.closest?.('[data-own-undo],[type=search],.fb-dlg,.pl-cap0'))return;e.preventDefault();if(c==='y'||e.shiftKey)redo();else undo()};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[undo,redo]);
 const on=filtering(f);const tasks=useMemo(()=>{const w=addDays(now,7);return on?p.tasks.filter(t=>passes(p,t,f,now,w)):p.tasks},[p,f,on,now]);
 const inbox=ed.id===INBOX;const n=slug(p.title);const copy=(t:string,ok:string)=>{const no=()=>toast({msg:'Copy was blocked by the browser. Use Export, Markdown instead.',kind:'error'});if(!navigator.clipboard)return no();void navigator.clipboard.writeText(t).then(()=>toast(ok),no)};
 const fail=()=>toast({msg:'The file could not be made. Nothing was changed.',kind:'error'});const dated=datedTasks(p).length;
 const out:Item[]=[{label:'Markdown',note:Object.keys(p.images).length?'A ZIP with the pictures. Can be imported again':'For Notion, Obsidian, GitHub. Can be imported again',icon:'download',run:()=>void mdFile(p).then(x=>download(x.name,x.blob),fail)},{label:'Calendar file (.ics)',note:dated?`${dated} open task${dated===1?'':'s'} with a date`:'Give a task a date first',icon:'boards',off:!dated,run:()=>{download(n+'.ics',toIcs([{id:ed.id,plan:p}]),'text/calendar;charset=utf-8');toast(`${dated} task${dated===1?'':'s'} in the file. Open it with your calendar app.`)}},
  {label:'Project file (.json)',note:'Everything, to move to another browser',icon:'folder',run:()=>void planFile(p).then(x=>download(n+'.amelio-plan.json',x,'application/json'),fail)},'-',
  {label:'Print or save as PDF',note:'Notes and tasks',icon:'poster',run:()=>setPrint('all')},{label:'Print notes only',icon:'poster',run:()=>setPrint('notes')},{label:'Print tasks only',icon:'poster',off:!p.tasks.length,run:()=>setPrint('tasks')},'-',
  {label:'Copy as Markdown',icon:'copy',run:()=>copy(toMd(p,false),'Copied as Markdown')},{label:'Copy as prompt',note:'For Claude, Codex or Cursor',icon:'copy',run:()=>copy(toPrompt(p),'Prompt copied. Paste it into your coding agent.')}];
 const trash=async()=>{await settled();ed.close();await softDelete('Plan',ed.id,p.title);location.hash='#/planner'};
 const more:Item[]=[{label:'Duplicate',icon:'copy',run:()=>void createPlan(clonePlan(p,p.title+' copy')).then(id=>{location.hash='#/planner/'+id},()=>toast({msg:'The copy was not made. Free some space in this browser, then try again.',kind:'error'}))},{label:'Move to Trash',icon:'trash',danger:true,off:ed.st==='failed',run:()=>void trash()}];
 const cnt=p.tasks.filter(t=>!p.cols.find(c=>c.id===t.status)?.done).length;const tab=(e:React.KeyboardEvent)=>{const i=VIEWS.findIndex(v=>v[0]===view);const j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?VIEWS.length-1:-9;if(j===-9)return;e.preventDefault();const v=VIEWS[(j+VIEWS.length)%VIEWS.length][0];go(v);setTimeout(()=>root.current?.querySelector<HTMLElement>('[role=tab][aria-selected=true]')?.focus(),30)};
 const V={ed,now,tasks,openTask:setOpen};
 return <div className={'wrap n9 pl v-'+view} ref={root}><header className="pl-top"><a className="n9-btn sm" href="#/planner"><Icon n="left" s={14}/>Planner</a><span className={'pl-st '+ed.st} role="status">{ed.st==='saved'?'Saved':ed.st==='saving'?'Saving…':<>Could not save. Your work is still here.<button type="button" className="n9-btn sm" onClick={ed.retry}>Retry</button></>}</span><TimerChip/>
   <span className="pl-acts"><button type="button" className="n9-icon" aria-label="Undo" title="Undo, Ctrl + Z" disabled={!ed.canUndo} onClick={undo}><Icon n="undo" s={17}/></button><button type="button" className="n9-icon flip" aria-label="Redo" title="Redo, Ctrl + Shift + Z" disabled={!ed.canRedo} onClick={redo}><Icon n="undo" s={17}/></button>{view==='notes'&&<button type="button" className="n9-btn sm" aria-pressed={read} onClick={()=>setRead(!read)}>{read?'Edit':'Read'}</button>}<Menu label="Export" cls="n9-btn sm" items={out}><Icon n="download" s={14}/>Export</Menu><Menu label="More for this plan" items={more}><Icon n="dots" s={16}/></Menu></span></header>
  <h1 className="sr">{p.title}</h1><input className="pl-title" aria-label="Plan name" value={p.title} maxLength={120} placeholder="Untitled plan" onChange={e=>ed.set(q=>({...q,title:e.target.value}),'title')} onKeyDown={e=>{if(e.key==='Enter'||e.key==='ArrowDown'&&view==='notes'){e.preventDefault();root.current?.querySelector<HTMLElement>('.pl-doc [data-b]')?.focus()}}}/>
  {inbox&&<p className="n9-note pl-ib">Quick thoughts from any page land here (Alt + N). Turn a line into a task, or copy it into a plan when you sort them.</p>}
  <div className="n9-tabs pl-tabs" role="tablist" aria-label="Views" onKeyDown={tab}>{VIEWS.map(([k,l])=><button type="button" key={k} role="tab" id={'plt-'+k} aria-controls="pl-view" className="n9-tab" aria-selected={view===k} tabIndex={view===k?0:-1} onClick={()=>go(k)}>{l}{k==='tasks'&&cnt>0&&<small>{cnt}</small>}</button>)}</div>
  <div id="pl-view" role="tabpanel" aria-labelledby={'plt-'+view}>
   {view!=='notes'&&p.tasks.length>0&&<Filters p={p} f={f} set={setF} status={view!=='board'}/>}
   {view==='notes'?(read?<div className="pl-paper"><Doc p={p} what="notes" now={now}/></div>:<NotesView ed={ed} now={now} openTask={setOpen} goal={goal||undefined} onGoal={reached}/>):view==='tasks'?<TasksView {...V} filtered={on}/>:view==='board'?<BoardView {...V} filtered={on}/>:view==='calendar'?<MonthView {...V}/>:<TimelineView {...V}/>}</div>
  {open&&<TaskPanel key={open} ed={ed} id={open} onClose={shut} onNote={b=>{setOpen('');setRead(false);setGoal(b);if(view!=='notes')go('notes')}}/>}
  {print&&<Print p={p} what={print} now={now} done={()=>setPrint(null)}/>}</div>}
/** Holds the open plan and lets quick capture and other tabs add to it. */
function Live({id,first,ops,buf,...x}:{id:string;first:Plan;ops:string[];buf:{take:((o:Op)=>void)|null};view:View;task?:string;block?:string}){const ed=useEditor(id,first,ops);const{take}=ed;useEffect(()=>{buf.take=take;return()=>{buf.take=null}},[buf,take]);return <Editor ed={ed} {...x}/>}
export default function Planner({id,view,task,block}:{id?:string;view?:string;task?:string;block?:string}){
 const[got,setGot]=useState<{plan:Plan;ops:string[]}|null|undefined>(undefined);const[bad,setBad]=useState('');const buf=useRef<{take:((o:Op)=>void)|null}>({take:null});
 useEffect(()=>{if(!id)return;let on=true,ready=false;setGot(undefined);setBad('');const wait:Op[]=[];const early=(o:Op)=>{if(buf.current.take)buf.current.take(o);else if(ready)setGot(g=>g&&{plan:applyOp(g.plan,o),ops:[...g.ops,o.k]});else wait.push(o)};const off=attach(id,early);
  openPlan(id).then(r=>{if(!on)return;ready=true;setGot(r&&{plan:wait.reduce(applyOp,r.plan),ops:[...r.ops,...wait.map(o=>o.k)]})},e=>on&&setBad(String(e?.message||'failed')));return()=>{on=false;off()}},[id]);
 if(!id)return <PlannerHome/>;const v=VIEWS.some(x=>x[0]===view)?view as View:'notes';
 if(got)return <Live key={id} id={id} first={got.plan} ops={got.ops} buf={buf.current} view={v} task={task} block={block}/>;
 if(got===undefined&&!bad)return <div className="wrap note" role="status">Opening…</div>;
 return <div className="wrap n9"><section className="rs"><h1 className="n9-h1">{bad?'This plan could not be opened.':'Plan not found.'}</h1><p className="n9-lead">{bad==='newer'?'It was made by a newer version of the Atlas. Nothing was changed. Reload the page to get the newest version.':bad==='damaged'?'What is stored does not look like a plan. Nothing was changed, and it is still part of your backup.':bad?'Nothing was changed. Reload the page to try again.':'It may be in Trash, or saved in another browser.'}</p><div className="rs-act"><a className="n9-btn pri" href="#/planner">All plans</a><a className="n9-btn" href="#/projects">My Projects</a></div></section></div>}
