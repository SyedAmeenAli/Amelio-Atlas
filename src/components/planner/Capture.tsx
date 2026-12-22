import {useEffect,useRef,useState} from 'react';
import '../../planner.css';
import Icon from '../Icons';
import {toast} from '../../lib/feedback';
import {INBOX,Block,blk,blankPlan} from '../../lib/planner';
import {mdToBlocks} from '../../lib/plannerText';
import {op,runOp} from '../../lib/plannerStore';
import {today} from '../../lib/plannerDates';
import {keep,read} from '../../lib/ls';
import {Chips,quickTask,useQuick} from './QuickAdd';
// Quick capture: a small sheet over whatever page is open. The words go to the Inbox plan; the page behind does not change.
const DRAFT='atlas.planner.draft',KIND='atlas.planner.capture';
const ses=(v?:string)=>{try{if(v===undefined)return sessionStorage.getItem(DRAFT)||'';if(v)sessionStorage.setItem(DRAFT,v);else sessionStorage.removeItem(DRAFT)}catch{/* the draft is only a courtesy */}return''};
export default function Capture({onClose,first}:{onClose:()=>void;first:string}){
 const[note,setNote]=useState(()=>first||ses());const[kind,setKind]=useState<'note'|'task'>(()=>read(KIND)==='task'?'task':'note');const[link,setLink]=useState(false);const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const now=today();const s=useQuick(now);const box=useRef<HTMLTextAreaElement>(null);const back=useRef<Element|null>(null);
 const{setText}=s;useEffect(()=>{setText(note.replace(/\n/g,' '))},[note]);// eslint-disable-line react-hooks/exhaustive-deps
 useEffect(()=>{back.current=document.activeElement;box.current?.focus();return()=>{const b=back.current as HTMLElement|null;if(b?.isConnected)b.focus?.()}},[]);
 useEffect(()=>{ses(note)},[note]);
 const here=location.hash.replace(/\?.*$/,'')||'#/';const title=document.querySelector('#main h1')?.textContent?.trim().slice(0,80)||'Home';const onPlanner=here.startsWith('#/planner');
 const empty=kind==='task'?!s.q.title:!note.trim();
 const save=async()=>{if(empty||busy)return;setBusy(true);setErr('');const from=link&&!onPlanner?here:'';
  try{if(kind==='task'){const t=quickTask(blankPlan(),s.q,from?{note:`From: ${title} (${location.origin+location.pathname+from})`}:{});await runOp(INBOX,op({op:'add',task:t}))}
   else{const b:Block[]=mdToBlocks(note);if(from)b.push(blk('link',title,{url:from}));await runOp(INBOX,op({op:'blocks',blocks:b}))}
   ses('');onClose();toast({msg:'Saved to your Inbox',action:{label:'Open Inbox',run:()=>{location.hash='#/planner/inbox'}}})}
  catch{setErr('It could not be saved. Your words are still here. Free some space in this browser, then try again.');setBusy(false)}};
 return <div className="n9 pl-cap0" role="dialog" aria-label="Quick thought" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();onClose()}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();void save()}}}>
  <div className="pl-caph"><b>Quick thought</b><span>to your Inbox</span><button type="button" className="n9-icon" aria-label="Close. Your words are kept for next time" onClick={onClose}><Icon n="close" s={15}/></button></div>
  <textarea ref={box} rows={3} aria-label="Your thought" placeholder={kind==='task'?'Check logo at 16 px tomorrow !high':'Write it down before it is gone'} value={note} maxLength={8000} onChange={e=>setNote(e.target.value)} onKeyDown={e=>{if(kind==='task'&&e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void save()}}}/>
  {kind==='task'&&<Chips s={s} back={()=>box.current?.focus()}/>}
  {!onPlanner&&<label className="pl-capl" data-nohint="1"><input type="checkbox" className="pl-tick" checked={link} onChange={e=>setLink(e.target.checked)}/><span>Keep a link to this page</span></label>}
  {err&&<p className="pl-bad" role="alert">{err}</p>}
  <footer><div className="n9-seg" role="group" aria-label="Save as">{(['note','task'] as const).map(k=><button type="button" key={k} aria-pressed={kind===k} onClick={()=>{setKind(k);keep(KIND,k);box.current?.focus()}}>{k==='note'?'Note':'Task'}</button>)}</div><span className="n9-note pl-capk">Ctrl + Enter saves</span><button type="button" className="n9-btn sm pri" disabled={empty||busy} onClick={()=>void save()}>{err?'Try again':'Save'}</button></footer></div>}
