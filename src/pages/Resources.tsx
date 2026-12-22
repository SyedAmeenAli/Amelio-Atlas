import {useEffect,useMemo,useRef,useState} from 'react';
import {A,Resource} from '../lib/data';
import {useStore} from '../lib/useStore';
import {hostOf,resNotes,setResNote,toggleResource,useSavedTick} from '../lib/savedLib';
import {toast} from '../lib/feedback';import {rank} from '../lib/match';
import Icon from '../components/Icons';
// Resources: the 129 records from Appendix A, Appendix C and the Appendix F research library. Status wording only says what the data records.
function status(r:Resource):{label:string;tone:'ok'|'warn'|'bad';why:string}{
 const s=r.status;
 if(s.startsWith('reachable'))return{label:'Checked',tone:'ok',why:`The address answered a script check${r.checked?' on '+r.checked:''}. That does not say anything about the quality of the site.`};
 if(s.startsWith('checked on GitHub'))return{label:'Checked on GitHub',tone:'ok',why:`The repository was looked up through the GitHub API${r.checked?' on '+r.checked:''}. Check its own licence page before you reuse anything.`};
 if(s.startsWith('unreachable')){const c=s.match(/\((\d+)\)/);return{label:'Not reached by script',tone:'bad',why:`A script request returned ${c?'HTTP '+c[1]:'an error'}. Many sites refuse scripts but open fine in a browser, so try the link yourself.`}}
 return{label:'Unverified',tone:'warn',why:'The entry came from the book’s directory and its address was not checked by script.'}}
const TYPE_LABEL:Record<string,string>={reference:'Reference',website:'Website',repository:'Repository'};
const tl=(t:string)=>TYPE_LABEL[t]||t;
export default function Resources({q:q0}:{q:string}){
 const read=()=>new URLSearchParams(location.hash.split('?')[1]||'');
 const[q,setQ]=useState(q0);const[type,setType]=useState('');const[cat,setCat]=useState('');const[st,setSt]=useState('');const[saved,setSaved]=useState(false);const[sort,setSort]=useState<'name'|'type'>('name');
 const[open,setOpen]=useState<Resource|null>(null);const store=useStore();const tick=useSavedTick();const prev=useRef<Element|null>(null);const[note,setNote]=useState('');
 useEffect(()=>setQ(q0),[q0]);
 const all=A.resources;
 useEffect(()=>{const f=()=>{const id=read().get('open');if(id){const r=all.find(x=>x.id===id);if(r)show(r)}};f();window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f)},[]);// eslint-disable-line
 function show(r:Resource){prev.current=document.activeElement;setNote(resNotes()[r.id]||'');setOpen(r)}
 const close=()=>{setOpen(null);if(location.hash.includes('open='))history.replaceState(history.state,'','#/resources');setTimeout(()=>(prev.current as HTMLElement|null)?.focus?.(),0)};
 useEffect(()=>{if(!open)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();close()}};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[open]);// eslint-disable-line
 const types=[...new Set(all.map(r=>r.type))];
 const cats=useMemo(()=>[...new Set(all.map(r=>r.category))].sort(),[]);// eslint-disable-line
 const L=useMemo(()=>{const l=(q.trim()?rank(q,all,r=>[[r.name,3],[r.category,2],[r.description+' '+r.study,1.2],[hostOf(r.url),1]]):all).filter(r=>(!type||r.type===type)&&(!cat||r.category===cat)&&(!st||status(r).label===st)&&(!saved||store.resBookmarks.includes(r.id)));
  if(q.trim()&&sort==='name')return l;return [...l].sort((a,b)=>sort==='type'?a.type.localeCompare(b.type)||a.name.localeCompare(b.name):a.name.localeCompare(b.name))},[q,type,cat,st,saved,sort,store.resBookmarks]);// eslint-disable-line
 const nUrl=new Set(all.map(r=>(r.url||'').trim().replace(/^https?:\/\/(www\.)?/i,'').replace(/[\/#?]+$/,'').toLowerCase()).filter(Boolean)).size;
 const copy=async(r:Resource)=>{try{await navigator.clipboard.writeText(r.url);toast({msg:'Link copied'})}catch{toast({msg:'Copy was blocked by the browser. Select the link in the panel and copy it by hand.',kind:'error'})}};
 const clear=()=>{setQ('');setType('');setCat('');setSt('');setSaved(false)};const filtered=!!(q||type||cat||st||saved);
 const notes=useMemo(()=>resNotes(),[tick,open]);// eslint-disable-line
 return <div className="wrap n9 rs">
  <header className="n9-head"><div><p className="n9-eye">Learn / Sources</p><h1 className="n9-h1">Sources worth <em>studying.</em></h1>
   <p className="n9-lead">{all.length} records from Appendix A, Appendix C and the Appendix F research library ({nUrl} distinct addresses). Each shows what was actually checked. Nothing here is an endorsement, and licences are never assumed.</p></div>
   <aside className="n9-card rs-how"><b className="n9-mono">Reading the status</b><ul><li><span className="n9-tag ok">Checked</span> address answered</li><li><span className="n9-tag warn">Unverified</span> not checked</li><li><span className="n9-tag bad">Not reached</span> a script was refused</li></ul></aside></header>
  <div className="n9-bar"><div className="n9-search"><Icon n="search" s={16}/><input className="n9-in" type="search" aria-label="Search resources" placeholder="Search name, topic, study note or site" value={q} onChange={e=>setQ(e.target.value)}/>{q&&<button className="n9-icon" aria-label="Clear search" onClick={()=>setQ('')}><Icon n="close" s={14}/></button>}</div>
   <label className="n9-note">Category <select className="n9-in" value={cat} onChange={e=>setCat(e.target.value)} aria-label="Category"><option value="">All categories</option>{cats.map(c=><option key={c}>{c}</option>)}</select></label>
   <label className="n9-note">Sort <select className="n9-in" value={sort} onChange={e=>setSort(e.target.value as any)} aria-label="Sort"><option value="name">{q.trim()?'Best match':'A to Z'}</option><option value="type">Type, then A to Z</option></select></label>
   <button className="n9-chip" aria-pressed={saved} onClick={()=>setSaved(!saved)}><Icon n="bookmark" s={14}/> Saved only</button></div>
  <div className="n9-chips" role="group" aria-label="Type and status">
   <button className="n9-chip" aria-pressed={!type} onClick={()=>setType('')}>All types <span className="n9-mono">{all.length}</span></button>{types.map(x=><button key={x} className="n9-chip" aria-pressed={type===x} onClick={()=>setType(type===x?'':x)}>{tl(x)} <span className="n9-mono">{all.filter(r=>r.type===x).length}</span></button>)}
   <span className="n9-sep" aria-hidden="true"/>{['Checked','Checked on GitHub','Unverified','Not reached by script'].map(s=><button key={s} className="n9-chip" aria-pressed={st===s} onClick={()=>setSt(st===s?'':s)}>{s} <span className="n9-mono">{all.filter(r=>status(r).label===s).length}</span></button>)}</div>
  <p className="n9-note" role="status" style={{margin:'12px 0'}}>{L.length} of {all.length} resources{filtered&&<> · <button className="n9-link" onClick={clear}>Clear all</button></>}</p>
  {!L.length?<div className="n9-empty"><b>{saved&&!filtered?'':'No resources match these filters.'}{saved&&' Nothing saved here yet.'}</b><p>{q?<>These are only the sources from the book. <a className="n9-link" href={'#/find?q='+encodeURIComponent(q)}>Search “{q}” in the Open Source Finder</a>.</>:'Use the bookmark on a card to keep it in Saved.'}</p><button className="n9-btn" onClick={clear}>Clear filters</button></div>
  :<div className="rs-grid">{L.map(r=>{const s=status(r);const bm=store.resBookmarks.includes(r.id);return <article key={r.id} className="n9-card rs-card">
   <div className="rs-top"><span className="n9-tag">{tl(r.type)}</span><span className={'n9-tag '+s.tone}>{s.label}</span><button className="n9-icon rs-bm" aria-pressed={bm} aria-label={(bm?'Remove ':'Save ')+r.name+(bm?' from Saved':'')} onClick={()=>toggleResource(r.id,r.name)}><Icon n="bookmark" s={16}/></button></div>
   <h3><button className="rs-open" onClick={()=>show(r)}>{r.name}</button></h3><p className="n9-note">{r.category}{r.url&&' · '+hostOf(r.url)}</p>
   <p className="rs-desc">{r.description}</p>{notes[r.id]&&<p className="n9-note rs-has"><Icon n="edit" s={12}/> You have a note</p>}
   <div className="rs-act"><button className="n9-btn n9-sm" onClick={()=>show(r)}>Details</button>{r.url?<a className="n9-btn n9-sm" href={r.url} target="_blank" rel="noreferrer noopener">Open site <Icon n="ext" s={12}/></a>:<span className="n9-note">No link recorded</span>}</div></article>})}</div>}
  {open&&(()=>{const s=status(open);const bm=store.resBookmarks.includes(open.id);const book=open.pdfPage&&open.pdfPage>=1&&open.pdfPage<=405?open.pdfPage:0;return <><div className="n9-scrim" onClick={close}/><aside className="n9-drawer" role="dialog" aria-modal="true" aria-label={'Resource: '+open.name}>
   <div className="n9-dhead"><div><p className="n9-eye">{tl(open.type)} · {open.category}</p><h2>{open.name}</h2></div><button className="n9-icon" autoFocus aria-label="Close details" onClick={close}><Icon n="close" s={18}/></button></div>
   <p className="rs-desc">{open.description}</p>
   {open.study&&open.study!==open.description&&<section className="n9-sec"><h4 className="n9-mono">What to study</h4><p>{open.study}</p></section>}
   <section className="n9-sec"><h4 className="n9-mono">Status</h4><p><span className={'n9-tag '+s.tone}>{s.label}</span></p><p className="n9-note">{s.why}</p><p className="n9-note">Source in the book: {open.source||'not recorded'}.</p></section>
   <section className="n9-sec"><h4 className="n9-mono">Link</h4>{open.url?<p className="rs-url">{open.url}</p>:<p className="n9-note">No address was recorded for this entry.</p>}
    <div className="rs-act">{open.url&&<><a className="n9-btn n9-pri" href={open.url} target="_blank" rel="noreferrer noopener">Open site <Icon n="ext" s={13}/></a><button className="n9-btn" onClick={()=>copy(open)}><Icon n="copy" s={13}/> Copy link</button></>}
    <button className="n9-btn" aria-pressed={bm} onClick={()=>toggleResource(open.id,open.name)}><Icon n="bookmark" s={13}/> {bm?'Saved':'Save'}</button>{book>0&&<a className="n9-btn" href={`#/book/${book}`}>Book page {book}</a>}</div></section>
   <section className="n9-sec"><label className="n9-mono" htmlFor="rsnote">Your note</label><textarea id="rsnote" className="n9-in" rows={4} placeholder="Why you saved it, or what to look at first. Stays in this browser." value={note} onChange={e=>setNote(e.target.value)} onBlur={()=>{if((resNotes()[open.id]||'')!==note.trim()&&!(note===''&&!resNotes()[open.id])){setResNote(open.id,note);toast({msg:note.trim()?'Note saved':'Note removed'})}}}/></section>
  </aside></>})()}
 </div>}
