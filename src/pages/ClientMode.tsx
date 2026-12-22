import {useAutosave} from '../lib/autosave';import {keep} from '../lib/ls';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {download} from '../lib/io';
import {zip,pdf} from '../lib/pack';
import {ACCENTS} from '../lib/uiKit';
import {Deck,Entry,Pack,Slide,Src,altsField,autoEntry,measure,parseAlts,parseLines,whyField,shot,buildSlides,slideCssFull,slideImage,wrapDoc,deckHtml,handout,SLIDE_W,SLIDE_H} from '../lib/clientDeck';
import {DeckRec,baseKey,cloneRec,dupEntry,loadDecks,makeRec,restoreDeck,saveDecks,trashDeck,useAllSources} from '../lib/clientDecks';
import {daysLeft,takeTrash,useTrash} from '../lib/trash';
import {confirmDialog,toast} from '../lib/feedback';
import UiThumb,{vpDims} from '../components/UiThumb';
import {Lazy} from '../components/Previews';
import FromWork,{FromSource,PickerLazy} from '../components/FromWork';
import {Pic,abEntry,addArt,artsOf,isWork,loadArt,picEntry,pruneArt} from '../lib/deckArt';
import type {Work} from '../lib/shelf';
import {onRemote} from '../lib/tabs';
import Icon from '../components/Icons';
// Client Mode: build a plain-language presentation for a client from real screens. A deck stores references and notes only: removing a slide never deletes the design it came from.
const CUR='atlas.client.cur';
const FMT:[string,string][]=[['html','Presentation (HTML, selectable text)'],['pdf','PDF (flattened pages)'],['png','Slide pictures (ZIP of PNG)'],['md','Handout (Markdown)'],['json','Deck file (JSON, includes your private notes)']];
export default function ClientMode(){
 const[recs,setRecs]=useState<DeckRec[]|null>(null);const[err,setErr]=useState('');const[id,setId]=useState(()=>localStorage.getItem(CUR)||'');
 const[cur,setCur]=useState(0);const[packs,setPacks]=useState<Record<string,Pack>>({});const[busy,setBusy]=useState('');const[msg,setMsg]=useState('');const[fmt,setFmt]=useState('html');const[css,setCss]=useState('');const[pres,setPres]=useState(false);
 const[q,setQ]=useState('');const[picker,setPicker]=useState(false);const[save,setSave]=useState<'saved'|'saving'|'error'>('saved');const[ren,setRen]=useState(false);const[rv,setRv]=useState('');const[tab,setTab]=useState<'notes'|'options'|'export'>('notes');
 const colRef=useRef<HTMLDivElement>(null);const[cw,setCw]=useState(600);const[arts,setArts]=useState<Record<string,string>>({});const[ab,setAb]=useState<{a?:Pic}|null>(null);const trash=useTrash('deck');const S=useAllSources();
 useEffect(()=>{loadDecks().then(async r=>{if(!r.length){const n=makeRec('My first deck');await saveDecks([n]);r=[n]}setRecs(r);setId(i=>r.some(x=>x.id===i)?i:r[0].id)}).catch(()=>setErr('We couldn’t open your saved decks. Nothing was changed.'))},[]);
 useEffect(()=>{if(id)keep(CUR,id)},[id]);
 const rec=recs?.find(r=>r.id===id);const deck=rec?.deck;
 useEffect(()=>{const e=colRef.current;if(!e)return;const ro=new ResizeObserver(()=>setCw(Math.floor(e.clientWidth)));ro.observe(e);setCw(Math.floor(e.clientWidth));return()=>ro.disconnect()},[!!deck]);
 // autosave, one second after the last change
 const latest=useRef<DeckRec[]|null>(null);latest.current=recs;
 const auto=useAutosave(async()=>{if(!latest.current)return true;try{await saveDecks(latest.current);setSave('saved');return true}catch{setSave('error');return false}},900);
 const pend=useRef(false);pend.current=save==='saving';
 const persist=useCallback(()=>{setSave('saving');auto.later()},[auto]);
 // Another tab added a slide or changed a deck: take the newer version of each deck, unless there is something here that is not saved yet.
 useEffect(()=>onRemote('client-decks',()=>void loadDecks().then(r=>setRecs(old=>!old?r:pend.current?[...r.filter(n=>!old.some(o=>o.id===n.id)),...old]:r)).catch(()=>{})),[]);
 useEffect(()=>{const t=window.setTimeout(()=>void pruneArt().catch(()=>{}),4000);return()=>clearTimeout(t)},[]);
 const upd=(f:(d:Deck)=>Deck,name?:string)=>{setRecs(rs=>rs&&rs.map(r=>r.id===id?{...r,name:name??r.name,updated:Date.now(),deck:f(r.deck)}:r));persist()};
 const setE=(i:number,p:Partial<Entry>)=>upd(d=>({...d,entries:d.entries.map((e,j)=>j===i?{...e,...p}:e)}));
 // pictures and measurements, one source at a time, cached by key
 const want=[...new Set((deck?.entries||[]).flatMap(artsOf))].join();const[lost,setLost]=useState<string[]>([]);
 useEffect(()=>{let on=true;(async()=>{const o:Record<string,string>={},no:string[]=[];for(const h of want.split(',').filter(Boolean)){const u=await loadArt(h).catch(()=>null);if(u)o[h]=u;else no.push(h)}if(on){setArts(o);setLost(no)}})();return()=>{on=false}},[want]);
 const broken=(e:Entry)=>artsOf(e).some(a=>lost.includes(a));
 const busyRef=useRef(false);const[tick,setTick]=useState(0);
 useEffect(()=>{if(busyRef.current||!deck)return;
  const need=deck.entries.find(e=>{if(isWork(e))return false;const s=S.find(e.key);if(!s)return false;const p=packs[e.key];return !p||!p.shots.filled||(e.compare&&!p.shots.blank)||(deck.appendix&&e.tech&&!p.meas)});
  if(!need){setBusy('');return}
  const src=S.find(need.key)!;busyRef.current=true;setBusy('Preparing '+need.title+'…');
  (async()=>{try{const prior=packs[need.key]||packs[baseKey(need.key)];const p:Pack={src,shots:{...(prior?.shots||{})},meas:prior?.meas};if(!p.shots.filled)p.shots.filled=await shot(src,'filled');if(need.compare&&!p.shots.blank)p.shots.blank=await shot(src,'blank');if(deck.appendix&&need.tech&&!p.meas)p.meas=await measure(src);setPacks(o=>({...o,[need.key]:p}))}
   catch(e:any){setMsg('Could not prepare '+need.title+': '+(e?.message||'unknown error')+'. The slide is skipped until you try again.');setPacks(o=>({...o,[need.key]:{src,shots:{filled:{url:'',w:1,h:1}},meas:undefined}}))}
   busyRef.current=false;setTick(t=>t+1)})()},[deck?.entries.map(e=>e.key+e.compare+e.tech).join(),deck?.appendix,packs,tick,S.extra.length]);// eslint-disable-line
 useEffect(()=>{if(deck)slideCssFull(deck.acc).then(setCss)},[deck?.acc]);// eslint-disable-line
 const slides=useMemo(()=>deck?buildSlides(deck,packs,arts):[],[deck,packs,arts]);const si=Math.max(0,Math.min(cur,slides.length-1));const sl=slides[si];
 useEffect(()=>{if(!pres)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();setPres(false)}if(e.key==='ArrowRight'||e.key===' '||e.key==='PageDown'){e.preventDefault();setCur(c=>Math.min(slides.length-1,c+1))}if(e.key==='ArrowLeft'||e.key==='PageUp')setCur(c=>Math.max(0,c-1))};window.addEventListener('keydown',k,true);return()=>window.removeEventListener('keydown',k,true)},[pres,slides.length]);
 const idx=deck&&sl?deck.entries.findIndex(e=>sl.id.startsWith(e.key+'#')):-1;const ei=idx;const E=deck&&ei>=0?deck.entries[ei]:undefined;
 const add=(k:string)=>{const s=S.all.find(x=>x.key===k);if(!s||!deck)return;upd(d=>({...d,entries:[...d.entries,autoEntry(s)]}));toast({msg:`Added “${s.title}”`})};
 const goTo=useRef('');useEffect(()=>{if(!goTo.current)return;const j=slides.findIndex(s=>s.id.startsWith(goTo.current+'#'));if(j>=0){goTo.current='';setCur(j)}},[slides]);
 const push=(f:(have:Entry[])=>Entry)=>upd(d=>{const e=f(d.entries);goTo.current=e.key;return{...d,entries:[...d.entries,e]}});
 const addWork=async(w:Work)=>{const p=await addArt(w);push(h=>picEntry(p,h));setTab('notes');toast({msg:`Added “${w.name}”. The original stays where it is.`})};
 /** puts another picture on this slide; the notes stay */
 const swapPic=async(i:number,at:'pic'|'a'|'b',w:Work)=>{const p=await addArt(w);upd(d=>({...d,entries:d.entries.map((e,j)=>j!==i?e:at==='pic'?{...e,pic:p}:{...e,ab:{...e.ab!,[at]:p}})}))};
 const rm=(i:number)=>{if(!deck)return;const e=deck.entries[i];const was=deck;upd(d=>({...d,entries:d.entries.filter((_,j)=>j!==i)}));toast({msg:`“${e.title}” removed from this deck. The original design is untouched.`,action:{label:'Undo',run:()=>{setRecs(rs=>rs&&rs.map(r=>r.id===id?{...r,deck:{...r.deck,entries:(()=>{const a=r.deck.entries.filter(x=>x.key!==e.key);a.splice(Math.min(i,a.length),0,e);return a})()}}:r));persist();void was}},ms:8000})};
 const dup=(i:number)=>{upd(d=>{const a=[...d.entries];a.splice(i+1,0,dupEntry(d.entries[i],d.entries));return{...d,entries:a}});toast({msg:'Slide duplicated'})};
 const mv=(i:number,s:number)=>upd(d=>{const a=[...d.entries];const j=i+s;if(j<0||j>=a.length)return d;[a[i],a[j]]=[a[j],a[i]];return{...d,entries:a}});
 const slug=((deck?.project||'review').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))||'review';
 const ready=!!deck&&deck.entries.every(e=>isWork(e)?broken(e)||artsOf(e).every(a=>arts[a]):!S.find(e.key)||packs[e.key]?.shots.filled);
 const doExport=async()=>{if(!deck)return;if(!ready||busy){setMsg('Wait for the previews to finish preparing.');return}setBusy('Exporting…');setMsg('');try{
  if(fmt==='html'){download(slug+'-presentation.html',deckHtml(deck,slides,css),'text/html');setMsg('Presentation exported: one HTML file with fonts and pictures embedded. Technical pages stay hidden until the viewer clicks the button. Print it from a browser for a PDF with selectable text.')}
  else if(fmt==='md'){download(slug+'-handout.md',handout(deck,packs),'text/markdown');setMsg('Handout exported as Markdown.')}
  else if(fmt==='json'){download(slug+'-deck.json',JSON.stringify(want?{...deck,pictures:arts}:deck,null,1),'application/json');setMsg('Deck file exported. It includes your private notes'+(want?' and the pictures of your work.':'.')+' Pictures of screens are rebuilt when it is used again.')}
  else if(fmt==='pdf'){const pages=[];for(const s of slides){setBusy('Rendering '+s.title+'…');const b=await slideImage(s,css,'image/jpeg',.9,s.kind==='full'?1:1.5);pages.push({jpg:new Uint8Array(await b.arrayBuffer()),wPx:Math.round(s.w*(s.kind==='full'?1:1.5)),hPx:Math.round(s.h*(s.kind==='full'?1:1.5)),wPt:s.w*.75,hPt:s.h*.75})}download(slug+'-presentation.pdf',pdf(pages),'application/pdf');setMsg(`PDF exported: ${pages.length} pages, each a flattened picture (text is not selectable; use the HTML file and print for selectable text).`)}
  else if(fmt==='png'){const files=[];let n=1;for(const s of slides){setBusy('Rendering '+s.title+'…');const b=await slideImage(s,css,'image/png',1,1);files.push({name:`${String(n++).padStart(2,'0')}-${s.id.replace(/[^a-z0-9]+/gi,'-')}.png`,data:new Uint8Array(await b.arrayBuffer())})}download(slug+'-slides.zip',zip(files),'application/zip');setMsg(`${files.length} slide pictures exported in a ZIP.`)}
 }catch(e:any){setMsg('Export failed: '+(e?.message||'unknown error')+'. Nothing was changed; try again.')}setBusy('')};
 // deck actions
 const newD=async()=>{const n=makeRec('Untitled deck');const all=[n,...(recs||[])];setRecs(all);setId(n.id);setCur(0);try{await saveDecks(all)}catch{setSave('error')}};
 const dupD=async()=>{if(!rec)return;const n=cloneRec(rec);const all=[n,...(recs||[])];setRecs(all);setId(n.id);try{await saveDecks(all);toast({msg:'Deck duplicated'})}catch{setSave('error')}};
 const delD=async()=>{if(!rec||!recs)return;const r=rec;try{auto.cancel();await saveDecks(recs);const t=await trashDeck(r);const left=recs.filter(x=>x.id!==r.id);const next=left.length?left:[makeRec('My first deck')];if(!left.length)await saveDecks(next);setRecs(next);setId(next[0].id);setCur(0);toast({msg:`Deck “${r.name}” moved to Trash. Your screens are untouched.`,action:{label:'Undo',run:async()=>{const x=await restoreDeck(t.id);if(x){setRecs(await loadDecks());setId(x.id)}}},ms:8000})}catch{toast({msg:'We couldn’t move the deck to Trash. Nothing was changed.',kind:'error'})}};
 const delForever=(t:any)=>confirmDialog({title:`Delete deck “${t.title}” permanently?`,body:'The deck’s notes and slide choices are removed from this browser. The screens it used are not affected. This cannot be undone.',confirmLabel:'Delete permanently',danger:true,onConfirm:async()=>{await takeTrash(t.id)},failMsg:'We couldn’t delete it.'});
 const groups=[...new Set(S.all.map(s=>s.group))];
 const Frame=({w,s}:{w:number;s:Slide})=><div className="cm-frame" style={{width:w,height:w*SLIDE_H/SLIDE_W}}><iframe title={'Slide: '+s.title} sandbox="" srcDoc={wrapDoc(s,css)} style={{width:SLIDE_W,height:s.kind==='full'?s.h:SLIDE_H,border:0,transform:`scale(${w/SLIDE_W})`,transformOrigin:'0 0',pointerEvents:'none'}}/></div>;
 if(err)return <div className="wrap n9"><div className="n9-err" role="alert">{err} <button className="n9-btn n9-sm" onClick={()=>location.reload()}>Reload</button></div></div>;
 if(!recs||!deck)return <div className="wrap n9"><div className="n9-skel" style={{height:420,marginTop:40}}/></div>;
 if(pres&&sl)return <div role="dialog" aria-modal="true" aria-label="Presentation" className="cm-pres"><Frame w={Math.min(window.innerWidth,window.innerHeight*16/9)} s={sl}/><div className="cm-pn">{si+1} / {slides.length} · ← → to move · Esc to close</div><button className="n9-btn cm-x" autoFocus onClick={()=>setPres(false)}>Close</button></div>;
 return <div className="wrap n9 cm" style={{maxWidth:1600}}>
  <header className="n9-head"><div><p className="n9-eye">Work / Client Mode</p><h1 className="n9-h1">Show the work. <em>Win the room.</em></h1>
   <p className="n9-lead">Pick real screens and get a clear presentation: the design, why it works in plain words, other options considered, and a question for the client. Edit every note before you send.</p></div>
   <div className="cm-decks"><label className="n9-note">Deck<select className="n9-in" value={id} onChange={e=>{setId(e.target.value);setCur(0)}} aria-label="Choose a deck">{recs.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
    <div className="cm-row"><button className="n9-btn n9-sm" onClick={newD}><Icon n="plus" s={13}/> New deck</button><button className="n9-btn n9-sm" onClick={()=>{setRv(rec!.name);setRen(true)}}>Rename</button><button className="n9-btn n9-sm" onClick={dupD}>Duplicate</button><button className="n9-btn n9-sm n9-danger" onClick={delD}>Delete deck</button></div>
    {ren&&<form className="cm-row" onSubmit={e=>{e.preventDefault();if(rv.trim())upd(d=>d,rv.trim().slice(0,80));setRen(false)}}><input className="n9-in" autoFocus aria-label="Deck name" value={rv} maxLength={80} onChange={e=>setRv(e.target.value)} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setRen(false)}}}/><button className="n9-btn n9-sm n9-pri">Save</button></form>}
    <p className="n9-note" role="status" aria-live="polite">{save==='saving'?'Saving…':save==='error'?'Could not save. ':'Saved in this browser'}{save==='error'&&<button className="n9-link" onClick={()=>{persist()}}>Try again</button>}</p></div></header>
  <div className="cm-grid">
   <aside className="cm-l" aria-label="Deck and slides">
    <section className="n9-card cm-p"><h2 className="n9-mono">Deck details</h2>
     {([['client','Client'],['project','Project'],['by','Prepared by'],['date','Date']] as const).map(([k,l])=><label key={k} className="n9-field">{l}<input className="n9-in" value={deck[k]} onChange={e=>upd(d=>({...d,[k]:e.target.value}))}/></label>)}
     <label className="n9-field">Accent colour<select className="n9-in" value={deck.acc} onChange={e=>upd(d=>({...d,acc:e.target.value}))}>{ACCENTS.map(a=><option key={a} value={a}>{a}</option>)}</select></label>
     <label className="cm-ck"><input type="checkbox" checked={deck.appendix} onChange={e=>upd(d=>({...d,appendix:e.target.checked}))}/> Include technical appendix</label></section>
    <section className="n9-card cm-p"><div className="cm-h"><h2 className="n9-mono">Slides ({deck.entries.length})</h2></div>
     <div className="cm-row cm-add"><FromWork cls="n9-btn n9-sm n9-pri" label="From my work" onPick={addWork}/><button className="n9-btn n9-sm" onClick={()=>setPicker(true)}><Icon n="plus" s={13}/> Screen</button><button className="n9-btn n9-sm" title="Two pieces of work side by side" onClick={()=>setAb({})}><Icon n="compare" s={13}/> A / B</button></div>
     {!deck.entries.length&&<p className="n9-note">No slides yet. Add something you made, or a screen.</p>}
     <ol className="cm-sl">{deck.entries.map((e,i)=>{const miss=isWork(e)?broken(e):S.loaded&&!S.find(e.key);const on=i===ei;return <li key={e.key} className={on?'on':''}>
      <button className="cm-pick" aria-current={on||undefined} onClick={()=>{const j=slides.findIndex(s=>s.id.startsWith(e.key+'#'));if(j>=0)setCur(j)}}><span className="n9-mono">{i+1}</span><span>{e.title}{miss&&<em> · source not found</em>}</span></button>
      <span className="cm-ic"><button className="n9-icon" aria-label={`Move ${e.title} up`} disabled={i===0} onClick={()=>mv(i,-1)}>↑</button><button className="n9-icon" aria-label={`Move ${e.title} down`} disabled={i===deck.entries.length-1} onClick={()=>mv(i,1)}>↓</button><button className="n9-icon" aria-label={`Duplicate ${e.title}`} onClick={()=>dup(i)}><Icon n="copy" s={13}/></button><button className="n9-icon" aria-label={`Remove ${e.title} from this deck`} onClick={()=>rm(i)}><Icon n="close" s={13}/></button></span></li>})}</ol></section>
    {trash.length>0&&<section className="n9-card cm-p"><h2 className="n9-mono">Recently deleted decks ({trash.length})</h2><ul className="cm-tr">{trash.map(t=><li key={t.id}><b>{t.title}</b><small>{daysLeft(t)} days left</small><span><button className="n9-btn n9-sm" onClick={async()=>{const x=await restoreDeck(t.id);if(x){setRecs(await loadDecks());setId(x.id);toast({msg:'Deck restored'})}}}>Restore</button><button className="n9-btn n9-sm n9-danger" onClick={()=>delForever(t)}>Delete</button></span></li>)}</ul></section>}
   </aside>
   <main className="cm-c" ref={colRef}>{sl?<>
    <Frame w={Math.max(300,cw)} s={sl}/>
    <div className="cm-nav"><button className="n9-btn n9-sm" disabled={si<1} onClick={()=>setCur(si-1)}>Previous</button><span className="n9-note" aria-live="polite">Slide {si+1} of {slides.length}: {sl.title}</span><button className="n9-btn n9-sm" disabled={si>=slides.length-1} onClick={()=>setCur(si+1)}>Next</button><button className="n9-btn n9-pri n9-sm" onClick={()=>setPres(true)}><Icon n="present" s={13}/> Present full screen</button></div>
    {busy&&<p className="n9-note" role="status">{busy}</p>}
    <div className="cm-strip" role="list" aria-label="All slides">{slides.map((s,i)=><button key={s.id} role="listitem" className={i===si?'on':''} aria-label={`Go to slide ${i+1}: ${s.title}`} onClick={()=>setCur(i)}><span className="n9-mono">{i+1}</span>{s.title}</button>)}</div></>
    :<div className="n9-empty"><b>{deck.entries.length?'Preparing your slides…':'This deck has no slides.'}</b><p>{deck.entries.length?(busy||'One moment.'):'Add a poster, a logo, a drawing or anything else you made, or a screen from the library.'}</p>{!deck.entries.length&&<span className="cm-row"><FromWork cls="n9-btn n9-pri" label="From my work" onPick={addWork}/><button className="n9-btn" onClick={()=>setPicker(true)}>Add a screen</button></span>}</div>}</main>
   <aside className="cm-r" aria-label="Slide notes and export"><div className="n9-tabs" role="tablist">{(['notes','options','export'] as const).map(t=><button key={t} role="tab" aria-selected={tab===t} className="n9-tab" onClick={()=>setTab(t)}>{t==='notes'?'Notes':t==='options'?'Options':'Export'}</button>)}</div>
    {tab!=='export'&&!E&&<p className="n9-note" style={{padding:'12px 4px'}}>Choose a slide from your deck to edit its notes. Cover, contents and closing slides come from the deck details.</p>}
    {tab==='notes'&&E&&<div className="n9-card cm-p"><h2 className="n9-mono">“{E.title}”</h2>
     <label className="n9-field">What this is for<textarea className="n9-in" rows={2} value={E.purpose} onChange={e=>setE(ei,{purpose:e.target.value})}/></label>
     <label className="n9-field">Why it works (one point per line)<textarea className="n9-in" rows={5} value={whyField(E)} onChange={e=>setE(ei,{whyText:e.target.value,why:parseLines(e.target.value)})}/></label>
     <label className="n9-field">Other options (one per line: Name | trade-off)<textarea className="n9-in" rows={4} value={altsField(E)} onChange={e=>setE(ei,{altsText:e.target.value,alts:parseAlts(e.target.value)})}/></label>
     <label className="n9-field">Question for the client<textarea className="n9-in" rows={2} value={E.ask} onChange={e=>setE(ei,{ask:e.target.value})}/></label>
     <label className="n9-field">Private notes <small>(only you see these; never in HTML, PDF, PNG or Markdown)</small><textarea className="n9-in" rows={3} value={E.priv||''} onChange={e=>setE(ei,{priv:e.target.value})}/></label>
     <button className="n9-btn n9-sm" onClick={()=>{if(isWork(E)){const n=E.ab?abEntry(E.ab.a,E.ab.b,[]):picEntry(E.pic!,[]);setE(ei,{title:n.title,purpose:n.purpose,ask:n.ask,why:[],alts:[],altsText:undefined,whyText:undefined});return}const s=S.find(E.key);if(s)setE(ei,{...autoEntry(s),altsText:undefined,whyText:undefined,key:E.key,priv:E.priv})}}>{isWork(E)?'Reset notes':'Reset notes to library text'}</button></div>}
    {tab==='options'&&E&&isWork(E)&&<div className="n9-card cm-p"><h2 className="n9-mono">“{E.title}”</h2>
     <label className="n9-field">Slide title<input className="n9-in" value={E.title} maxLength={90} onChange={e=>setE(ei,{title:e.target.value})}/></label>
     {E.pic&&<PicRow p={E.pic} url={arts[E.pic.art]} onPick={w=>swapPic(ei,'pic',w)}/>}
     {E.ab&&(['a','b'] as const).map(k=><div key={k}><label className="n9-field">{k==='a'?'Label on the left':'Label on the right'}<input className="n9-in" value={k==='a'?E.ab!.la:E.ab!.lb} maxLength={60} onChange={e=>setE(ei,{ab:{...E.ab!,[k==='a'?'la':'lb']:e.target.value}})}/></label><PicRow p={E.ab![k]} url={arts[E.ab![k].art]} onPick={w=>swapPic(ei,k,w)}/></div>)}
     {E.ab&&<button className="n9-btn n9-sm" onClick={()=>setE(ei,{ab:{...E.ab!,a:E.ab!.b,b:E.ab!.a}})}>Swap left and right</button>}
     <label className="n9-field">Behind the picture<select className="n9-in" value={E.sheet||'white'} onChange={e=>setE(ei,{sheet:e.target.value as Entry['sheet']})}><option value="white">White</option><option value="paper">Paper</option><option value="dark">Dark</option></select></label>
     {E.pic&&<label className="cm-ck"><input type="checkbox" checked={E.full} onChange={e=>setE(ei,{full:e.target.checked})}/> Also show it large on its own slide</label>}</div>}
    {tab==='options'&&E&&!isWork(E)&&<div className="n9-card cm-p"><h2 className="n9-mono">“{E.title}”</h2>
     <label className="cm-ck"><input type="checkbox" checked={E.compare} onChange={e=>setE(ei,{compare:e.target.checked})}/> Blank and completed side by side</label>
     <label className="cm-ck"><input type="checkbox" checked={E.tech} onChange={e=>setE(ei,{tech:e.target.checked})}/> Technical page (in appendix)</label>
     <label className="cm-ck"><input type="checkbox" checked={E.full} onChange={e=>setE(ei,{full:e.target.checked})}/> Full-length page</label></div>}
    {tab==='export'&&<div className="n9-card cm-p"><h2 className="n9-mono">Export</h2><label className="n9-field">Format<select className="n9-in" value={fmt} onChange={e=>setFmt(e.target.value)}>{FMT.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
     <button className="n9-btn n9-pri" disabled={!ready||!!busy||!slides.length} onClick={doExport}><Icon n="download" s={14}/> {busy&&busy.startsWith('Render')||busy==='Exporting…'?busy:'Export'}</button>
     {!ready&&<p className="n9-note">Slides are still being prepared.</p>}{msg&&<p className="n9-note" role="status">{msg}</p>}
     <p className="n9-note">The explanations come from a library of plain-language notes for each kind of section. They describe the section types, not your client’s business, so read and edit them first.</p></div>}
   </aside></div>
  {ab&&<PickerLazy key={ab.a?'b':'a'} title={ab.a?'Now choose the right side':'Choose the left side'} only={ab.a?`Left side: ${ab.a.name}`:'Two pieces of work, side by side, with a label each.'} onClose={()=>setAb(null)} onPick={async w=>{const p=await addArt(w);if(!ab.a){setTimeout(()=>setAb({a:p}));return}push(h=>abEntry(ab.a!,p,h));setTab('options');toast({msg:'Comparison added. Give each side a label under Options.'})}}/>}
  {picker&&<Picker onClose={()=>setPicker(false)} groups={groups} all={S.all} used={new Set(deck.entries.map(e=>e.key))} q={q} setQ={setQ} add={add} extraErr={S.err} hasProjects={S.extra.length>0}/>}
 </div>}
/** One picture on a slide: what it is, another one instead, and the newer version when the original changed. */
function PicRow({p,url,onPick}:{p:Pic;url?:string;onPick:(w:Work)=>Promise<void>}){return <div><div className="sh-pic"><span className="sh-th">{url&&<img src={url} alt=""/>}</span><div><b>{p.name}</b><FromWork cls="n9-btn n9-sm" label="Choose another" icon={false} onPick={onPick}/></div></div><FromSource from={p.source} onUpdate={onPick}/></div>}
function Picker({onClose,groups,all,used,q,setQ,add,extraErr,hasProjects}:{onClose:()=>void;groups:string[];all:(Src&{projectTitle?:string})[];used:Set<string>;q:string;setQ:(s:string)=>void;add:(k:string)=>void;extraErr:boolean;hasProjects:boolean}){
 const prev=useRef<Element|null>(null);useEffect(()=>{prev.current=document.activeElement;const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();onClose()}};window.addEventListener('keydown',k);return()=>{window.removeEventListener('keydown',k);(prev.current as HTMLElement|null)?.focus?.()}},[]);// eslint-disable-line
 return <><div className="n9-scrim" onClick={onClose}/><aside className="n9-drawer wide" role="dialog" aria-modal="true" aria-label="Add a screen">
  <div className="n9-dhead"><div><p className="n9-eye">Add to deck</p><h2>Choose a screen</h2></div><button className="n9-icon" aria-label="Close" onClick={onClose}><Icon n="close" s={18}/></button></div>
  <div className="n9-search"><Icon n="search" s={16}/><input className="n9-in" autoFocus type="search" aria-label="Filter screens" placeholder="Filter by name" value={q} onChange={e=>setQ(e.target.value)}/></div>
  {extraErr&&<p className="n9-err" role="alert">Your UI / UX projects could not be read, so only built-in screens are shown.</p>}
  {groups.map(g=>{const l=all.filter(s=>s.group===g&&s.title.toLowerCase().includes(q.toLowerCase()));return <section key={g} className="n9-sec"><h3 className="n9-mono">{g} ({l.length})</h3>
   {!l.length&&<p className="n9-note">No match.</p>}<div className="cm-pk">{l.map(s=>{const d=vpDims(s.vp,s.cw,s.ch);const k=Math.min(150/d.w,110/d.h);const u=used.has(s.key);return <button key={s.key} className="n9-card" disabled={u} onClick={()=>add(s.key)}><Lazy h={110}>{()=><div className="cm-pt"><UiThumb blocks={s.blocks} comps={s.comps} al={s.al} cw={s.cw} ch={s.ch} theme={s.theme} vp={s.vp} width={Math.round(d.w*k)} label={s.title} lazy={false}/></div>}</Lazy><b>{s.title}</b><small>{u?'Already in this deck':'Add'}</small></button>})}</div></section>})}
  {!hasProjects&&!extraErr&&<p className="n9-note">Screens from your own UI / UX projects appear here once you have made some. <a href="#/uibuilder">Open the UI / UX studio</a>.</p>}
 </aside></>}
