import {useEffect,useMemo,useRef,useState} from 'react';
import {download} from '../lib/io';
import {REFS,Ref,searchLink} from '../lib/refs';
type Item={id:string;kind:string;title:string;creator:string;license:string;licenseUrl:string;source:string;thumb:string;full?:string;w?:number;h?:number};
type Tab='photos'|'art'|'commons'|'icons'|'refs';
const TABS:[Tab,string,string][]=[['photos','Photos','Openverse · openly licensed photographs'],['art','Illustration & art','Openverse · illustrations and digitised artwork'],['commons','Commons','Wikimedia Commons · free media, per-file licence'],['icons','Icons','Iconify · open icon sets, per-set licence'],['refs','Reference sites','Inspiration, colour, type and pattern sites']];
const TOPICS=['editorial','swiss poster','brutalist architecture','risograph','paper texture','film grain','glass','abstract geometry','typography','indian heritage','product photography','fashion','food','fintech interface','real estate','pattern'];
const BKEY='atlas.boards';
type Boards=Record<string,Item[]>;
const loadB=():Boards=>{try{return JSON.parse(localStorage.getItem(BKEY)||'{}')}catch{return{}}};
const strip=(h:string)=>(new DOMParser().parseFromString(h||'','text/html').body.textContent||'').trim();
const LIC:Record<string,string>={by:'CC BY','by-sa':'CC BY-SA','by-nd':'CC BY-ND','by-nc':'CC BY-NC','by-nc-sa':'CC BY-NC-SA','by-nc-nd':'CC BY-NC-ND',cc0:'CC0',pdm:'Public domain'};
async function openverse(q:string,cat:string,orient:string,use:string,page:number):Promise<{items:Item[];total:number}>{
 const p=new URLSearchParams({q,page:String(page),page_size:'20',mature:'false'});if(cat)p.set('category',cat);if(orient)p.set('aspect_ratio',orient);if(use==='commercial')p.set('license_type','commercial');if(use==='modify')p.set('license_type','modification');if(use==='both')p.set('license_type','commercial,modification');
 const r=await fetch('https://api.openverse.org/v1/images/?'+p);if(r.status===429)throw new Error('Openverse is limiting anonymous requests. Wait a minute and try again.');if(!r.ok)throw new Error('Openverse returned HTTP '+r.status+'.');
 const j=await r.json();return{total:j.result_count||0,items:(j.results||[]).map((x:any):Item=>({id:'ov:'+x.id,kind:'Openverse',title:x.title||'Untitled',creator:x.creator||'Unknown creator',license:(LIC[x.license]||String(x.license).toUpperCase())+(x.license_version&&x.license!=='cc0'&&x.license!=='pdm'?' '+x.license_version:''),licenseUrl:x.license_url||'',source:x.foreign_landing_url||x.url,thumb:x.thumbnail||x.url,full:x.url,w:x.width,h:x.height}))}}
async function commons(q:string,page:number):Promise<{items:Item[];total:number}>{
 const p=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrsearch:`${q} filetype:bitmap`,gsrnamespace:'6',gsrlimit:'24',gsroffset:String((page-1)*24),prop:'imageinfo',iiprop:'url|extmetadata|size',iiurlwidth:'420'});
 const r=await fetch('https://commons.wikimedia.org/w/api.php?'+p);if(!r.ok)throw new Error('Wikimedia Commons returned HTTP '+r.status+'.');const j=await r.json();
 const pages=Object.values(j.query?.pages||{}) as any[];pages.sort((a,b)=>a.index-b.index);
 return{total:0,items:pages.filter(x=>x.imageinfo?.[0]).map((x):Item=>{const i=x.imageinfo[0],m=i.extmetadata||{};return{id:'wc:'+x.pageid,kind:'Commons',title:x.title.replace(/^File:/,'').replace(/\.[a-z]+$/i,''),creator:strip(m.Artist?.value)||'Unknown creator',license:m.LicenseShortName?.value||'See file page',licenseUrl:m.LicenseUrl?.value||'',source:i.descriptionurl,thumb:i.thumburl||i.url,full:i.url,w:i.width,h:i.height}})}}
async function icons(q:string,page:number):Promise<{items:Item[];total:number}>{
 const r=await fetch(`https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=48&start=${(page-1)*48}`);if(!r.ok)throw new Error('Iconify returned HTTP '+r.status+'.');const j=await r.json();
 const pre=Object.keys(j.collections||{});let meta:any={};if(pre.length){try{const c=await fetch('https://api.iconify.design/collections?prefixes='+pre.join(','));if(c.ok)meta=await c.json()}catch{}}
 return{total:j.total||0,items:(j.icons||[]).map((n:string):Item=>{const[pf,nm]=n.split(':');const m=meta[pf]||{};return{id:'ic:'+n,kind:'Iconify',title:n,creator:m.author?.name||m.name||pf,license:m.license?.title||'See icon set',licenseUrl:m.license?.url||'',source:`https://icon-sets.iconify.design/${pf}/${nm}/`,thumb:`https://api.iconify.design/${pf}/${nm}.svg`}})}}
export default function Assets(){
 const[tab,setTab]=useState<Tab>('photos');const[q,setQ]=useState('');const[orient,setOrient]=useState('');const[use,setUse]=useState('');
 const[items,setItems]=useState<Item[]>([]);const[total,setTotal]=useState(0);const[page,setPage]=useState(1);const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const[done,setDone]=useState(false);const[last,setLast]=useState('');
 const[boards,setBoards]=useState<Boards>(loadB);const[bn,setBn]=useState('Moodboard');const[nbOpen,setNbOpen]=useState(false);const[nbv,setNbv]=useState('');const[rq,setRq]=useState('');const[rc,setRc]=useState('');const[sel,setSel]=useState<Item|null>(null);const[msg,setMsg]=useState('');const tok=useRef(0);const sbtn=useRef<HTMLButtonElement>(null);
 useEffect(()=>{localStorage.setItem(BKEY,JSON.stringify(boards))},[boards]);
 useEffect(()=>{if(!boards[bn])setBoards(b=>({...b,[bn]:[]}))},[bn]);
 async function go(p:number,fresh:boolean,qq?:string){const t=++tok.current;const query=(qq??q).trim();if(!query){setErr('Type what you are looking for, or pick a topic.');return}setErr('');setBusy(true);if(fresh){setItems([]);setDone(false)}
  try{const r=tab==='photos'?await openverse(query,'photograph',orient,use,p):tab==='art'?await openverse(query,'illustration,digitized_artwork',orient,use,p):tab==='commons'?await commons(query,p):await icons(query,p);if(t!==tok.current)return;
   setItems(x=>fresh?r.items:[...x,...r.items]);setTotal(r.total);setPage(p);setLast(query);if(r.items.length<(tab==='icons'?48:tab==='commons'?24:20))setDone(true)}
  catch(e:any){if(t===tok.current)setErr(/Failed to fetch|NetworkError/i.test(e.message)?'Could not reach the source. Check your internet connection; this tab needs network access.':e.message)}finally{if(t===tok.current)setBusy(false)}}
 const topic=(t:string)=>{setQ(t);go(1,true,t)};
 const save=(it:Item)=>{setBoards(b=>{const l=b[bn]||[];if(l.some(x=>x.id===it.id))return b;return{...b,[bn]:[...l,it]}});setMsg(`Saved “${it.title.slice(0,40)}” to ${bn}. Only the link and credit are stored, not the file.`)};
 const credit=(it:Item)=>`“${it.title}” by ${it.creator}, ${it.license}${it.licenseUrl?' ('+it.licenseUrl+')':''}. Source: ${it.source}`;
 const refs=useMemo(()=>REFS.filter(r=>(!rc||r.cat===rc)&&(r.name+r.what+r.use+r.cat).toLowerCase().includes(rq.toLowerCase())),[rq,rc]);
 const cats=[...new Set(REFS.map(r=>r.cat))];const inBoard=(boards[bn]||[]);const isImg=tab!=='refs';
 return <div className="wrap">
  <div className="kicker">Discover</div><h1 className="h-page">Assets & references</h1>
  <p className="lead">Search openly licensed photographs, artwork, Commons media and icons from one place. Results come live from the source; AMELIO stores only a link and credit when you save one, never the file.</p>
  <div role="tablist" aria-label="Asset sources" className="row" style={{margin:'14px 0'}}>{TABS.map(([k,l,s])=><button key={k} role="tab" aria-selected={tab===k} className={'chip'+(tab===k?' on':'')} title={s} onClick={()=>{setTab(k);setItems([]);setErr('');setDone(false);setLast('')}}>{l}</button>)}</div>
  <p className="hint" style={{marginTop:-4}}>{TABS.find(t=>t[0]===tab)![2]}</p>
  {isImg&&<section aria-label="Search" className="card" style={{display:'grid',gap:12}}>
   <form className="row" onSubmit={e=>{e.preventDefault();go(1,true)}}><input className="in" style={{flex:1,minWidth:220}} aria-label="Search term" placeholder={tab==='icons'?'e.g. arrow, home, camera':'e.g. brutalist architecture, paper texture, risograph'} value={q} onChange={e=>setQ(e.target.value)}/><button ref={sbtn} className="btn" type="submit" disabled={busy}>{busy&&!items.length?'Searching…':'Search'}</button></form>
   {(tab==='photos'||tab==='art')&&<div className="row">
    <label className="f">Shape<select className="in" value={orient} onChange={e=>setOrient(e.target.value)}><option value="">Any</option><option value="wide">Landscape</option><option value="tall">Portrait</option><option value="square">Square</option></select></label>
    <label className="f">I need to<select className="in" value={use} onChange={e=>setUse(e.target.value)}><option value="">Anything open</option><option value="commercial">Use commercially</option><option value="modify">Edit / remix it</option><option value="both">Commercial and edit</option></select></label></div>}
   {tab!=='icons'&&<div className="row" aria-label="Topics"><span className="hint">Topics:</span>{TOPICS.map(t=><button key={t} className="chip" onClick={()=>topic(t)}>{t}</button>)}</div>}
   <p className="hint">Licence filters narrow the search but each file’s licence and credit must still be read before use. “Use commercially” still needs attribution for most Creative Commons licences.</p>
  </section>}
  {err&&<p role="alert" className="card" style={{borderColor:'var(--terra)',margin:'12px 0'}}>{err}</p>}
  {msg&&<p role="status" className="hint">{msg}</p>}
  {isImg&&<>
   {busy&&!items.length&&<div className="thumbgrid" aria-hidden style={{marginTop:14}}>{Array.from({length:8}).map((_,i)=><div key={i} className="thumb" style={{height:230,opacity:.5}}/>)}</div>}
   {!busy&&!items.length&&!err&&last&&<p className="card">Nothing found for “{last}”. Try a broader word.</p>}
   {!items.length&&!busy&&!last&&!err&&<p className="card">Pick a topic or type a search. No account or key is needed.</p>}
   {items.length>0&&<><p className="hint" style={{marginTop:14}} role="status">{total?`About ${total.toLocaleString()} results for “${last}”. Showing ${items.length}.`:`Showing ${items.length} results for “${last}”.`}</p>
    <div className="thumbgrid">{items.map(it=><article key={it.id} className="thumb">
     <button onClick={()=>setSel(it)} aria-label={'Open details for '+it.title} style={{all:'unset',cursor:'pointer',display:'block',width:'100%'}}>{tab==='icons'?<img src={it.thumb} alt="" loading="lazy" style={{aspectRatio:'1',objectFit:'contain',padding:36,width:'100%',boxSizing:'border-box'}}/>:<img src={it.thumb} alt={it.title} loading="lazy"/>}</button>
     <div className="tb"><b style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}} title={it.title}>{it.title}</b><span className="hint">{it.creator}</span><span className="tag o" style={{justifySelf:'start'}}>{it.license}</span>
      <div className="row" style={{gap:6}}><button className="chip" onClick={()=>save(it)}>Save to board</button><a className="chip" style={{textDecoration:'none'}} href={it.source} target="_blank" rel="noopener noreferrer">Open source</a></div></div></article>)}</div>
    {!done&&<div style={{textAlign:'center',margin:'18px 0'}}><button className="btn ghost" disabled={busy} onClick={()=>go(page+1,false)}>{busy?'Loading…':'Load more'}</button></div>}</>}
  </>}
  {tab==='refs'&&<>
   <div className="row" style={{margin:'6px 0 12px'}}><input className="in" style={{maxWidth:280}} aria-label="Filter reference sites" placeholder="Filter sites…" value={rq} onChange={e=>setRq(e.target.value)}/>
    <button className={'chip'+(!rc?' on':'')} onClick={()=>setRc('')}>All {REFS.length}</button>{cats.map(c=><button key={c} className={'chip'+(rc===c?' on':'')} onClick={()=>setRc(c)}>{c} {REFS.filter(r=>r.cat===c).length}</button>)}</div>
   <p className="hint">“Address listed” means AMELIO lists the site’s usual public address but did not re-check it in this build. “Find it” means your screenshot title was ambiguous, so no address is claimed. Third-party sites own their images; open them there.</p>
   <div className="grid g3" style={{marginTop:12}}>{refs.map((r:Ref)=><article key={r.name} className="card" style={{display:'grid',gap:6,alignContent:'start'}}>
    <div className="row" style={{justifyContent:'space-between'}}><b style={{fontSize:17}}>{r.name}</b><span className="tag o">{r.status==='url-listed'?'Address listed':'Find it'}</span></div>
    <span className="tag" style={{justifySelf:'start',['--tc' as any]:r.cat.startsWith('Other')?'#8a8378':'var(--terra)'}}>{r.cat}</span>
    <p style={{margin:0,fontSize:14}}>{r.what}</p><p className="hint" style={{margin:0}}><b>Use:</b> {r.use}<br/><b>Cost:</b> {r.free} · <b>From:</b> {r.from==='screenshot'?'your screenshot':'earlier list'}</p>
    <a className="chip" style={{textDecoration:'none',justifySelf:'start'}} href={r.url||searchLink(r.name)} target="_blank" rel="noopener noreferrer">{r.url?'Open site':'Search the web for it'}</a></article>)}</div></>}
  <section className="card" aria-label="Boards" style={{marginTop:28}}>
   <div className="row" style={{justifyContent:'space-between'}}><h3>Boards</h3><div className="row">
    <label className="f">Board<select className="in" value={bn} onChange={e=>setBn(e.target.value)}>{Object.keys({Moodboard:1,...boards}).map(b=><option key={b}>{b}</option>)}</select></label>
    {nbOpen?<form className="row" style={{gap:6}} onSubmit={e=>{e.preventDefault();const n=nbv.trim();if(n){setBoards(b=>({...b,[n]:b[n]||[]}));setBn(n)}setNbOpen(false);setNbv('')}}><input className="in" autoFocus aria-label="New board name" placeholder="Board name" maxLength={60} value={nbv} onChange={e=>setNbv(e.target.value)} onKeyDown={e=>{if(e.key==='Escape')setNbOpen(false)}}/><button className="chip on">Add</button><button type="button" className="chip" onClick={()=>setNbOpen(false)}>Cancel</button></form>:<button className="chip" onClick={()=>setNbOpen(true)}>New board</button>}
    <button className="chip" disabled={!inBoard.length} onClick={()=>download(`atlas-board-${bn.replace(/\W+/g,'-')}.json`,JSON.stringify({board:bn,exported:new Date().toISOString(),items:inBoard},null,1),'application/json')}>Export JSON</button>
    <button className="chip" disabled={!inBoard.length} onClick={()=>download(`atlas-board-${bn.replace(/\W+/g,'-')}-credits.txt`,inBoard.map(credit).join('\n\n'))}>Export credits</button></div></div>
   {!inBoard.length?<p className="hint">Empty. Use “Save to board” on any result. Boards live in this browser only.</p>:<div className="thumbgrid" style={{marginTop:10}}>{inBoard.map(it=><article key={it.id} className="thumb"><img src={it.thumb} alt={it.title} loading="lazy" style={it.kind==='Iconify'?{objectFit:'contain',padding:22,boxSizing:'border-box'}:undefined}/><div className="tb"><b style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{it.title}</b><span className="hint">{it.license} · {it.creator}</span><div className="row" style={{gap:6}}><a className="chip" style={{textDecoration:'none'}} href={it.source} target="_blank" rel="noopener noreferrer">Source</a><button className="chip" onClick={()=>setBoards(b=>({...b,[bn]:b[bn].filter(x=>x.id!==it.id)}))}>Remove</button></div></div></article>)}</div>}</section>
  {sel&&<aside className="drawer" role="dialog" aria-label={'Details: '+sel.title}>
   <div className="row" style={{justifyContent:'space-between'}}><h3>{sel.title}</h3><button className="chip" autoFocus onClick={()=>setSel(null)}>Close</button></div>
   <img src={sel.thumb} alt={sel.title} style={{width:'100%',maxHeight:360,objectFit:'contain',background:'var(--bone)',borderRadius:10,margin:'12px 0'}}/>
   <dl style={{display:'grid',gridTemplateColumns:'auto 1fr',gap:'6px 14px',fontSize:14}}><dt className="hint">Creator</dt><dd style={{margin:0}}>{sel.creator}</dd><dt className="hint">Licence</dt><dd style={{margin:0}}>{sel.licenseUrl?<a href={sel.licenseUrl} target="_blank" rel="noopener noreferrer">{sel.license}</a>:sel.license}</dd>{sel.w&&<><dt className="hint">Size</dt><dd style={{margin:0}}>{sel.w} × {sel.h}px</dd></>}<dt className="hint">Provider</dt><dd style={{margin:0}}>{sel.kind}</dd></dl>
   <p className="hint">Credit text (copy it next to the work where the licence requires attribution):</p><pre className="code" style={{whiteSpace:'pre-wrap'}}>{credit(sel)}</pre>
   <div className="row"><button className="btn" onClick={()=>save(sel)}>Save to “{bn}”</button><button className="chip" onClick={()=>navigator.clipboard?.writeText(credit(sel))}>Copy credit</button><a className="chip" style={{textDecoration:'none'}} href={sel.source} target="_blank" rel="noopener noreferrer">Open original source</a>
    {sel.kind==='Iconify'&&<button className="chip" onClick={async()=>{try{const t=await (await fetch(sel.thumb)).text();await navigator.clipboard.writeText(t);setMsg('SVG copied.')}catch{setMsg('Could not copy the SVG.')}}}>Copy SVG</button>}</div>
  </aside>}
 </div>}
