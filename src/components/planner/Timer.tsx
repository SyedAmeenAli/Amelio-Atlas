import {useEffect,useRef,useState} from 'react';
import Icon from '../Icons';
import {clock,pauseTimer,resetTimer,setLength,startTimer,useTimer} from '../../lib/plannerTimer';
// Focus timer. Optional and quiet: it only counts, and it says so on this page when the time is over.
const LEN=[15,25,45,60];
const at=(t:number)=>new Date(t).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});
/** Small version for the top of a plan. Hidden until a timer runs. */
export function TimerChip(){const{t,left}=useTimer();if(!t.end&&!t.left&&!t.done)return null;
 return <span className="pl-tchip" role={t.done?'status':undefined}>{t.done?<>Focus time is over<button type="button" className="n9-icon" aria-label="Clear the timer" onClick={resetTimer}><Icon n="close" s={13}/></button></>:<><b>{clock(left)}</b><button type="button" className="n9-icon" aria-label={t.end?'Pause the focus timer':'Go on with the focus timer'} onClick={()=>t.end?pauseTimer():startTimer()}>{t.end?<i className="pl-pause" aria-hidden="true"/>:<Icon n="play" s={13}/>}</button><button type="button" className="n9-icon" aria-label="Stop the focus timer" onClick={resetTimer}><Icon n="close" s={13}/></button></>}</span>}
export default function Timer(){
 const{t,left}=useTimer();const run=!!t.end,half=!run&&!!t.left;const[own,setOwn]=useState(false);const inp=useRef<HTMLInputElement>(null);useEffect(()=>{if(own)inp.current?.select()},[own]);
 return <section className="pl-timer" aria-labelledby="pl-ti"><h2 id="pl-ti">Focus</h2>
  <div className="pl-clock"><span className={run?'on':''} role="timer" aria-label={`${Math.ceil(left/60000)} minutes left`}>{clock(left)}</span><i aria-hidden="true"><b style={{transform:`scaleX(${Math.min(1,Math.max(0,1-left/(t.min*60000)))})`}}/></i></div>
  {t.label&&<p className="pl-tlabel">{t.plan&&t.task?<a href={`#/planner/${t.plan}?task=${t.task}`}>{t.label}</a>:t.label}</p>}
  {t.done?<p className="pl-tdone" role="status">Time is over. It ended at {at(t.done)}. Stand up for a moment.</p>:null}
  <div className="pl-tb0"><button type="button" className="n9-btn sm pri" onClick={()=>run?pauseTimer():startTimer()}>{run?'Pause':half?'Go on':'Start'}</button>{(run||half||t.done||t.label)&&<button type="button" className="n9-btn sm" onClick={resetTimer}>Reset</button>}</div>
  {!run&&!half&&<div className="n9-chips" role="group" aria-label="Length in minutes">{LEN.map(m=><button type="button" key={m} className="n9-chip" aria-pressed={t.min===m&&!own} onClick={()=>{setOwn(false);setLength(m)}}>{m}</button>)}{own?<input ref={inp} className="n9-in pl-tmin" type="number" min={1} max={180} aria-label="Minutes" defaultValue={t.min} onChange={e=>{const n=Math.round(+e.target.value);if(n>=1&&n<=180)setLength(n)}}/>:<button type="button" className="n9-chip" aria-pressed={!LEN.includes(t.min)} onClick={()=>setOwn(true)}>{LEN.includes(t.min)?'Other':t.min}</button>}<span className="n9-note">min</span></div>}
  <p className="n9-note">Keeps time through a reload. It can not alert you outside this page.</p></section>}
