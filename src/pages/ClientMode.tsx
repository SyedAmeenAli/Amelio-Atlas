import {useEffect,useMemo,useRef,useState} from 'react';
import {download,idbGet,idbSet} from '../lib/io';
import {zip,pdf} from '../lib/pack';
import {ACCENTS} from '../lib/uiKit';
import {Deck,Entry,Pack,Slide,sources,byKey,autoEntry,measure,shot,buildSlides,slideCssFull,slideImage,wrapDoc,deckHtml,handout,SLIDE_W,SLIDE_H} from '../lib/clientDeck';
const today=()=>new Date().toISOString().slice(0,10);
const START=['screen:landing','screen:dash','page:studio:index'];
const mkDeck=():Deck=>({client:'Client name',project:'Website and app design review',by:'',date:today(),acc:ACCENTS[0],appendix:true,entries:START.map(k=>autoEntry(byKey(k)!))});
export default function ClientMode(){
 const[deck,setDeck]=useState<Deck>(mkDeck);const[cur,setCur]=useState(0);const[packs,setPacks]=useState<Record<string,Pack>>({});const[busy,setBusy]=useState('');const[msg,setMsg]=useState('');const[fmt,setFmt]=useState('html');const[css,setCss]=useState('');const[pres,setPres]=useState(false);const[q,setQ]=useState('');const colRef=useRef<HTMLDivElement>(null);const[cw,setCw]=useState(600);
 useEffect(()=>{const e=colRef.current;if(!e)return;const ro=new ResizeObserver(()=>setCw(Math.floor(e.clientWidth)));ro.observe(e);setCw(Math.floor(e.clientWidth));return()=>ro.disconnect()},[]);
 const srcs=useMemo(sources,[]);const need=useRef<Set<string>>(new Set());
 const upd=(f:(d:Deck)=>Deck)=>setDeck(d=>f(d));
 const setE=(i:number,p:Partial<Entry>)=>upd(d=>({...d,entries:d.entries.map((e,j)=>j===i?{...e,...p}:e)}));
 // build screenshots and measurements for chosen items one at a time, cached
 const busyRef=useRef(false);const[tick,setTick]=useState(0);
 useEffect(()=>{if(busyRef.current)return;
  const need=deck.entries.find(e=>{const p=packs[e.key];return !p||!p.shots.filled||(e.compare&&!p.shots.blank)||(deck.appendix&&e.tech&&!p.meas)});
  if(!need){setBusy('');return}
  const src=byKey(need.key);if(!src)return;busyRef.current=true;setBusy('Preparing '+need.title+'…');
  (async()=>{try{const p:Pack={src,shots:{...(packs[need.key]?.shots||{})},meas:packs[need.key]?.meas};if(!p.shots.filled)p.shots.filled=await shot(src,'filled');if(need.compare&&!p.shots.blank)p.shots.blank=await shot(src,'blank');if(deck.appendix&&need.tech&&!p.meas)p.meas=await measure(src);setPacks(o=>({...o,[need.key]:p}))}catch(err:any){setMsg('Could not prepare '+need.title+': '+err.message);setPacks(o=>({...o,[need.key]:{src,shots:{filled:{url:'',w:1,h:1}}}}))}
   busyRef.current=false;setTick(t=>t+1)})()},[deck.entries.map(e=>e.key+e.compare+e.tech).join(),deck.appendix,packs,tick]);
 useEffect(()=>{slideCssFull(deck.acc).then(setCss)},[deck.acc]);
 const slides=useMemo(()=>buildSlides(deck,packs),[deck,packs]);const si=Math.min(cur,slides.length-1);const sl=slides[si];
 useEffect(()=>{if(!pres)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape')setPres(false);if(e.key==='ArrowRight'||e.key===' ')setCur(c=>Math.min(slides.length-1,c+1));if(e.key==='ArrowLeft')setCur(c=>Math.max(0,c-1))};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[pres,slides.length]);
 const idx=deck.entries.findIndex(e=>sl&&sl.id.startsWith(e.key+'#'));const ei=idx>=0?idx:0;const E=deck.entries[ei];
 const add=(k:string)=>{if(deck.entries.some(e=>e.key===k))return;upd(d=>({...d,entries:[...d.entries,autoEntry(byKey(k)!)]}))};
 const rm=(i:number)=>upd(d=>({...d,entries:d.entries.filter((_,j)=>j!==i)}));
 const mv=(i:number,s:number)=>upd(d=>{const a=[...d.entries];const j=i+s;if(j<0||j>=a.length)return d;[a[i],a[j]]=[a[j],a[i]];return{...d,entries:a}});
 const slug=(deck.project||'review').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'review';
 const ready=deck.entries.every(e=>packs[e.key]?.shots.filled);
 const doExport=async()=>{if(!ready||busy){setMsg('Wait for the previews to finish preparing.');return}setBusy('Exporting…');setMsg('');try{
  if(fmt==='html'){download(slug+'-presentation.html',deckHtml(deck,slides,css),'text/html');setMsg('Presentation exported: one HTML file with fonts and pictures embedded. Technical pages are hidden until the viewer clicks the button. Print it from a browser to get a PDF with selectable text.')}
  else if(fmt==='md'){download(slug+'-handout.md',handout(deck,packs),'text/markdown');setMsg('Handout exported as Markdown.')}
  else if(fmt==='json'){download(slug+'-deck.json',JSON.stringify(deck,null,1),'application/json');setMsg('Deck notes exported as JSON (pictures are rebuilt when you load it).')}
  else if(fmt==='pdf'){const pages=[];for(const s of slides){setBusy('Rendering '+s.title+'…');const b=await slideImage(s,css,'image/jpeg',.9,s.kind==='full'?1:1.5);pages.push({jpg:new Uint8Array(await b.arrayBuffer()),wPx:Math.round(s.w*(s.kind==='full'?1:1.5)),hPx:Math.round(s.h*(s.kind==='full'?1:1.5)),wPt:s.w*.75,hPt:s.h*.75})}download(slug+'-presentation.pdf',pdf(pages),'application/pdf');setMsg(`PDF exported: ${pages.length} pages, each a flattened picture (text is not selectable; use the HTML file and print for selectable text).`)}
  else if(fmt==='png'){const files=[];let n=1;for(const s of slides){setBusy('Rendering '+s.title+'…');const b=await slideImage(s,css,'image/png',1,1);files.push({name:`${String(n++).padStart(2,'0')}-${s.id.replace(/[^a-z0-9]+/gi,'-')}.png`,data:new Uint8Array(await b.arrayBuffer())})}download(slug+'-slides.zip',zip(files),'application/zip');setMsg(`${files.length} slide pictures exported in a ZIP.`)}
 }catch(e:any){setMsg('Export failed: '+e.message)}setBusy('')};
 const save=async()=>{await idbSet('client-deck',deck);setMsg('Saved in this browser.')};
 const load=async()=>{const d=await idbGet('client-deck') as Deck|undefined;if(d&&d.entries){setDeck(d);setCur(0);setMsg('Loaded.')}else setMsg('Nothing saved yet.')};
 const groups=[...new Set(srcs.map(s=>s.group))];
 const scaleBox=(w:number)=>({width:w,height:w*SLIDE_H/SLIDE_W});
 const Frame=({w,s}:{w:number;s:Slide})=><div style={{...scaleBox(w),overflow:'hidden',boxShadow:'0 2px 14px rgba(0,0,0,.2)',background:'#fff'}}><iframe title={s.title} sandbox="" srcDoc={wrapDoc(s,css)} style={{width:SLIDE_W,height:s.kind==='full'?s.h:SLIDE_H,border:0,transform:`scale(${w/SLIDE_W})`,transformOrigin:'0 0',pointerEvents:'none'}}/></div>;
 if(pres&&sl)return <div role="dialog" aria-modal="true" aria-label="Presentation" style={{position:'fixed',inset:0,zIndex:100,background:'#111',display:'grid',placeItems:'center'}}><Frame w={Math.min(window.innerWidth,window.innerHeight*16/9)} s={sl}/><div style={{position:'fixed',left:12,bottom:10,color:'#ccc',font:'13px sans-serif'}}>{si+1} / {slides.length} · ← → to move · Esc to close</div><button className="btn" style={{position:'fixed',right:12,top:12}} onClick={()=>setPres(false)}>Close</button></div>;
 return <div className="wrap" style={{maxWidth:1560}}><div className="kicker">Client mode · prototype</div><h1 className="h-page">Present designs to a client</h1>
  <p className="lead">Choose screens or website pages and get a clear presentation: the design, why it works in plain words, the other options considered, a blank and finished view, and a question for the client on each. Technical measurements go in an optional appendix.</p>
  <div className="note" style={{marginBottom:10}}>The explanations come from a library of plain-language notes written for each kind of section. Read and edit them before sending: they describe the section types used, not your client’s specific business.</div>
  <div className="cm" style={{display:'grid',gridTemplateColumns:'300px minmax(0,1fr) 330px',gap:16,alignItems:'start'}}>
   <div><div className="card"><div className="kicker" style={{margin:0}}>Deck details</div>
    {([['client','Client'],['project','Project'],['by','Prepared by'],['date','Date']] as const).map(([k,l])=><label key={k} className="f">{l}<input className="in" value={deck[k]} onChange={e=>upd(d=>({...d,[k]:e.target.value}))}/></label>)}
    <label className="f">Accent colour<select className="in" value={deck.acc} onChange={e=>upd(d=>({...d,acc:e.target.value}))}>{ACCENTS.map(a=><option key={a} value={a}>{a}</option>)}</select></label>
    <label className="row" style={{gap:8}}><input type="checkbox" checked={deck.appendix} onChange={e=>upd(d=>({...d,appendix:e.target.checked}))}/>Include technical appendix</label></div>
   <div className="card" style={{marginTop:10}}><div className="kicker" style={{margin:0}}>In this deck ({deck.entries.length})</div>
    <ol style={{margin:'6px 0',padding:0,listStyle:'none'}}>{deck.entries.map((e,i)=><li key={e.key} className="row" style={{gap:4,marginBottom:4}}><button className={'chip'+(i===ei?' on':'')} style={{flex:1,textAlign:'left'}} onClick={()=>{const j=slides.findIndex(s=>s.id.startsWith(e.key+'#'));if(j>=0)setCur(j)}}>{i+1}. {e.title}</button><button className="chip" aria-label={`Move ${e.title} up`} onClick={()=>mv(i,-1)}>↑</button><button className="chip" aria-label={`Move ${e.title} down`} onClick={()=>mv(i,1)}>↓</button><button className="chip" aria-label={`Remove ${e.title}`} onClick={()=>rm(i)}>✕</button></li>)}</ol></div>
   <div className="card" style={{marginTop:10}}><div className="kicker" style={{margin:0}}>Add</div><input className="in" placeholder="Filter" aria-label="Filter items" value={q} onChange={e=>setQ(e.target.value)}/>
    <div style={{maxHeight:300,overflow:'auto'}}>{groups.map(g=><div key={g}><div className="note" style={{marginTop:6}}>{g}</div>{srcs.filter(s=>s.group===g&&s.title.toLowerCase().includes(q.toLowerCase())).map(s=><button key={s.key} className="chip" style={{display:'block',width:'100%',textAlign:'left',marginTop:3}} disabled={deck.entries.some(e=>e.key===s.key)} onClick={()=>add(s.key)}>+ {s.page||s.title}</button>)}</div>)}</div></div></div>
   <div ref={colRef} style={{minWidth:0}}>{sl?<><Frame w={Math.max(300,cw)} s={sl}/>
    <div className="row" style={{gap:8,marginTop:8,flexWrap:'wrap'}}><button className="btn ghost" disabled={si<1} onClick={()=>setCur(si-1)}>Previous</button><span className="note" aria-live="polite">Slide {si+1} of {slides.length}: {sl.title}</span><button className="btn ghost" disabled={si>=slides.length-1} onClick={()=>setCur(si+1)}>Next</button><button className="btn" onClick={()=>setPres(true)}>Present full screen</button></div></>:<div className="card">Add a screen to begin.</div>}
    {busy&&<div className="note" role="status" style={{marginTop:6}}>{busy}</div>}
    <div className="row" style={{gap:4,flexWrap:'wrap',marginTop:8}}>{slides.map((s,i)=><button key={s.id} className={'chip'+(i===si?' on':'')} aria-label={`Go to slide ${i+1}: ${s.title}`} onClick={()=>setCur(i)}>{i+1}</button>)}</div></div>
   <aside aria-label="Notes for this item">{E?<div className="card"><div className="kicker" style={{margin:0}}>Notes for “{E.title}”</div>
    <label className="f">What this is for<textarea className="in" rows={2} value={E.purpose} onChange={e=>setE(ei,{purpose:e.target.value})}/></label>
    <label className="f">Why it works (one point per line)<textarea className="in" rows={5} value={E.why.join('\n')} onChange={e=>setE(ei,{why:e.target.value.split('\n').filter(Boolean)})}/></label>
    <label className="f">Other options (Name | trade-off)<textarea className="in" rows={4} value={E.alts.map(a=>a.join(' | ')).join('\n')} onChange={e=>setE(ei,{alts:e.target.value.split('\n').filter(Boolean).map(l=>{const p=l.split('|');return[p[0].trim(),(p.slice(1).join('|')||'').trim()] as [string,string]})})}/></label>
    <label className="f">Question for the client<textarea className="in" rows={2} value={E.ask} onChange={e=>setE(ei,{ask:e.target.value})}/></label>
    <label className="row" style={{gap:8}}><input type="checkbox" checked={E.compare} onChange={e=>setE(ei,{compare:e.target.checked})}/>Blank and completed side by side</label>
    <label className="row" style={{gap:8}}><input type="checkbox" checked={E.tech} onChange={e=>setE(ei,{tech:e.target.checked})}/>Technical page (in appendix)</label>
    <label className="row" style={{gap:8}}><input type="checkbox" checked={E.full} onChange={e=>setE(ei,{full:e.target.checked})}/>Full-length page</label>
    <button className="btn ghost" style={{marginTop:6}} onClick={()=>setE(ei,autoEntry(byKey(E.key)!))}>Reset notes to library text</button></div>:null}
    <div className="card" style={{marginTop:10}}><div className="kicker" style={{margin:0}}>Export</div><label className="f">Format<select className="in" value={fmt} onChange={e=>setFmt(e.target.value)}><option value="html">Presentation (HTML, selectable text)</option><option value="pdf">PDF (flattened pages)</option><option value="png">Slide pictures (ZIP of PNG)</option><option value="md">Handout (Markdown)</option><option value="json">Deck notes (JSON)</option></select></label><button className="btn" style={{width:'100%'}} disabled={!!busy} onClick={doExport}>Export</button>
     <div className="row" style={{gap:8,marginTop:6}}><button className="btn ghost" onClick={save}>Save</button><button className="btn ghost" onClick={load}>Load</button></div>{msg&&<div className="note" role="status" style={{marginTop:6}}>{msg}</div>}</div></aside></div>
  <style>{`@media(max-width:1250px){.cm{grid-template-columns:1fr!important}}`}</style></div>}
