import {useEffect,useMemo,useRef,useState} from 'react';
import {LESSONS} from '../lib/lessons';
import {loadPages,Page,thumb} from '../lib/data';
import {setIntent,setOrigin} from '../lib/startIntent';
import {RLESSONS,RLesson,Q} from './rulesData';
import Art from '../components/Art';
// Design Rules: native interactive lessons first (original HTML/CSS demos), classic lessons second, encyclopedia pages only as optional further reading.
// Progress is stored locally (atlas.rules.progress) and only changes after a real action: opening a factor, toggling the pair, moving a control, answering correctly, using an Apply link.
type Topic={id:string;label:string;blurb:string;lessons:string[];re:RegExp};
const TOPICS:Topic[]=[
 {id:'hierarchy',label:'Hierarchy',blurb:'What the eye sees first, second and third.',lessons:['hierarchy'],re:/hierarch/i},
 {id:'contrast',label:'Contrast',blurb:'Difference that creates emphasis and legibility.',lessons:['contrast'],re:/contrast/i},
 {id:'composition',label:'Balance & composition',blurb:'Where things sit in the frame and why it feels right.',lessons:['thirds','proportion'],re:/composition|balance|symmetr|golden/i},
 {id:'grids',label:'Grids & alignment',blurb:'Invisible structure that makes layouts feel calm.',lessons:['grid'],re:/grid|align/i},
 {id:'space',label:'Spacing & proximity',blurb:'Distance tells people what belongs together.',lessons:['proximity'],re:/spacing|proximity|whitespace|white space/i},
 {id:'repetition',label:'Repetition & rhythm',blurb:'Consistent patterns that build identity.',lessons:[],re:/repetit|rhythm|pattern|system/i},
 {id:'type',label:'Typography',blurb:'Size, measure and leading for comfortable reading.',lessons:['linelength','typescale'],re:/typograph|typeface|serif|type /i},
 {id:'colour',label:'Colour',blurb:'Proportion, harmony and colour that works for everyone.',lessons:['proportion','colourblind'],re:/colou?r|palette/i},
 {id:'a11y',label:'Accessibility',blurb:'Design that more people can actually use.',lessons:['contrast','colourblind','targets'],re:/accessib|a11y|wcag/i},
 {id:'ux',label:'UI / UX',blurb:'Forms, targets and screens people can complete.',lessons:['forms','targets'],re:/\bui\b|interface|usab|screen|form/i},
 {id:'brand',label:'Branding',blurb:'Identity, logo and voice that stay consistent.',lessons:[],re:/brand|logo|identity/i},
 {id:'motion',label:'Motion',blurb:'How long, how much, and when to stay still.',lessons:['motion'],re:/motion|animation|transition/i},
 {id:'web',label:'Web',blurb:'Pages, heroes and responsive behaviour.',lessons:[],re:/website|web |responsive|hero|landing/i},
 {id:'print',label:'Print & poster',blurb:'Bleed, distance and the printed page.',lessons:[],re:/poster|print|bleed|editorial/i},
 {id:'3d',label:'3D & spatial',blurb:'Depth, materials and scenes.',lessons:[],re:/\b3d\b|spatial|material/i}];

const PK='atlas.rules.progress';const STEPS=['Understand','Observe','Experiment','Practise','Apply'] as const;type Step=0|1|2|3|4;
type Prog=Record<string,boolean[]>;
const rd=():Prog=>{try{return JSON.parse(localStorage.getItem(PK)||'{}')}catch{return{}}};
function useProg(){const[p,setP]=useState<Prog>(rd);const mark=(id:string,s:Step)=>setP(o=>{const a=[...(o[id]||[false,false,false,false,false])];if(a[s])return o;a[s]=true;const n={...o,[id]:a};localStorage.setItem(PK,JSON.stringify(n));return n});
 const reset=(id:string)=>setP(o=>{const{[id]:_,...n}=o;localStorage.setItem(PK,JSON.stringify(n));return n});return{p,mark,reset}}
const done=(a?:boolean[])=>(a||[]).filter(Boolean).length;
export default function Rules({id}:{id?:string}){const L=RLESSONS.find(x=>x.id===id);return L?<Lesson L={L}/>:<Hub/>}
function Hub(){
 const[pages,setPages]=useState<Page[]>([]);const[q,setQ]=useState('');const[t,setT]=useState('all');const[book,setBook]=useState(false);const{p}=useProg();
 useEffect(()=>{loadPages().then(setPages)},[]);
 const ql=q.trim().toLowerCase();
 const native=RLESSONS.filter(l=>(t==='all'||TOPICS.find(x=>x.id===t)?.label.toLowerCase().includes(l.topic.toLowerCase())||TOPICS.find(x=>x.id===t)?.lessons.includes(l.id))&&(!ql||(l.title+' '+l.def+' '+l.factors.map(f=>f.join(' ')).join(' ')+' '+l.takeaways.join(' ')).toLowerCase().includes(ql)));
 const classic=LESSONS.filter(l=>!RLESSONS.some(r=>r.id===l.id)&&(t==='all'||TOPICS.find(x=>x.id===t)?.lessons.includes(l.id))&&(!ql||(l.title+' '+l.job+' '+l.define).toLowerCase().includes(ql)));
 const content=useMemo(()=>pages.filter(x=>x.kind==='content'),[pages]);
 const bp=useMemo(()=>{const tp=TOPICS.find(x=>x.id===t);return content.filter(x=>(t==='all'||tp?.re.test(x.title))&&(!ql||(x.title+' '+x.section).toLowerCase().includes(ql)))},[content,t,ql]);
 const cont=Object.entries(p).filter(([k,a])=>done(a)>0&&done(a)<5&&RLESSONS.some(l=>l.id===k)).sort((a,b)=>done(b[1])-done(a[1]))[0];const CL=cont&&RLESSONS.find(l=>l.id===cont[0]);
 const feat=RLESSONS[0];
 return <div className="ed">
  <div className="ed-top"><div><p className="ed-eye">Learn / Design principles</p><h1 className="ed-h1">Design Rules<i>.</i></h1><p className="ed-lead">Understand the rule, see it in a real example, change it yourself, then use it in a studio. {RLESSONS.length} interactive lessons, plus {classic.length||LESSONS.filter(l=>!RLESSONS.some(r=>r.id===l.id)).length} classic lessons.</p></div>
   <aside className="ed-note" aria-label="The four-step method"><h2>How every lesson works</h2><ol>{['Understand','Observe','Experiment','Apply'].map(s=><li key={s}><b>{s}</b></li>)}</ol><p style={{marginTop:8,color:'var(--mut)'}}>Practise sits between experiment and apply, as a short check.</p></aside></div>
  {CL&&<a className="rl-cont" href={'#/rules/'+CL.id}><span className="ed-mono">Continue learning</span><b>{CL.title}</b><span>{done(cont![1])} of 5 steps done</span><span style={{color:'var(--ed-or)',fontWeight:700}}>Resume →</span></a>}
  <a className="tr-feat" href={'#/rules/'+feat.id}><div className="cv"><div className="rl-featv"><Poster2/></div></div><div><p className="ed-mono" style={{color:'var(--mut)'}}>Featured interactive lesson · Rule 01</p><h2>{feat.title}</h2><p>{feat.def}</p><p className="ed-mono">5 steps · live sliders · quick practice · {done(p[feat.id])?done(p[feat.id])+' of 5 done':'not started'}</p><span className="ed-go" style={{color:'var(--ed-or)'}}>Start the lesson →</span></div></a>
  <div className="ed-bar" style={{marginTop:26}}><label className="ed-search" style={{marginLeft:0,minWidth:300}}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.6"/></svg><input type="search" aria-label="Search rules" placeholder="Search rules: contrast, grid, bleed, easing…" value={q} onChange={e=>setQ(e.target.value)}/></label>
   <select className="ed-sel" aria-label="Topic" value={t} onChange={e=>setT(e.target.value)}><option value="all">All topics</option>{TOPICS.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}</select>
   {(q||t!=='all')&&<button className="ed-chip" onClick={()=>{setQ('');setT('all')}}>Reset</button>}</div>
  <h2 className="ed-mono" style={{margin:'6px 0 14px'}}>Interactive lessons · {native.length}</h2>
  {!native.length&&<p className="ed-empty">No interactive lesson matches{q?' “'+q+'”':''}. Check the classic lessons below or the encyclopedia pages.</p>}
  <div className="ed-grid" style={{['--cols' as any]:3}}>{native.map(l=><article key={l.id} className="ed-card"><a className="cv" href={'#/rules/'+l.id} tabIndex={-1} aria-hidden="true"><Art seed={l.id} ratio="16/8"/></a><div className="bd"><span className="ed-mono" style={{color:'var(--mut)'}}>Rule {String(l.n).padStart(2,'0')} · {l.topic}</span><h3><a href={'#/rules/'+l.id}>{l.title}</a></h3><p>{l.def}</p><div className="ft"><span className="ed-go">Open lesson →</span><span className="ed-mono" style={{color:'var(--mut)'}}>{done(p[l.id])}/5 steps</span></div></div></article>)}</div>
  {!!classic.length&&<><h2 className="ed-mono" style={{margin:'34px 0 14px'}}>Classic lessons · {classic.length}</h2><div className="ed-grid" style={{['--cols' as any]:4}}>{classic.map(l=><article key={l.id} className="ed-card"><div className="bd"><h3><a href={'#/learn/'+l.id}>{l.title}</a></h3><p>{l.job}</p><div className="ft"><span className="ed-go">Open lesson →</span></div></div></article>)}</div></>}
  <details className="rl-further" open={book||!!ql&&bp.length>0&&!native.length} onToggle={e=>setBook((e.target as HTMLDetailsElement).open)}><summary>Further reading in the encyclopedia · {bp.length} pages</summary><p className="ed-mono" style={{textTransform:'none',letterSpacing:0,color:'var(--mut)'}}>Pages are matched by title only. The book is optional reading; the lessons above stand on their own.</p>
   <div className="ed-grid" style={{['--cols' as any]:6}}>{bp.slice(0,24).map(x=><a key={x.pdfPage} href={'#/book/'+x.pdfPage} className="ed-card"><img src={thumb(x.pdfPage)} alt="" loading="lazy" style={{aspectRatio:'210/297',objectFit:'cover'}}/><div className="bd"><p style={{color:'var(--fg)',fontSize:12}}>{x.title}</p></div></a>)}</div>{bp.length>24&&<p className="ed-mono">Showing 24 of {bp.length}. Narrow the search to see more.</p>}</details>
 </div>}
function Poster2(){const l=RLESSONS[0];return <>{l.observe.strong}</>}
function Lesson({L}:{L:RLesson}){
 const{p,mark,reset}=useProg();const prog=p[L.id]||[false,false,false,false,false];const[view,setView]=useState<'weak'|'strong'>('weak');const[seen,setSeen]=useState<string[]>([]);
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(seen.length>=L.factors.length)mark(L.id,0)},[seen.length]);
 const active=(prog.findIndex(x=>!x));const act=active<0?5:active;
 const go=(i:number)=>document.getElementById('rl-'+i)?.scrollIntoView({behavior:'smooth',block:'start'});
 const rel=L.related.map(r=>RLESSONS.find(x=>x.id===r)||null);const relNames:Record<string,string>={hierarchy:'Hierarchy',contrast:'Contrast',balance:'Balance',grid:'Grids & alignment',proximity:'Spacing & proximity',rhythm:'Repetition & rhythm'};
 const idx=RLESSONS.indexOf(L);
 return <div className="ed" ref={ref}>
  <a className="ed-chip" href="#/rules">← All rules</a>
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
  <section id="rl-4" className="rl-apply" aria-labelledby="rl-h4"><h2 id="rl-h4" className="ed-mono"><b>05</b> Apply it</h2><p>Open a real studio on a blank canvas, then use what you just practised. These links open the studio only; no template is loaded for you.</p>
   <div className="rl-ab">{L.apply.map(([l,to])=><a key={l} className="ed-btn" href={'#'+to} onClick={()=>{mark(L.id,4);setIntent({kind:'blank'});setOrigin({to:'/rules/'+L.id,label:'Back to '+L.title})}}>{l} →</a>)}</div></section>
  <div className="ed-top" style={{gridTemplateColumns:'1fr 1fr',marginTop:30}}><section><h2 className="ed-mono">Key takeaways</h2><ul className="rl-tk">{L.takeaways.map(t=><li key={t}>{t}</li>)}</ul>
   {L.classic&&<p style={{marginTop:12}}><a className="ed-chip" href={'#/learn/'+L.classic}>Open the classic lesson with template and exercise →</a></p>}</section>
   <section><h2 className="ed-mono">Related rules</h2><div className="rl-rel">{L.related.map(r=>{const x=rel[L.related.indexOf(r)];return x?<a key={r} href={'#/rules/'+r}>{relNames[r]||x.title}<span>Open lesson →</span></a>:<span key={r} className="rl-soon">{relNames[r]||r}<span>Lesson not written yet</span></span>})}</div></section></div>
  <p className="ed-mono" style={{color:'var(--mut)',textTransform:'none',letterSpacing:0,marginTop:20}}>Sources: {L.sources.map((s,i)=><span key={s.u}>{i?', ':''}<a style={{textDecoration:'underline'}} href={s.u} target="_blank" rel="noopener noreferrer">{s.t}</a></span>)}. Demos are original AMELIO HTML/CSS. Lesson {idx+1} of {RLESSONS.length}.</p>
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
