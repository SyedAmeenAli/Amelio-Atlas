import {keep} from '../lib/ls';
import {useEffect,useRef,useState} from 'react';
import {setIntent} from '../lib/startIntent';
import {setLast,touchRules} from '../lib/lessonsPaths';
import {openFor} from '../lib/lessonsOpen';
import {RLESSONS,RLesson,Q} from './rulesData';
import {NEW_LESSONS} from '../lib/lessons4';
import LessonHub from '../components/lessons/LessonHub';
import LessonPage,{PathNav} from '../components/lessons/LessonPage';
import StudioButton from '../components/lessons/StudioButton';
import '../lessons.css';
// The interactive rules. The list of all lessons is components/lessons/LessonHub (also shown at /learn).
// Progress is stored locally (atlas.rules.progress) and only changes after a real action: opening a factor, toggling the pair, moving a control, answering correctly, using an Apply link.
const PK='atlas.rules.progress';const STEPS=['Understand','Observe','Experiment','Practise','Apply'] as const;type Step=0|1|2|3|4;
type Prog=Record<string,boolean[]>;
const rd=():Prog=>{try{return JSON.parse(localStorage.getItem(PK)||'{}')}catch{return{}}};
function useProg(){const[p,setP]=useState<Prog>(rd);const mark=(id:string,s:Step)=>setP(o=>{const a=[...(o[id]||[false,false,false,false,false])];if(a[s])return o;a[s]=true;const n={...o,[id]:a};keep(PK,n);return n});
 const reset=(id:string)=>setP(o=>{const{[id]:_,...n}=o;keep(PK,n);return n});
 useEffect(()=>{touchRules()},[p]);return{p,mark,reset}}
const done=(a?:boolean[])=>(a||[]).filter(Boolean).length;
export default function Rules({id}:{id?:string}){const L=RLESSONS.find(x=>x.id===id),n=NEW_LESSONS.find(x=>x.id===id);return L?<Lesson key={L.id} L={L}/>:n?<LessonPage key={n.id} l={n}/>:<LessonHub missing={id}/>}
function Lesson({L}:{L:RLesson}){
 const{p,mark,reset}=useProg();const prog=p[L.id]||[false,false,false,false,false];const[view,setView]=useState<'weak'|'strong'>('weak');const[seen,setSeen]=useState<string[]>([]);
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{setIntent(null);setLast('/rules/'+L.id)},[L.id]);
 useEffect(()=>{if(seen.length>=L.factors.length)mark(L.id,0)},[seen.length]);
 const active=(prog.findIndex(x=>!x));const act=active<0?5:active;
 const go=(i:number)=>document.getElementById('rl-'+i)?.scrollIntoView({behavior:matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
 const rel=L.related.map(r=>RLESSONS.find(x=>x.id===r)||null);const relNames:Record<string,string>={hierarchy:'Hierarchy',contrast:'Contrast',balance:'Balance',grid:'Grids & alignment',proximity:'Spacing & proximity',rhythm:'Repetition & rhythm'};
 const idx=RLESSONS.indexOf(L);
 return <div className="ed" ref={ref}>
  <a className="ed-chip" href="#/rules">← All lessons</a>
  <div className="ed-top" style={{marginTop:18}}><div><p className="ed-eye">Design Rules<i style={{color:'var(--ed-or)',fontStyle:'normal'}}>.</i></p><p className="ed-mono" style={{display:'flex',alignItems:'center',gap:12}}>Rule {String(L.n).padStart(2,'0')}<span style={{width:60,height:2,background:'var(--ed-or)'}}/></p><h1 className="ed-h1" style={{fontSize:'clamp(40px,5.4vw,78px)'}}>{L.title}</h1><p className="ed-lead">{L.def}</p></div>
   <div className="rl-hero"><span/><img src="./img/arch-intro.webp" alt="Layered pointed arches inside the Qutb Shahi mosque, Hyderabad, used as an example of layered visual order" loading="eager"/></div></div>
  <ol className="rl-steps" aria-label="Lesson steps">{STEPS.map((s,i)=><li key={s}><button onClick={()=>go(i)} aria-current={act===i?'step':undefined} className={prog[i]?'done':act===i?'on':''}><span>{prog[i]?'✓':i+1}</span>{s}</button></li>)}</ol>
  <p className="ed-mono" role="status" style={{color:'var(--mut)',textTransform:'none',letterSpacing:0}}>{done(prog)} of 5 steps done on this device. A step counts only after you do it.{done(prog)>0&&<> <button className="ed-chip" onClick={()=>{reset(L.id);setSeen([])}}>Reset progress</button></>}</p>
  <div className="rl-cols">
   <section id="rl-0" className="rl-col" aria-labelledby="rl-h0"><h2 id="rl-h0" className="ed-mono"><b>01</b> The idea</h2><h3>{L.ideaTitle}</h3>
    <ul className="rl-fac">{L.factors.map(([k,v])=><li key={k}><button aria-expanded={seen.includes(k)} onClick={()=>setSeen(o=>o.includes(k)?o:[...o,k])}><b>{k}</b><span>{seen.includes(k)?'−':'+'}</span></button>{seen.includes(k)&&<p>{v}</p>}</li>)}</ul>
    <p className="ed-mono" style={{color:'var(--mut)',textTransform:'none',letterSpacing:0}}>Open all {L.factors.length} to complete this step ({seen.length} opened).</p></section>
   <section id="rl-1" className="rl-col" aria-labelledby="rl-h1"><h2 id="rl-h1" className="ed-mono"><b>02</b> Observe</h2><h3>{L.observe.caption}</h3>
    <div className="rl-pair"><figure><div className="rl-stage" style={{opacity:view==='weak'?1:.55}}>{L.observe.weak}</div><figcaption className="ed-mono">{L.id==='hierarchy'?'Without hierarchy':'Without'}</figcaption></figure><figure><div className="rl-stage" style={{opacity:view==='strong'?1:.55}}>{L.observe.strong}</div><figcaption className="ed-mono">{L.id==='hierarchy'?'With hierarchy':'With'}</figcaption></figure></div>
    <div style={{display:'flex',gap:8}}><button className="ed-chip" aria-pressed={view==='weak'} onClick={()=>{setView('weak')}}>Focus: without</button><button className="ed-chip" aria-pressed={view==='strong'} onClick={()=>{setView('strong');mark(L.id,1)}}>Focus: with</button></div>
    <p style={{fontSize:14,color:'var(--mut)'}}>{L.observe.note}</p></section>
   <Exp L={L} onUse={()=>mark(L.id,2)}/></div>
  <Prac L={L} onWin={()=>mark(L.id,3)}/>
  <section id="rl-4" className="rl-apply" aria-labelledby="rl-h4"><h2 id="rl-h4" className="ed-mono"><b>05</b> Apply it</h2><p>Open a real studio on a blank canvas, then use what you just practised. A studio button makes a new project named after this rule. The Colour lab simply opens.</p>
   <div className="rl-ab">{L.apply.map(([l,to])=><StudioButton key={l} cls="ed-btn" open={openFor(to,l,L.title)} from={{to:'/rules/'+L.id,label:L.title}} onOpen={()=>mark(L.id,4)}/>)}</div></section>
  <div className="ed-top" style={{gridTemplateColumns:'1fr 1fr',marginTop:30}}><section><h2 className="ed-mono">Key takeaways</h2><ul className="rl-tk">{L.takeaways.map(t=><li key={t}>{t}</li>)}</ul>
   {L.classic&&<p style={{marginTop:12}}><a style={{color:"var(--text-primary)",fontSize:15,textUnderlineOffset:3}} href={"#/learn/"+L.classic}>Read the older written version, with a template and an exercise →</a></p>}</section>
   <section><h2 className="ed-mono">Related rules</h2><div className="rl-rel">{L.related.map(r=>{const x=rel[L.related.indexOf(r)];return x?<a key={r} href={'#/rules/'+r}>{relNames[r]||x.title}<span>Open lesson →</span></a>:<span key={r} className="rl-soon">{relNames[r]||r}<span>Lesson not written yet</span></span>})}</div></section></div>
  <p className="ed-mono" style={{color:'var(--mut)',textTransform:'none',letterSpacing:0,marginTop:20}}>Sources: {L.sources.map((s,i)=><span key={s.u}>{i?', ':''}<a style={{textDecoration:'underline'}} href={s.u} target="_blank" rel="noopener noreferrer">{s.t}</a></span>)}. Demos are original AMELIO HTML/CSS. Rule {idx+1} of {RLESSONS.length}.</p>
  <PathNav k={'/rules/'+L.id}/>
 </div>}
function Exp({L,onUse}:{L:RLesson;onUse:()=>void}){const def=Object.fromEntries(L.exp.ctl.map(c=>[c.k,c.def]));const[v,setV]=useState<Record<string,number>>(def);
 return <section id="rl-2" className="rl-col" aria-labelledby="rl-h2"><h2 id="rl-h2" className="ed-mono"><b>03</b> Try it yourself</h2><h3>{L.exp.title}</h3>
  <div className="rl-stage" aria-live="polite">{L.exp.render(v)}</div>
  {L.exp.ctl.map(c=><label key={c.k} className="rl-sl"><span>{c.label}<b>{c.fmt?c.fmt(v[c.k]):v[c.k]+(c.u||'')}</b></span><input type="range" min={c.min} max={c.max} step={c.step} value={v[c.k]} onChange={e=>{setV({...v,[c.k]:+e.target.value});onUse()}}/></label>)}
  <ul className="rl-read">{L.exp.read(v).map(r=><li key={r}>{r}</li>)}</ul><button className="ed-chip" onClick={()=>setV(def)}>Reset</button></section>}
function Prac({L,onWin}:{L:RLesson;onWin:()=>void}){const[i,setI]=useState(0);const[pick,setPick]=useState<''|'a'|'b'>('');const[chk,setChk]=useState(false);const[score,setScore]=useState(0);
 const items=L.quiz.items;const it:Q|undefined=items[i];const fin=i>=items.length;
 const check=()=>{if(!pick)return;setChk(true);if(pick===it!.answer){setScore(s=>s+1)}};
 const next=()=>{if(pick===it!.answer){if(i+1>=items.length)onWin();setI(i+1);setPick('');setChk(false)}else{setPick('');setChk(false)}};
 return <section id="rl-3" className="rl-prac" aria-labelledby="rl-h3"><h2 id="rl-h3" className="ed-mono"><b>04</b> Quick practise</h2>
  {fin?<div><h3>All {items.length} answered correctly.</h3><p>Practice step recorded. Try again any time.</p><button className="ed-chip" onClick={()=>{setI(0);setScore(0);setPick('');setChk(false)}}>Practise again</button></div>
  :<><h3>{L.quiz.q} <span className="ed-mono" style={{color:'var(--mut)'}}>Question {i+1} of {items.length}</span></h3>
   <div className="rl-ab2" role="radiogroup" aria-label="Choose a version">{(['a','b'] as const).map(k=><button key={k} role="radio" aria-checked={pick===k} className={'rl-opt'+(pick===k?' on':'')+(chk&&it!.answer===k?' ok':'')+(chk&&pick===k&&it!.answer!==k?' bad':'')} onClick={()=>{if(!chk)setPick(k)}}><b>{k.toUpperCase()}</b><div>{it![k]}</div></button>)}</div>
   <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>{!chk?<button className="ed-btn or" disabled={!pick} onClick={check}>Check answer →</button>:<button className="ed-btn" onClick={next}>{pick===it!.answer?(i+1>=items.length?'Finish':'Next question →'):'Try again'}</button>}
    {chk&&<p role="status" style={{margin:0,flex:1}}><b style={{color:pick===it!.answer?'#1F7A4D':'var(--terra)'}}>{pick===it!.answer?'Correct. ':'Not quite. '}</b>{it!.why}</p>}</div></>}</section>}
