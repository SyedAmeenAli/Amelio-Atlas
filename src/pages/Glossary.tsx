import {useEffect,useMemo,useRef,useState} from 'react';
import {A} from '../lib/data';
import {termFavs,toggleTermFav,useSavedTick} from '../lib/savedLib';
import {toast} from '../lib/feedback';
import Icon from '../components/Icons';
// Glossary: 151 terms from Part XII (printed folios 273-275). Definitions are the book's own wording, shown unedited.
type T={term:string;def_:string;group:string;key:string};
const ALL:T[]=A.glossary.flatMap(g=>g.terms.map(t=>({...t,group:g.group,key:g.group+'::'+t.term}))).sort((a,b)=>a.term.localeCompare(b.term));
export default function Glossary({q:q0}:{q:string}){
 const read=()=>new URLSearchParams(location.hash.split('?')[1]||'');
 const[q,setQ]=useState(q0);const[g,setG]=useState('');const[favOnly,setFav]=useState(false);const[open,setOpen]=useState<T|null>(null);const tick=useSavedTick();const prev=useRef<Element|null>(null);
 useEffect(()=>setQ(q0),[q0]);
 const favs=useMemo(()=>new Set(termFavs()),[tick]);// eslint-disable-line
 useEffect(()=>{const f=()=>{const t=read().get('term');if(t){const x=ALL.find(a=>a.term.toLowerCase()===t.toLowerCase());if(x)show(x)}};f();window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f)},[]);// eslint-disable-line
 function show(t:T){prev.current=document.activeElement;setOpen(t)}
 const close=()=>{setOpen(null);if(location.hash.includes('term='))history.replaceState(history.state,'','#/glossary');setTimeout(()=>(prev.current as HTMLElement|null)?.focus?.(),0)};
 const L=useMemo(()=>{const s=q.trim().toLowerCase();return ALL.filter(t=>(!g||t.group===g)&&(!favOnly||favs.has(t.key))&&(!s||(t.term+' '+t.def_).toLowerCase().includes(s)))},[q,g,favOnly,favs]);
 const idx=open?L.findIndex(x=>x.key===open.key):-1;
 useEffect(()=>{if(!open)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();close()}};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[open]);// eslint-disable-line
 const letters=useMemo(()=>{const m=new Map<string,T[]>();for(const t of L){const c=t.term[0].toUpperCase();(m.get(c)||m.set(c,[]).get(c)!).push(t)}return[...m.entries()]},[L]);
 const copy=async(t:T)=>{try{await navigator.clipboard.writeText(t.term+': '+t.def_);toast({msg:'Definition copied'})}catch{toast({msg:'Copy was blocked by the browser.',kind:'error'})}};
 const fav=(t:T)=>{const on=toggleTermFav(t.key);toast({msg:on?`Saved “${t.term}”`:`Removed “${t.term}” from Saved`,action:on?{label:'View saved',run:()=>{location.hash='#/saved'}}:{label:'Undo',run:()=>toggleTermFav(t.key)}})};
 const clear=()=>{setQ('');setG('');setFav(false)};
 const related=open?ALL.filter(x=>x.group===open.group&&x.key!==open.key&&(x.def_.toLowerCase().includes(open.term.toLowerCase())||open.def_.toLowerCase().includes(x.term.toLowerCase()))).slice(0,6):[];
 const same=open?ALL.filter(x=>x.group===open.group&&x.key!==open.key).slice(0,8):[];
 return <div className="wrap n9 gl">
  <header className="n9-head"><div><p className="n9-eye">Learn / Language</p><h1 className="n9-h1">Design and technical <em>language.</em></h1>
   <p className="n9-lead">{ALL.length} terms in {A.glossary.length} groups, from Part XII of the book (printed folios 273 to 275). Definitions are the book’s own short wording, unedited.</p></div>
   <aside className="n9-card gl-how"><b className="n9-mono">In the book</b><p className="n9-note" style={{margin:'6px 0 10px'}}>The printed glossary sits on PDF pages 318 to 320.</p><a className="n9-btn n9-sm" href="#/book/318">Open PDF page 318</a></aside></header>
  <div className="n9-bar"><div className="n9-search"><Icon n="search" s={16}/><input className="n9-in" type="search" aria-label="Search the glossary" placeholder="Find a term or a word in a definition" value={q} onChange={e=>setQ(e.target.value)}/>{q&&<button className="n9-icon" aria-label="Clear search" onClick={()=>setQ('')}><Icon n="close" s={14}/></button>}</div>
   <button className="n9-chip" aria-pressed={favOnly} onClick={()=>setFav(!favOnly)}><Icon n="bookmark" s={14}/> Saved only <span className="n9-mono">{ALL.filter(t=>favs.has(t.key)).length}</span></button></div>
  <div className="n9-chips" role="group" aria-label="Groups"><button className="n9-chip" aria-pressed={!g} onClick={()=>setG('')}>All <span className="n9-mono">{ALL.length}</span></button>{A.glossary.map(x=><button key={x.group} className="n9-chip" aria-pressed={g===x.group} onClick={()=>setG(g===x.group?'':x.group)}>{x.group} <span className="n9-mono">{x.terms.length}</span></button>)}</div>
  <p className="n9-note" role="status" style={{margin:'12px 0'}}>{L.length} of {ALL.length} terms{(q||g||favOnly)&&<> · <button className="n9-link" onClick={clear}>Clear all</button></>}</p>
  {!L.length?<div className="n9-empty"><b>No term matches.</b><p>Try one word, or clear the filters.</p><button className="n9-btn" onClick={clear}>Clear filters</button></div>
  :<><nav className="gl-az" aria-label="Jump to letter">{letters.map(([c])=><a key={c} href={'#/glossary'} onClick={e=>{e.preventDefault();document.getElementById('gl-'+c)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}}>{c}</a>)}</nav>
   {letters.map(([c,ts])=><section key={c} id={'gl-'+c} className="gl-sec"><h2 className="gl-l">{c}</h2><div className="gl-list">{ts.map(t=><div key={t.key} className="n9-card gl-row"><button className="gl-main" onClick={()=>show(t)} aria-label={`${t.term}: open definition`}><b>{t.term}</b><span>{t.def_}</span><i className="n9-tag">{t.group}</i></button>
    <button className="n9-icon" aria-pressed={favs.has(t.key)} aria-label={(favs.has(t.key)?'Remove ':'Save ')+t.term} onClick={()=>fav(t)}><Icon n="bookmark" s={16}/></button></div>)}</div></section>)}</>}
  {open&&<><div className="n9-scrim" onClick={close}/><aside className="n9-drawer" role="dialog" aria-modal="true" aria-label={'Term: '+open.term}>
   <div className="n9-dhead"><div><p className="n9-eye">{open.group}</p><h2>{open.term}</h2></div><button className="n9-icon" autoFocus aria-label="Close definition" onClick={close}><Icon n="close" s={18}/></button></div>
   <p className="gl-def">{open.def_}</p><p className="n9-note">The book’s own wording, from Part XII.</p>
   <div className="rs-act"><button className="n9-btn" onClick={()=>copy(open)}><Icon n="copy" s={13}/> Copy</button><button className="n9-btn" aria-pressed={favs.has(open.key)} onClick={()=>fav(open)}><Icon n="bookmark" s={13}/> {favs.has(open.key)?'Saved':'Save'}</button><a className="n9-btn" href="#/book/318">Book page</a></div>
   {related.length>0&&<section className="n9-sec"><h4 className="n9-mono">Mentioned alongside</h4><div className="n9-chips">{related.map(r=><button key={r.key} className="n9-chip" onClick={()=>setOpen(r)}>{r.term}</button>)}</div></section>}
   <section className="n9-sec"><h4 className="n9-mono">More in {open.group}</h4><div className="n9-chips">{same.map(r=><button key={r.key} className="n9-chip" onClick={()=>setOpen(r)}>{r.term}</button>)}</div></section>
   {idx>=0&&<div className="gl-pn"><button className="n9-btn n9-sm" disabled={idx<1} onClick={()=>setOpen(L[idx-1])}>← {L[idx-1]?.term||''}</button><button className="n9-btn n9-sm" disabled={idx>=L.length-1} onClick={()=>setOpen(L[idx+1])}>{L[idx+1]?.term||''} →</button></div>}
  </aside></>}
 </div>}
