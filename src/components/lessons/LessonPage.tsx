import {useEffect,useMemo,useRef,useState} from 'react';
import type {NLesson,Quiz} from '../../lib/lessons3';
import {itemFor,markPart,pathOf,resetLesson,setLast,useProgress} from '../../lib/lessonsPaths';
import {setIntent} from '../../lib/startIntent';
import {EXPERIMENTS,PAIRS} from './index';
import StudioButton from './StudioButton';
import '../../lessons.css';
const STEPS:[string,string][]=[['idea','The idea'],['try','Try it'],['mist','Mistakes'],['check','Check'],['make','Practise']];
/** Previous and next lesson in the same path, shown under every kind of lesson. */
export function PathNav({k}:{k:string}){
 const{st}=useProgress();const p=pathOf(k);if(!p)return null;const i=p.keys.indexOf(k);const a=itemFor(p.keys[i-1]||''),b=itemFor(p.keys[i+1]||'');
 return <nav className="ls-nav" aria-label={p.name+' path'}>{a?<a href={'#'+a.key}><small>← Before</small><b>{a.title}</b></a>:<span/>}
  <a className="mid" href="#/rules"><small>{p.name}</small><span className="ls-dots" role="img" aria-label={`Lesson ${i+1} of ${p.keys.length}`}>{p.keys.map((x,n)=><i key={x} className={(st(x)==='done'?'done':'')+(n===i?' on':'')}/>)}</span></a>
  {b?<a className="nx" href={'#'+b.key}><small>Next →</small><b>{b.title}</b></a>:<a className="nx" href="#/rules"><small>End of this path</small><b>All paths</b></a>}</nav>}
function Question({q,n,onRight}:{q:Quiz;n:number;onRight:()=>void}){
 const[pick,setPick]=useState(-1);const ok=pick===q.right;
 return <fieldset className={'ls-q'+(ok?' ok':'')}><legend><span aria-hidden="true">{n}</span>{q.q}</legend>{q.options.map(([t,why],i)=>{const on=pick===i;return <div key={i} className={'ls-o'+(on?(i===q.right?' yes':' no'):'')}><button type="button" aria-pressed={on} disabled={ok&&!on} onClick={()=>{setPick(i);if(i===q.right)onRight()}}><i aria-hidden="true">{on?(i===q.right?'✓':'×'):String.fromCharCode(65+i)}</i><span>{t}</span></button><div role="status">{on&&<p><b>{i===q.right?'Right. ':'Not this one. '}</b>{why.replace(/^Yes\. /,'')}</p>}</div></div>})}</fieldset>}
export default function LessonPage({l}:{l:NLesson}){
 const key='/learn/'+l.id;const it=itemFor(key)!;const path=pathOf(key);const{p}=useProgress();const parts=p.parts[key]||[];const Exp=EXPERIMENTS[l.id];
 const[right,setRight]=useState<number[]>([]);const[round,setRound]=useState(0);const[ticks,setTicks]=useState<number[]>([]);const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{setIntent(null);setLast(key)},[key]);
 useEffect(()=>{if(right.length===l.quiz.length)markPart(key,'check')},[right,key,l.quiz.length]);
 // Saved a moment later: saving at once re-renders the page before the experiment has read the new value, and the first letter or step is lost.
 const used=()=>{if(!parts.includes('try'))setTimeout(()=>markPart(key,'try'))};
 const go=(id:string)=>{const h=document.getElementById('ls-'+id);if(!h)return;h.scrollIntoView({behavior:matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});h.focus({preventScroll:true})};
 const has:Record<string,boolean>={try:parts.includes('try'),check:parts.includes('check'),make:parts.includes('make')};const n=parts.length;
 const rel=useMemo(()=>l.links.lessons.map(itemFor).filter(x=>!!x),[l]);
 return <article className="ls n9" ref={root}>
  <header className="ls-head"><p className="n9-eye"><a href="#/rules">Lessons</a>{path&&<> / {path.name}</>}</p><h1 className="n9-h1">{l.title}<em>.</em></h1><p className="ls-lead">{l.job}.</p>
   <p className="ls-meta"><span>About {it.min} min, plus practice</span>{path&&<span>Lesson {path.keys.indexOf(key)+1} of {path.keys.length} in {path.name}</span>}<span role="status">{n===3?'Done on this device':`${n} of 3 steps done`}</span>{n>0&&<button type="button" className="ls-link" onClick={()=>{resetLesson(key);setRight([]);setTicks([]);setRound(r=>r+1)}}>Start again</button>}</p></header>
  <nav className="ls-steps" aria-label="Parts of this lesson">{STEPS.map(([id,t],i)=><button key={id} type="button" onClick={()=>go(id)}><i aria-hidden="true">{has[id]?'✓':i+1}</i>{t}{has[id]&&<span className="lx-sr">, done</span>}</button>)}</nav>
  <section className="ls-idea" aria-labelledby="ls-idea"><h2 id="ls-idea" tabIndex={-1}>The idea</h2><div className="ls-two"><div>{l.idea.map(t=><p key={t}>{t}</p>)}</div><aside><h3>Why it matters</h3><p>{l.why}</p></aside></div></section>
  <section aria-labelledby="ls-try"><div className="ls-sh"><h2 id="ls-try" tabIndex={-1}>{l.exp.title}</h2><p>{l.exp.goal}</p></div><div key={round} onInputCapture={used} onClickCapture={e=>{if((e.target as Element).closest?.('button,[data-drag]'))used()}}><Exp/></div></section>
  <section aria-labelledby="ls-mist"><h2 id="ls-mist" tabIndex={-1}>Common mistakes</h2><div className="ls-ms">{l.mistakes.map((m,i)=><div key={m.no} className="ls-m"><figure className="no"><div aria-hidden="true">{PAIRS[l.id]?.[i]?.[0]}</div><figcaption><b>Not this</b>{m.no}</figcaption></figure><figure className="yes"><div aria-hidden="true">{PAIRS[l.id]?.[i]?.[1]}</div><figcaption><b>This</b>{m.yes}</figcaption></figure><p>{m.why}</p></div>)}</div></section>
  <section aria-labelledby="ls-check"><div className="ls-sh"><h2 id="ls-check" tabIndex={-1}>Check yourself</h2><p>{right.length} of {l.quiz.length} right. Wrong answers are useful too: read why.</p></div><div className="ls-qs" key={'q'+round}>{l.quiz.map((q,i)=><Question key={q.q} q={q} n={i+1} onRight={()=>setRight(r=>r.includes(i)?r:[...r,i])}/>)}</div></section>
  <section className="ls-make" aria-labelledby="ls-make"><h2 id="ls-make" tabIndex={-1}>Now make something</h2><p className="ls-task">{l.practice.task}</p><ol>{l.practice.steps.map((s,i)=><li key={s}><label><input type="checkbox" checked={ticks.includes(i)} onChange={e=>setTicks(e.target.checked?[...ticks,i]:ticks.filter(x=>x!==i))}/><span>{s}</span></label></li>)}</ol>
   <div className="ls-go"><StudioButton open={l.practice.open} from={{to:key,label:l.title}} onOpen={()=>markPart(key,'make')}/><p>{l.practice.open.note} This step counts when you open it. Only you know if you finished.</p></div></section>
  <section className="ls-end"><div><h2>Keep this</h2><ul className="ls-keep">{l.keep.map(k=><li key={k}>{k}</li>)}</ul></div>
   <div><h2>Go further</h2><dl className="ls-more"><dt>Lessons</dt><dd>{rel.map(r=><a key={r.key} href={'#'+r.key}>{r.title}</a>)}</dd><dt>Effects</dt><dd>{l.links.effects.map(([id,t])=><a key={id} href={'#/effects?fx='+id}>{t}</a>)}</dd><dt>Words</dt><dd>{l.links.terms.map(t=><a key={t} href={'#/glossary?term='+encodeURIComponent(t)}>{t}</a>)}</dd><dt>In the book</dt><dd>{l.links.pages.map(([n,t])=><a key={n} href={'#/book/'+n}>{t}, page {n}</a>)}</dd><dt>Sources</dt><dd>{l.sources.map(s=><a key={s.t} href={s.u} target="_blank" rel="noopener noreferrer">{s.t} ↗</a>)}</dd></dl></div></section>
  <PathNav k={key}/></article>}
