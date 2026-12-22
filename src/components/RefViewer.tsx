import {useEffect,useRef,useState} from 'react';
import SendTo from './SendTo';
import {workFromFile} from '../lib/sendWork';
import {isVam,unsplashUsed} from '../lib/openSources';
// The one Gallery reference viewer: a centred dialog over the Gallery. It never resizes the canvas behind it.
// Image on the left (always object-fit: contain, so portrait pages and wide posters keep their shape), details on the right.
// Focus moves in, Tab is trapped, Escape closes, focus returns to the card that opened it.
export type RV={id:string;src:string;cat:string;title:string;creator:string;license:string;licenseUrl:string;source:string;thumb:string;full?:string;ratio:number;href?:string;desc?:string;tags?:string[];topicLabel?:string;kind?:string;by?:string;dl?:string};
const host=(u:string)=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return ''}};
const SRCN:Record<string,string>={book:'AMELIO book page',openverse:'Openverse',wikimedia:'Wikimedia Commons',pexels:'Pexels',unsplash:'Unsplash'};
export default function RefViewer({c,pos,total,onClose,onStep,boards,onSave,savedIn,related,onOpenRelated,onMoreLike,flash,tools}:{c:RV;pos:number;total:number;onClose:()=>void;onStep:(d:number)=>void;boards:string[];onSave:(board:string)=>void;savedIn:string[];related:RV[];onOpenRelated:(r:RV)=>void;onMoreLike:()=>void;flash:(m:string)=>void;tools:[string,string][]}){
 const dlg=useRef<HTMLDivElement>(null);const closeBtn=useRef<HTMLButtonElement>(null);const[pick,setPick]=useState(boards.includes('Moodboard')?'Moodboard':boards[0]||'Moodboard');const[nb,setNb]=useState('');const[bad,setBad]=useState(false);
 useEffect(()=>{const prev=document.activeElement as HTMLElement|null;const id=c.id;document.documentElement.classList.add('rv-lock');closeBtn.current?.focus();
  return()=>{document.documentElement.classList.remove('rv-lock');const back=prev&&document.contains(prev)?prev:document.querySelector<HTMLElement>('[data-card="'+CSS.escape(id)+'"] .gcv-i');back?.focus({preventScroll:true})}},[]);// eslint-disable-line
 useEffect(()=>{setBad(false)},[c.id]);
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(document.querySelector('.sh-menu'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();onClose();return}
  if(e.key==='ArrowLeft'&&!(e.target as HTMLElement).closest('input,select,textarea')){e.preventDefault();onStep(-1)}
  if(e.key==='ArrowRight'&&!(e.target as HTMLElement).closest('input,select,textarea')){e.preventDefault();onStep(1)}
  if(e.key==='Tab'&&dlg.current){const f=[...dlg.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}};
  window.addEventListener('keydown',k,true);return()=>window.removeEventListener('keydown',k,true)},[onClose,onStep]);
 const book=c.src==='book';const big=book?c.thumb.replace('./thumbs/','./pages/'):c.src==='wikimedia'?c.thumb.replace(/\/(\d+)px-/,'/1200px-'):(c.full||c.thumb);
 const credit=book?`"${c.title}", AMELIO Design Encyclopedia (AMELIO original work). ${location.origin+location.pathname}#${c.href||''}`:`"${c.title}" by ${c.creator}, ${c.license}${c.licenseUrl?' ('+c.licenseUrl+')':''}. Source: ${c.source}`;
 const link=book?location.origin+location.pathname+'#'+(c.href||''):c.source;
 /** a copy for a studio; the maker and the licence travel in its name */
 const copy=async()=>{const b=await fetch(bad?c.thumb:big,{credentials:'omit'}).then(r=>r.ok?r.blob():null).catch(()=>null);if(!b)throw new Error('The website that holds this picture does not allow copies. Open the original source and download it there.');const w=await workFromFile(new File([b],'reference',{type:b.type}));unsplashUsed(c.id,c.dl);return{...w,name:book?c.title:`${c.title.slice(0,40)} (${c.creator}, ${c.license})`}};
 const tags=[c.topicLabel,...(c.tags||[]).filter(t=>t&&t.length<24).slice(0,6)].filter(Boolean) as string[];
 const lic=book?'AMELIO original work':c.license;
 return <div className="rv-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
  <div className="rv" role="dialog" aria-modal="true" aria-labelledby="rv-t" ref={dlg}>
   <button ref={closeBtn} className="rv-x" onClick={onClose} aria-label="Close reference viewer" title="Close (Esc)"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg></button>
   <div className="rv-img">
    <div className="rv-stage"><img key={c.id+bad} src={bad?c.thumb:big} alt={c.title+(book?' (AMELIO encyclopedia page)':'')} onError={()=>{if(!bad)setBad(true)}} decoding="async"/></div>
    <div className="rv-nav"><button onClick={()=>onStep(-1)} disabled={total<2} aria-label="Previous reference" title="Previous (←)">‹</button><span className="rv-mono" aria-live="polite">{pos>0?pos:'–'} / {total}</span><button onClick={()=>onStep(1)} disabled={total<2} aria-label="Next reference" title="Next (→)">›</button></div>
   </div>
   <div className="rv-side">
    <p className="rv-kick">{book?'AMELIO book page':c.kind||SRCN[c.src]||'Museum'}{c.topicLabel?' · '+c.topicLabel:''}</p>
    <h2 id="rv-t" className="rv-t">{c.title}</h2>
    {c.desc&&<p className="rv-desc">{c.desc}</p>}
    <dl className="rv-f">
     <div><dt>Creator</dt><dd>{book?'AMELIO Design Encyclopedia':c.by?<a href={c.by} target="_blank" rel="noreferrer noopener">{c.creator}</a>:c.creator}</dd></div>
     <div><dt>Source</dt><dd>{book?<a href={'#'+c.href}>Book page {c.id.slice(3)}</a>:<a href={c.source} target="_blank" rel="noreferrer noopener">{host(c.source)||c.kind||SRCN[c.src]}</a>}</dd></div>
     <div><dt>Licence</dt><dd>{!book&&c.licenseUrl?<a href={c.licenseUrl} target="_blank" rel="noreferrer noopener">{lic}</a>:lic}</dd></div>
    </dl>
    {tags.length>0&&<ul className="rv-tags" aria-label="Tags">{tags.map(t=><li key={t}>{t}</li>)}</ul>}
    <div className="rv-save"><label htmlFor="rv-b">Save to collection</label>
     <div className="rv-row"><select id="rv-b" className="in" value={pick} onChange={e=>setPick(e.target.value)}>{[...new Set(['Moodboard',...boards])].map(b=><option key={b}>{b}</option>)}</select><button className="rv-btn acc" onClick={()=>onSave(pick)}>{savedIn.includes(pick)?'Saved':'Save'}</button></div>
     <div className="rv-row"><input className="in" placeholder="New collection name" value={nb} onChange={e=>setNb(e.target.value)} aria-label="New collection name"/><button className="rv-btn" disabled={!nb.trim()} onClick={()=>{const n=nb.trim();onSave(n);setPick(n);setNb('')}}>Create and save</button></div>
     {savedIn.length>0&&<p className="rv-note">In: {savedIn.join(', ')}. <a href="#/collections">Open Collections</a></p>}</div>
    <div className="rv-act">{book?<a className="rv-btn" href={'#'+c.href} onClick={onClose}>Open book page</a>:<a className="rv-btn" href={c.source} target="_blank" rel="noreferrer noopener">Open original source</a>}
     <button className="rv-btn" onClick={()=>{navigator.clipboard?.writeText(link);flash('Link copied')}}>Copy link</button>
     <button className="rv-btn" onClick={()=>{navigator.clipboard?.writeText(credit);flash('Credit copied')}}>Copy credit</button>
     {!isVam(c.source)&&<SendTo studio="Moodboard" get={copy} cls="rv-btn" part="this picture. Check its licence before you publish it"/>}<button className="rv-btn" onClick={onMoreLike}>More like this</button></div>{isVam(c.source)&&<p className="rv-note">For ideas and study only. The V&A does not allow copies or client work, so this picture cannot be sent to a studio.</p>}
    {related.length>0&&<div className="rv-rel"><h3>Related references</h3><div>{related.map(r=><button key={r.id} onClick={()=>onOpenRelated(r)} aria-label={'Open '+r.title}><img src={r.thumb} alt="" loading="lazy"/></button>)}</div></div>}
    <p className="rv-note rv-use">Study this for composition, colour and type. Reuse the file itself only if its licence allows it.{tools.length>0&&<> Try it in: {tools.map(([to,l],i)=><span key={to}>{i>0&&', '}<a href={'#'+to} onClick={onClose}>{l}</a></span>)}.</>}</p>
   </div>
  </div></div>}
