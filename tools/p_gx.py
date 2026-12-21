def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
def sub(s,a,b,n=1):
    assert s.count(a)==n,(a[:70],s.count(a));return s.replace(a,b)
p='src/pages/Discover.tsx';s=rd(p)
s=sub(s,"import {loadPages,thumb,Page} from '../lib/data';import GalleryCanvas from '../components/GalleryCanvas';","import {loadPages,thumb,Page} from '../lib/data';import GalleryCanvas,{CanvasApi} from '../components/GalleryCanvas';import '../gallery.css';")
s=sub(s,"ratio:number;href?:string};","ratio:number;href?:string;at?:number};")
# era + words
s=sub(s,"const STYLES=[","const ERAS:[string,string][]=[['mid-century','Mid-century'],['modernist','Modernist'],['art deco','Art Deco'],['victorian','Victorian'],['1990s','1990s'],['contemporary','Contemporary']];\nconst STYLES=[")
s=sub(s,"const[ind,setInd]=useState<string>(R0?.ind||'');","const[ind,setInd]=useState<string>(R0?.ind||'');",0) if False else s
s=sub(s,"const[ind,setInd]=useState<string>(R0?.ind||'');const[keys,setKeys]=useState(loadK);","const[ind,setInd]=useState<string>(R0?.ind||'');const[era,setEra]=useState<string>(R0?.era||'');const[keys,setKeys]=useState(loadK);")
s=sub(s,"const key=[cat,q,orient,use,src,colour,style,ind].join('|');","const key=[cat,q,orient,use,src,colour,style,ind,era].join('|');")
s=sub(s,"const words=[q||c[2],style,ind,(src==='px'||src==='un')?'':col[2]].filter(Boolean).join(' ');","const words=[q||c[2],style,ind,era,(src==='px'||src==='un')?'':col[2]].filter(Boolean).join(' ');")
s=sub(s,"},[cat,q,orient,use,done,src,colour,style,ind,keys]);","},[cat,q,orient,use,done,src,colour,style,ind,era,keys]);")
s=sub(s,"snap.current={cat,src,qIn,q,orient,use,colour,style,ind,","snap.current={cat,src,qIn,q,orient,use,colour,style,ind,era,")
# scroll container instead of window
s=sub(s,"const f=()=>{sy.current=window.scrollY};window.addEventListener('scroll',f,{passive:true});return()=>{window.removeEventListener('scroll',f);","const el=scrollRef.current;const f=()=>{sy.current=el?.scrollTop||0};el?.addEventListener('scroll',f,{passive:true});return()=>{el?.removeEventListener('scroll',f);")
s=sub(s,"setTimeout(()=>window.scrollTo(0,r.scroll||0),60);setTimeout(()=>window.scrollTo(0,r.scroll||0),400);","setTimeout(()=>scrollRef.current?.scrollTo(0,r.scroll||0),60);setTimeout(()=>scrollRef.current?.scrollTo(0,r.scroll||0),400);")
s=sub(s,"const io=new IntersectionObserver(es=>{if(es[0].isIntersecting&&!loading.current&&items.length)next(true)},{rootMargin:'900px 0px'})","const io=new IntersectionObserver(es=>{if(es[0].isIntersecting&&!loading.current&&items.length)next(true)},{root:scrollRef.current,rootMargin:'900px 0px'})")
# state block after toast state
s=sub(s,"const [newB,setNewB]=useState('');const[pick,setPick]=useState('Moodboard');","""const [newB,setNewB]=useState('');const[pick,setPick]=useState('Moodboard');
 const scrollRef=useRef<HTMLDivElement>(null);const searchRef=useRef<HTMLInputElement>(null);const apiRef=useRef<CanvasApi|null>(null);
 const mq=useRef(typeof matchMedia==='function'?matchMedia('(min-width:1001px)'):null);
 const[wide,setWide]=useState(()=>mq.current?mq.current.matches:true);
 const[side,setSide]=useState<boolean>(()=>(mq.current?mq.current.matches:true)&&localStorage.getItem('atlas.gx.side')!=='0');
 useEffect(()=>{const m=mq.current;if(!m)return;const f=()=>{setWide(m.matches);setSide(m.matches&&localStorage.getItem('atlas.gx.side')!=='0')};m.addEventListener('change',f);return()=>m.removeEventListener('change',f)},[]);
 const setSideP=(o:boolean)=>{setSide(o);if(wide)localStorage.setItem('atlas.gx.side',o?'1':'0')};
 const[mode,setMode]=useState<'all'|'saved'|'recent'>('all');const[tool,setTool]=useState<'pan'|'arrange'>('pan');const[zoom,setZoom]=useState(80);
 const[openG,setOpenG]=useState<Record<string,boolean>>({topic:true});
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();e.stopImmediatePropagation();searchRef.current?.focus();searchRef.current?.select()}};window.addEventListener('keydown',k,true);return()=>window.removeEventListener('keydown',k,true)},[]);
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!wide&&side&&!sel)setSide(false)};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[wide,side,sel]);
 const savedAll=useMemo(()=>{const out:Card[]=[];const sn=new Set<string>();for(const l of Object.values(boards))for(const x of l as any[]){if(sn.has(x.id))continue;sn.add(x.id);out.push({id:x.id,src:x.kind==='AMELIO'?'book':x.kind==='Commons'?'wikimedia':x.kind==='Pexels'?'pexels':x.kind==='Unsplash'?'unsplash':'openverse',cat:'all',title:x.title,creator:x.creator,license:x.license,licenseUrl:x.licenseUrl||'',source:x.source||'',thumb:x.thumb,full:x.full,ratio:x.w&&x.h?x.w/x.h:1,href:String(x.id).startsWith('bk:')?'/book/'+String(x.id).slice(3):undefined,at:x.at||0})}return out},[boards]);
 const savedIds=useMemo(()=>new Set(savedAll.map(x=>x.id)),[savedAll]);
 const recent=useMemo(()=>[...savedAll].map((x,i)=>({x,i})).sort((a,b)=>(b.x.at||0)-(a.x.at||0)||b.i-a.i).slice(0,24).map(o=>o.x),[savedAll]);
 const shown=mode==='saved'?savedAll:mode==='recent'?recent:items;
 const idx=sel?shown.findIndex(x=>x.id===sel.id):-1;const step=(d:number)=>{if(!shown.length)return;const n=shown[((idx<0?0:idx)+d+shown.length)%shown.length];if(n)setSel(n)};
 const clearAll=()=>{setCat('all');setQ('');setQIn('');setOrient('');setUse('');setSrc('mix');setColour('');setStyle('');setInd('');setEra('');setMode('all')};
 const nAct=(cat!=='all'?1:0)+(colour?1:0)+(era?1:0)+(src!=='mix'?1:0)+(orient?1:0)+(use?1:0)+(style?1:0)+(ind?1:0)+(q?1:0);""")
# save adds timestamp
s=sub(s,"w:Math.round(c.ratio*100),h:100}]}})};","w:Math.round(c.ratio*100),h:100,at:Date.now()}]}})};")
# new render
i=s.index(" const total=items.length;\n return <div className=\"wrap\">");j=s.index("  {sel&&<aside className=\"drawer\"")
NEW=r'''
 const total=shown.length;const TOPICS=['posters','branding','type','ui','texture','arch','pack','editorial'];const MEDIUM=['book','photo','illus','3d'];
 const lab=(id:string)=>CATS.find(x=>x[0]===id)![1];
 const Fg=({id,title,active,reset,children}:{id:string;title:string;active:boolean;reset:()=>void;children:any})=>{const o=!!openG[id];return <div className="gx-fg"><button className="gx-fh" aria-expanded={o} aria-controls={'fg-'+id} onClick={()=>setOpenG(g=>({...g,[id]:!g[id]}))}><span>{title}</span>{active&&<i className="gx-dot" aria-label="has an active choice"/>}<b aria-hidden="true">{o?'−':'+'}</b></button>
  {o&&<div id={'fg-'+id} className="gx-fb">{children}{active&&<button className="gx-reset" onClick={reset}>Reset {title.toLowerCase()}</button>}</div>}</div>};
 const Opt=({on,set,children,dis}:{on:boolean;set:()=>void;children:any;dis?:boolean})=><button className={'gx-o'+(on?' on':'')} aria-pressed={on} disabled={dis} onClick={set}>{children}</button>;
 const book=cat==='book';
 const acts:[string,()=>void][]=[...(cat!=='all'?[[lab(cat),()=>setCat('all')] as [string,()=>void]]:[]),...(colour?[[COLOURS.find(x=>x[0]===colour)![1],()=>setColour('')] as [string,()=>void]]:[]),...(era?[[ERAS.find(x=>x[0]===era)![1],()=>setEra('')] as [string,()=>void]]:[]),...(src!=='mix'?[[SRCS.find(x=>x[0]===src)![1].replace(/ \(.*\)/,''),()=>setSrc('mix')] as [string,()=>void]]:[]),...(orient?[[orient==='tall'?'Portrait':orient==='wide'?'Landscape':'Square',()=>setOrient('')] as [string,()=>void]]:[]),...(use?[[use==='commercial'?'Commercial use':'Can be modified',()=>setUse('')] as [string,()=>void]]:[]),...(q?[['“'+q+'”',()=>{setQ('');setQIn('')}] as [string,()=>void]]:[])];
 const emptyMsg=mode==='saved'?'You have not saved anything yet. Press the bookmark on any reference and it will appear here.':mode==='recent'?'Nothing saved recently. References you save will show up here, newest first.':err||'Nothing matched. Try another topic or clear the filters.';
 return <div className={'gx'+(side?'':' shut')+(wide?'':' narrow')}>
  {!wide&&side&&<div className="gx-scrim" onClick={()=>setSide(false)} aria-hidden="true"/>}
  <aside id="gx-side" className="gx-side" aria-label="References: navigation and filters" inert={!side}>
   <div className="gx-si">
    <button className="gx-close" onClick={()=>setSideP(false)} aria-label="Close the References sidebar" title="Close sidebar"><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M8 1L2 8l6 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
    <span className="gx-tag">Explore</span><h1 className="gx-h1">References</h1><p className="gx-ds">A visual library of design, art, culture and ideas.</p>
    <nav className="gx-nav" aria-label="References views">
     <button className={mode==='all'?'on':''} aria-current={mode==='all'?'page':undefined} onClick={()=>setMode('all')}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 2.5h6v6h-6zM11.5 2.5h6v6h-6zM2.5 11.5h6v6h-6zM11.5 11.5h6v6h-6z" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>All References</button>
     <a href="#/collections"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5l7.5 4-7.5 4-7.5-4zM2.5 10.5l7.5 4 7.5-4M2.5 14l7.5 4 7.5-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>Collections</a>
     <button className={mode==='saved'?'on':''} aria-current={mode==='saved'?'page':undefined} onClick={()=>setMode('saved')}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h10v15l-5-3.8-5 3.8z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>Saved<span className="gx-n">{savedAll.length}</span></button>
     <button className={mode==='recent'?'on':''} aria-current={mode==='recent'?'page':undefined} onClick={()=>setMode('recent')}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M10 5.5V10l3 2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>Recently Added</button></nav>
    <hr className="gx-hr"/>
    <h2 className="gx-fl">Filters{nAct>0&&<span className="gx-n">{nAct}</span>}</h2>
    <div className="gx-fgs">
     <Fg id="topic" title="Topic" active={cat!=='all'&&TOPICS.includes(cat)} reset={()=>setCat('all')}><Opt on={cat==='all'} set={()=>setCat('all')}>Everything</Opt>{TOPICS.map(t=><Opt key={t} on={cat===t} set={()=>setCat(t)}>{lab(t)}</Opt>)}</Fg>
     <Fg id="medium" title="Medium" active={MEDIUM.includes(cat)||!!orient} reset={()=>{if(MEDIUM.includes(cat))setCat('all');setOrient('')}}>{MEDIUM.map(t=><Opt key={t} on={cat===t} set={()=>setCat(t)}>{lab(t)}</Opt>)}<p className="gx-sub">Shape</p>{([['','Any'],['tall','Portrait'],['wide','Landscape'],['square','Square']] as [string,string][]).map(([v,l])=><Opt key={v} on={orient===v} dis={book} set={()=>setOrient(v)}>{l}</Opt>)}<p className="gx-note">Topic and Medium both choose the category, so one at a time.</p></Fg>
     <Fg id="colour" title="Colour" active={!!colour} reset={()=>setColour('')}>{COLOURS.filter(c=>c[0]).map(([v,l,w,pk])=><Opt key={v} on={colour===v} set={()=>setColour(colour===v?'':v)}><i className="gx-sw" style={{background:({red:'#D93A2B',orange:'#F2661C',yellow:'#F2C81E',green:'#3FA35B',blue:'#2A5BD7',purple:'#7B4FC9',pink:'#E96B9A',black:'#171513',white:'#FFFDF9',gray:'#8C867D',brown:'#7A5238',teal:'#1F9AA0'} as any)[v]||'#999'}}/>{l}</Opt>)}</Fg>
     <Fg id="era" title="Era" active={!!era} reset={()=>setEra('')}>{ERAS.map(([v,l])=><Opt key={v} on={era===v} dis={book} set={()=>setEra(era===v?'':v)}>{l}</Opt>)}<p className="gx-note">Sources do not date images by era, so this adds the word to the search.</p></Fg>
     <Fg id="source" title="Source" active={src!=='mix'||!!use} reset={()=>{setSrc('mix');setUse('')}}>{SRCS.map(([v,l])=><Opt key={v} on={src===v} dis={book} set={()=>setSrc(v)}>{l}</Opt>)}<p className="gx-sub">Licence use</p>{([['','Any open licence'],['commercial','Commercial use OK'],['modification','Can be modified']] as [string,string][]).map(([v,l])=><Opt key={v} on={use===v} dis={book||src==='px'||src==='un'} set={()=>setUse(v)}>{l}</Opt>)}<p className="gx-note">Pexels and Unsplash need a free key, set under Connect below.</p></Fg>
    </div>
    <details className="gx-keys"><summary>Connect Pexels or Unsplash</summary><p className="gx-note">Free keys, kept in this browser only and sent only to that service. Untested in AMELIO because no keys were available when it was built.</p>
     <label className="f">Pexels key<input className="in" type="password" autoComplete="off" value={keys.pexels||''} onChange={e=>{const k={...keys,pexels:e.target.value.trim()};setKeys(k);localStorage.setItem(KKEY,JSON.stringify(k))}}/></label>
     <label className="f">Unsplash access key<input className="in" type="password" autoComplete="off" value={keys.unsplash||''} onChange={e=>{const k={...keys,unsplash:e.target.value.trim()};setKeys(k);localStorage.setItem(KKEY,JSON.stringify(k))}}/></label></details>
    <button className="gx-clear" onClick={clearAll} title="Clears filters and search only. Saved references and collections are kept."><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5.5A7 7 0 1 1 3.5 11M5 2v4h4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>Clear all</button>
   </div></aside>
  <section className="gx-main" aria-label="References canvas">
   {!side&&wide&&<button className="gx-open" onClick={()=>setSideP(true)} aria-label="Open the References sidebar" title="Open sidebar"><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 1l6 7-6 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></button>}
   <div className="gx-bar" role="toolbar" aria-label="Gallery tools">
    {!wide&&<button className="gx-ft" onClick={()=>setSideP(true)} aria-expanded={side} aria-controls="gx-side"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M6 10h8M8.5 15h3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>Filters{nAct>0&&<span className="gx-n">{nAct}</span>}</button>}
    <form className="gx-search" role="search" onSubmit={e=>{e.preventDefault();setMode('all');setQ(qIn.trim())}}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
     <input ref={searchRef} type="search" value={qIn} onChange={e=>setQIn(e.target.value)} placeholder="Search the Atlas — images, books, designers, tools..." aria-label="Search the Atlas"/><kbd title="Focus this search">Ctrl K</kbd></form>
    <div className="gx-grp" role="group" aria-label="Canvas tool"><button className={tool==='pan'?'on':''} aria-pressed={tool==='pan'} onClick={()=>setTool('pan')} title="Hand: drag the canvas to pan" aria-label="Hand tool: pan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V5a1.5 1.5 0 013 0v5m0 0V4a1.5 1.5 0 013 0v7m0-3a1.5 1.5 0 013 0v6c0 4-2.5 6-6 6s-5-1.5-7-5l-1.5-3a1.5 1.5 0 012.4-1.6L9 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
     <button className={tool==='arrange'?'on':''} aria-pressed={tool==='arrange'} onClick={()=>setTool('arrange')} title="Arrange: drag a card to move it (empty space still pans)" aria-label="Arrange tool: move cards"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0"/></svg></button></div>
    <div className="gx-grp gx-z" role="group" aria-label="Zoom"><button onClick={()=>apiRef.current?.zoomOut()} disabled={layout!=='canvas'} aria-label="Zoom out" title="Zoom out">−</button><output aria-live="off">{layout==='canvas'?zoom+'%':'—'}</output><button onClick={()=>apiRef.current?.zoomIn()} disabled={layout!=='canvas'} aria-label="Zoom in" title="Zoom in">+</button></div>
    <button className="gx-sq" onClick={()=>apiRef.current?.fit()} disabled={layout!=='canvas'} aria-label="Fit all references to the screen" title="Fit all"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
    <button className="gx-sq gx-rs" onClick={()=>apiRef.current?.reset()} disabled={layout!=='canvas'} aria-label="Reset view to 100%" title="Reset view">1:1</button>
    <div className="gx-grp gx-view" role="group" aria-label="View">{(['canvas','grid','masonry','list'] as const).map(l=><button key={l} className={layout===l?'on':''} aria-pressed={layout===l} onClick={()=>setLayout(l)}>{l==='canvas'?'Canvas':l==='masonry'?'Feed':l==='grid'?'Grid':'List'}</button>)}</div></div>
   <div className="gx-act" aria-live="polite"><span className="gx-count">{mode==='saved'?'Saved':mode==='recent'?'Recently added':'References'} · {total}{mode==='all'&&!done&&total?'+':''}</span>{acts.map(([l,f])=><button key={l} className="gx-chip" onClick={f} aria-label={'Remove filter '+l}>{l} <span aria-hidden="true">×</span></button>)}{mode==='all'&&(style||ind||(colour&&src!=='px'&&src!=='un')||era)&&<span className="gx-note">Colour, era and style add words to the search, so results are approximate.</span>}</div>
   {toast&&<div className="gx-toast" role="status">{toast}</div>}
   <div className="gx-body" ref={scrollRef} style={layout==='canvas'?{overflow:'hidden'}:undefined}>
    {layout==='canvas'?<GalleryCanvas items={shown} busy={mode==='all'&&busy} done={mode!=='all'||done} note={emptyMsg} arrange={tool==='arrange'} apiRef={apiRef} onZoom={setZoom} savedIds={savedIds} onOpen={c=>setSel(shown.find(x=>x.id===c.id)||null)} onSave={c=>{const f=shown.find(x=>x.id===c.id);if(f)save(f)}} onMore={()=>{if(mode==='all')next(true)}}/>:
    <div className="gx-flow"><div ref={box} className={layout==='list'?'':'mas'} style={layout==='list'?{display:'grid',gap:10}:undefined}>
     {layout==='list'?shown.map(c=><Tile key={c.id} c={c}/>):cols.map((col,i)=><div key={i}>{(mode==='all'?col:col.filter(x=>shown.some(y=>y.id===x.id))).map(c=><Tile key={c.id} c={c}/>)}</div>)}</div>
     {mode!=='all'&&!shown.length&&<div className="card"><b>{emptyMsg}</b></div>}
     {mode==='all'&&!items.length&&busy&&<p className="note">Loading references…</p>}
     {mode==='all'&&!items.length&&!busy&&!err&&<div className="card"><b>Nothing matched.</b><p className="note">Try a broader word, another topic, or Clear all.</p></div>}
     {err&&<div className="card" role="alert" style={{marginTop:12}}><b>{err}</b><div className="row" style={{marginTop:8}}><button className="chip" onClick={()=>{setErr('');errRef.current=false;off.current=new Set();next()}}>Retry</button></div></div>}
     <div ref={sentinel} style={{height:1}}/>
     <div style={{textAlign:'center',padding:'18px 0 40px'}}>{mode!=='all'?null:done?<span className="note">That is everything for this search ({items.length}).</span>:<button className="chip" onClick={()=>next()} disabled={busy}>{busy?'Loading…':'Load more'}</button>}</div></div>}
   </div>
  </section>
'''
s=s[:i]+NEW+s[j:]
# drawer header: prev/next
s=sub(s,'''<div style={{display:'flex',justifyContent:'space-between',gap:8}}><b style={{fontSize:18}}>{sel.title}</b><button className="chip" autoFocus onClick={()=>setSel(null)}>Close</button></div>''','''<div className="gx-dh"><button className="chip" onClick={()=>step(-1)} aria-label="Previous reference" disabled={shown.length<2}>‹ Prev</button><span className="gx-mono">{idx>=0?idx+1:'–'} / {shown.length}</span><button className="chip" onClick={()=>step(1)} aria-label="Next reference" disabled={shown.length<2}>Next ›</button><button className="chip gx-x" autoFocus onClick={()=>setSel(null)} aria-label="Close details">Close ✕</button></div><h2 className="gx-dt">{sel.title}</h2>''')
s=sub(s," </div>}\n"," </div>}\n") if False else s
wr(p,s)
