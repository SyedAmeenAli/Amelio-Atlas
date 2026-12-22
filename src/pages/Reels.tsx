import {useMemo,useState} from 'react';
import {CHECKED,REELS,REPOS,Reel,Repo,reelUrl,reelsFor,repoOf} from '../lib/reels';
import {REEL_FX,ReelD} from './effectsReels';
import {EASE} from './Effects';
import {toast} from '../lib/feedback';import {rank} from '../lib/match';
import Icon from '../components/Icons';
// Reel Library: every saved reel with its running effects, plus every project behind them. Counts are computed from the data.
const FX=(id:string)=>REEL_FX.filter(e=>e.reel===id);
const KINDS=['All',...new Set(REPOS.map(r=>r.kind))];
const copy=(t:string,what:string)=>{const no=()=>toast({msg:'Copy was blocked by the browser. Select the text and copy it by hand.',kind:'error'});if(!navigator.clipboard)return no();void navigator.clipboard.writeText(t).then(()=>toast(what+' copied'),no)};
export function RepoRow({r,where}:{r:Repo;where?:boolean}){
 return <li className="rl-repo"><div className="rl-rt"><a href={'https://github.com/'+r.n} target="_blank" rel="noreferrer"><b>{r.n}</b><Icon n="ext" s={13}/></a><p>{r.what}</p>
  <p className="n9-note">{r.kind} · {r.lic} · {r.stars.toLocaleString('en')} stars{r.site&&<> · <a href={r.site} target="_blank" rel="noreferrer">Website</a></>}{where&&reelsFor(r.n).map(x=><span key={x.id}> · in “{x.title}”</span>)}</p>{r.note&&<p className="rl-warn">{r.note}</p>}</div>
  <div className="rl-cmd">{r.cmd&&<><code>{r.cmd}</code><button className="n9-btn sm" onClick={()=>copy(r.cmd!,'Command')} aria-label={'Copy command for '+r.n}><Icon n="copy" s={14}/>Copy command</button></>}
   <button className="n9-btn sm" onClick={()=>copy(`Look at https://github.com/${r.n} (${r.what} Licence: ${r.lic}). Read its README and licence first, tell me in simple words what it would add to this project and whether it fits, then wait for my OK before installing anything.`,'Prompt')} aria-label={'Copy prompt about '+r.n}><Icon n="copy" s={14}/>Copy prompt</button></div></li>}
function Card({r}:{r:Reel}){
 const fx=FX(r.id);const[sel,setSel]=useState(0);const[on,setOn]=useState(false);const e:ReelD|undefined=fx[sel];
 return <article className="n9-card rl-card" id={'reel-'+r.id}><header><div><h2>{r.title}</h2><p className="n9-note">Reel by @{r.by}{fx.length?` · ${fx.length} effect${fx.length>1?'s':''} rebuilt`:''}{r.repos?` · ${r.repos.length} project${r.repos.length>1?'s':''}`:''}</p></div>
   <a className="n9-btn sm" href={reelUrl(r.id)} target="_blank" rel="noreferrer">Watch reel<Icon n="ext" s={13}/></a></header>
  <div className="rl-two"><p><b>What you see</b>{r.see}</p><p><b>What to take from it</b>{r.take}</p></div>
  {e&&<div className="rl-play"><div className="n9-chips" role="group" aria-label={'Effects from '+r.title}>{fx.map((x,i)=><button key={x.id} className="n9-chip" aria-pressed={on&&i===sel} onClick={()=>{setSel(i);setOn(true)}}>{x.name}</button>)}</div>
   {on?<div className="rl-stage">{e.r({dur:400,ease:EASE[0][1],k:50,rm:matchMedia('(prefers-reduced-motion: reduce)').matches})}</div>:<button className="rl-start" onClick={()=>setOn(true)}><Icon n="play" s={18}/>Play {fx.length>1?`all ${fx.length} here`:'it here'}</button>}
   <div className="rl-act">{on&&<><p>{e.desc}</p><a className="n9-btn sm pri" href={'#/effects?fx='+e.id}>Get “{e.name}”</a></>}{fx.length>1&&<a className="n9-btn sm" href={'#/effects?reel='+r.id}>Open all {fx.length} in the Lab</a>}</div></div>}
  {r.links&&<ul className="rl-list">{r.links.map(l=><li key={l.url} className="rl-repo"><div className="rl-rt"><a href={l.url} target="_blank" rel="noreferrer"><b>{l.name}</b><Icon n="ext" s={13}/></a><p>{l.what}</p>{l.note&&<p className="rl-warn">{l.note}</p>}</div></li>)}</ul>}
  {r.repos&&(r.repos.length>3?<details><summary>{r.repos.length} projects from this reel</summary><ul className="rl-list">{r.repos.map(n=><RepoRow key={n} r={repoOf(n)}/>)}</ul></details>:<ul className="rl-list">{r.repos.map(n=><RepoRow key={n} r={repoOf(n)}/>)}</ul>)}
  {r.miss&&<p className="rl-warn">{r.miss}</p>}</article>}
export default function Reels(){
 const[tab,setTab]=useState<'reels'|'repos'>(location.hash.includes('tab=projects')?'repos':'reels');const[q,setQ]=useState('');const[kind,setKind]=useState('All');const w=q.trim().toLowerCase();
 const go=(t:'reels'|'repos')=>{setTab(t);history.replaceState(null,'',t==='repos'?'#/reels?tab=projects':'#/reels')};
 const reels=useMemo(()=>w?rank(w,REELS,r=>[[r.title,3],[r.by,2],[FX(r.id).map(e=>e.name).join(' '),2],[[r.see,r.take,...(r.repos||[]),...FX(r.id).map(e=>e.desc)].join(' '),1]]):REELS,[w]);
 const repos=useMemo(()=>(w?rank(w,REPOS,r=>[[r.n,2],[r.what,1.5],[r.kind+' '+r.lic,1]]):REPOS).filter(r=>kind==='All'||r.kind===kind),[w,kind]);
 const n=tab==='reels'?reels.length:repos.length;
 return <div className="wrap n9 rl"><header className="n9-head"><div><p className="n9-eye">Create / Reel Library</p><h1 className="n9-h1">Your reels, <em>ready to use.</em></h1>
   <p className="n9-lead">The {REELS.length} reels you saved, what to learn from each, and their effects rebuilt so you can play, change and copy them. The projects behind them are here too, with their licence.</p></div>
   <p className="n9-mono" style={{margin:0}}>{REELS.length} reels · {REEL_FX.filter(e=>e.reel).length} effects · {REPOS.length} projects</p></header>
  <div className="n9-bar"><div className="n9-search"><Icon n="search" s={16}/><input className="n9-in" type="search" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search reels, effects and projects" placeholder="Search effect, creator or project…"/></div>
   <div className="n9-chips" role="group" aria-label="Show"><button className="n9-chip" aria-pressed={tab==='reels'} onClick={()=>go('reels')}>Reels<small>{reels.length}</small></button><button className="n9-chip" aria-pressed={tab==='repos'} onClick={()=>go('repos')}>Projects<small>{REPOS.length}</small></button></div>
   <a className="n9-btn sm" href="#/effects?reel=all">Open all effects in the Lab</a></div>
  {tab==='repos'&&<div className="n9-chips" role="group" aria-label="Kind of project" style={{marginBottom:14}}>{KINDS.map(k=><button key={k} className="n9-chip" aria-pressed={kind===k} onClick={()=>setKind(k)}>{k}</button>)}</div>}
  <p className="n9-note" role="status">{n?`Showing ${n} ${tab==='reels'?'reel':'project'}${n===1?'':'s'}.`:''}</p>
  {!n?<div className="n9-empty"><h3>Nothing matches “{q}”</h3><p>Try a shorter word such as “card”, “text” or “logo”.</p><button className="n9-btn pri" onClick={()=>{setQ('');setKind('All')}}>Clear search</button></div>
  :tab==='reels'?<div className="rl-grid">{reels.map(r=><Card key={r.id} r={r}/>)}</div>:<ul className="rl-list n9-card rl-all">{repos.map(r=><RepoRow key={r.n} r={r} where/>)}</ul>}
  <p className="n9-note" style={{marginTop:24}}>All effects are original AMELIO code written after watching the reels. No code, artwork or footage was copied. Credit for the ideas belongs to the creators named above. Stars, licences and commands were read from GitHub on {CHECKED} and will change over time.</p></div>}
