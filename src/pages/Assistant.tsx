import {useEffect,useRef,useState} from 'react';
import {download} from '../lib/io';
import {BRIEF_TYPES,BriefIn,Passage,Result,Status,Task,getStatus,localAsk,localBrief,localConcepts,localExplain,mk,passagesFor,runAi} from '../lib/ai';
import {loadPages,loadText} from '../lib/data';
const TABS:[Task,string,string][]=[['ask','Ask the book','Question about the encyclopedia'],['explain','Explain a page','Plain-language note for one page'],['brief','Design brief','From a short form'],['concepts','Concept directions','Three starting routes']];
const LABEL={ai:'AI-written',procedural:'Rule-based (no model)',search:'Search result (no model)'} as const;
const blank:BriefIn={name:'',type:'Website',audience:'',goal:'',tone:'',constraints:'',deliverables:''};
export default function Assistant(){
 const[st,setSt]=useState<Status|null>(null);const[tab,setTab]=useState<Task>('ask');const[q,setQ]=useState('');const[pg,setPg]=useState('18');const[b,setB]=useState<BriefIn>(blank);
 const[useAi,setUseAi]=useState(true);const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const[res,setRes]=useState<Result[]>([]);const ac=useRef<AbortController|null>(null);
 useEffect(()=>{getStatus().then(setSt)},[]);
 const live=!!st?.active;const ai=live&&useAi;const prov=st?.providers.find(p=>p.id===st.active);
 const cancel=()=>ac.current?.abort();
 const add=(r:Result)=>setRes(x=>[r,...x]);
 async function run(){setErr('');setBusy(true);ac.current=new AbortController();
  try{
   if(tab==='ask'){const t=q.trim();if(!t)throw new Error('Type a question first.');
    if(ai){const ps=await passagesFor(t,5);if(!ps.length)throw new Error('No page text matched, so there is nothing to base an answer on. Try other words.');const r=await runAi('ask',t,ps,ac.current.signal);add(mk('ask',t,r.text+'\n\nPages sent to the model: '+ps.map(p=>'p.'+p.pdf).join(', '),'ai',r.provider,r.model))}
    else add(mk('ask',t,await localAsk(t),'search'))}
   else if(tab==='explain'){const n=Math.round(+pg);const pages=await loadPages();if(!n||n<1||n>pages.length)throw new Error(`Enter a PDF page from 1 to ${pages.length}.`);
    if(ai){const text=await loadText();const ps:Passage[]=[{pdf:n,title:pages[n-1].title,text:(text[n]||'').replace(/\s+/g,' ').trim()}];if(ps[0].text.length<40)throw new Error('This page has almost no extractable text (it is mostly picture), so a model has nothing to explain.');const r=await runAi('explain',`Explain PDF page ${n}: ${ps[0].title}`,ps,ac.current.signal);add(mk('explain',`p.${n} ${ps[0].title}`,r.text,'ai',r.provider,r.model))}
    else add(mk('explain',`p.${n}`,await localExplain(n),'procedural'))}
   else if(tab==='brief'){if(!b.goal.trim())throw new Error('Describe the goal first.');
    if(ai){const input=Object.entries(b).map(([k,v])=>`${k}: ${v||'(not provided)'}`).join('\n');const ps=await passagesFor(`${b.type} ${b.tone} ${b.goal}`,4);const r=await runAi('brief',input,ps,ac.current.signal);add(mk('brief',b.name||'Design brief',r.text,'ai',r.provider,r.model))}
    else add(mk('brief',b.name||'Design brief',await localBrief(b),'procedural'))}
   else{const t=q.trim();if(!t)throw new Error('Describe the project first.');
    if(ai){const ps=await passagesFor(t,3);const r=await runAi('concepts',t,ps,ac.current.signal);add(mk('concepts',t.slice(0,60),r.text,'ai',r.provider,r.model))}
    else add(mk('concepts',t.slice(0,60),await localConcepts(t),'procedural'))}
  }catch(e:any){setErr(e.message||'Something went wrong.')}finally{setBusy(false);ac.current=null}}
 const set=(k:keyof BriefIn)=>(e:{target:{value:string}})=>setB(x=>({...x,[k]:e.target.value}));
 const fld=(k:keyof BriefIn,l:string,rows=2)=><label style={{display:'grid',gap:4,fontSize:13}}>{l}<textarea rows={rows} value={b[k]} onChange={set(k)} style={{font:'inherit',padding:8,border:'1px solid var(--bd)',borderRadius:8,background:'transparent',color:'inherit'}}/></label>;
 return <div className="page" style={{maxWidth:980,margin:'0 auto',padding:'24px 20px 80px'}}>
  <h1 style={{marginBottom:4}}>Assistant</h1>
  <p style={{maxWidth:680,marginTop:0}}>Questions, page explanations, briefs and concept starters. Everything works without an AI model; where a model is connected the result says so, and where one is not, the result is labelled as a search or a rule-based template.</p>
  <section className="card" aria-label="AI connection status" style={{marginBottom:16}}>
   {st===null?<p role="status" style={{margin:0}}>Checking for an AI server…</p>:live?<>
    <p style={{margin:0}}><strong>Connected:</strong> {prov?.label}, model <code>{prov?.model}</code>{prov?.local?' (runs on this computer)':''}. Page text and your input are sent to that provider when you run a task with “Use the AI model” on.</p>
    <label style={{display:'flex',gap:8,marginTop:8,alignItems:'center'}}><input type="checkbox" checked={useAi} onChange={e=>setUseAi(e.target.checked)}/>Use the AI model (turn off to use only the local tools)</label></>
   :<><p style={{margin:0}}><strong>No AI model connected.</strong> {st.reachable?'The AI server is running but no provider is configured.':'No AI server was found at this address (static hosting has none).'} The tools below use local search and templates only. To connect a model, see <code>SETUP_REQUIRED.md</code>: keys live on the server, never in this page.</p></>}
  </section>
  <div role="tablist" aria-label="Assistant tools" style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:12}}>
   {TABS.map(([k,l,s])=><button key={k} role="tab" aria-selected={tab===k} className={'chip'+(tab===k?' on':'')} onClick={()=>{setTab(k);setErr('')}} title={s}>{l}</button>)}</div>
  <section className="card" role="tabpanel" aria-label={TABS.find(t=>t[0]===tab)![1]}>
   {tab==='ask'&&<label style={{display:'grid',gap:6}}>Your question<input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!busy&&run()} placeholder="e.g. How do I choose a type scale for a dashboard?" style={{font:'inherit',padding:10,border:'1px solid var(--bd)',borderRadius:8,background:'transparent',color:'inherit'}}/></label>}
   {tab==='explain'&&<label style={{display:'grid',gap:6,maxWidth:260}}>PDF page (1–405)<input type="number" min={1} max={405} value={pg} onChange={e=>setPg(e.target.value)} style={{font:'inherit',padding:10,border:'1px solid var(--bd)',borderRadius:8,background:'transparent',color:'inherit'}}/></label>}
   {tab==='concepts'&&<label style={{display:'grid',gap:6}}>Describe the project (what, for whom, mood)<textarea rows={3} value={q} onChange={e=>setQ(e.target.value)} placeholder="e.g. A calm booking app for a physiotherapy clinic, trusted and friendly" style={{font:'inherit',padding:10,border:'1px solid var(--bd)',borderRadius:8,background:'transparent',color:'inherit'}}/></label>}
   {tab==='brief'&&<div style={{display:'grid',gap:10,gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))'}}>
    <label style={{display:'grid',gap:4,fontSize:13}}>Project name<input value={b.name} onChange={set('name')} style={{font:'inherit',padding:8,border:'1px solid var(--bd)',borderRadius:8,background:'transparent',color:'inherit'}}/></label>
    <label style={{display:'grid',gap:4,fontSize:13}}>Type<select value={b.type} onChange={set('type')} style={{font:'inherit',padding:8,border:'1px solid var(--bd)',borderRadius:8,background:'transparent',color:'inherit'}}>{BRIEF_TYPES.map(t=><option key={t}>{t}</option>)}</select></label>
    {fld('goal','Goal (required)')}{fld('audience','Audience')}{fld('tone','Tone and mood')}{fld('constraints','Constraints')}{fld('deliverables','Deliverables (one per line; blank uses a standard list)',3)}</div>}
   <div style={{display:'flex',gap:8,marginTop:12,alignItems:'center',flexWrap:'wrap'}}>
    <button className="btn" onClick={run} disabled={busy}>{busy?'Working…':ai?'Run with AI model':'Run local tool'}</button>
    {busy&&<button className="btn ghost" onClick={cancel}>Cancel</button>}
    <span className="mono" style={{fontSize:12,opacity:.75}}>{ai?'Result will be labelled AI-written.':'No model involved. Result will be labelled as search or rule-based.'}</span></div>
   {err&&<p role="alert" style={{color:'var(--accent,#b94e35)',margin:'10px 0 0'}}>{err}</p>}
  </section>
  <div aria-live="polite" style={{marginTop:16,display:'grid',gap:12}}>
   {res.map(r=><article key={r.id} className="card" aria-label={'Result: '+r.title}>
    <header style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',marginBottom:8}}>
     <span className="mono" style={{fontSize:11,padding:'2px 8px',borderRadius:999,border:'1px solid var(--bd)',background:r.kind==='ai'?'var(--ink)':'transparent',color:r.kind==='ai'?'var(--ivory)':'inherit'}}>{LABEL[r.kind]}{r.kind==='ai'?` · ${r.provider} · ${r.model}`:''}</span>
     <strong>{TABS.find(t=>t[0]===r.task)![1]}: {r.title}</strong><span style={{opacity:.6,fontSize:12}}>{r.at}</span></header>
    <pre style={{whiteSpace:'pre-wrap',font:'inherit',margin:0}}>{r.body}</pre>
    <div style={{display:'flex',gap:8,marginTop:10,flexWrap:'wrap'}}>
     <button className="chip" onClick={()=>navigator.clipboard?.writeText(r.body)}>Copy</button>
     <button className="chip" onClick={()=>download(`atlas-${r.task}-${r.id}.md`,`${LABEL[r.kind]}${r.kind==='ai'?' ('+r.provider+', '+r.model+')':''}\n\n${r.body}\n`,'text/markdown')}>Download .md</button>
     <button className="chip" onClick={()=>setRes(x=>x.filter(y=>y.id!==r.id))}>Remove</button></div>
    {r.kind==='ai'&&<p style={{fontSize:12,opacity:.7,margin:'8px 0 0'}}>Written by a model from the passages shown. Check page references before relying on them.</p>}
   </article>)}
   {!res.length&&<p style={{opacity:.7}}>No results yet.</p>}
  </div>
 </div>
}
