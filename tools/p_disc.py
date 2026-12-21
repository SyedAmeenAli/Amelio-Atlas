import re
p='src/pages/Discover.tsx';s=open(p,encoding='utf8').read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c,(a[:60],s.count(a));s=s.replace(a,b)
rep("import {loadPages,thumb,Page} from '../lib/data';","import {loadPages,thumb,Page} from '../lib/data';import GalleryCanvas from '../components/GalleryCanvas';")
rep("useState<'masonry'|'grid'|'list'>(saved.layout||'masonry')","useState<'canvas'|'masonry'|'grid'|'list'>(saved.layout||'canvas')")
rep("const el=box.current;if(!el)return;const ro=new ResizeObserver(()=>setWidth(el.clientWidth));ro.observe(el);setWidth(el.clientWidth);return()=>ro.disconnect()},[]);","const el=box.current;if(!el)return;const ro=new ResizeObserver(()=>setWidth(el.clientWidth));ro.observe(el);setWidth(el.clientWidth);return()=>ro.disconnect()},[layout]);")
rep("const el=sentinel.current;if(!el)return;","const el=sentinel.current;if(!el||layout==='canvas')return;")
rep("},{rootMargin:'900px 0px'});io.observe(el);return()=>io.disconnect()},[next,items.length]);","},{rootMargin:'900px 0px'});io.observe(el);return()=>io.disconnect()},[next,items.length,layout]);")
# header
rep("""<div className="kicker">Discover · gallery</div><h1 className="h-page">Browse, find, then make</h1>
  <p className="lead">An endless feed of references: AMELIO's own 405 book pages (always available) plus openly licensed images from Openverse (needs internet). Save to a board, then jump into the tool that fits. Counts below are what has loaded so far, not a library size.</p>""",
"""<div className="eh"><div><div className="kicker">Discover · inspiration</div><h1 className="h-page">Inspiration <em>Gallery.</em></h1>
  <p className="lead">A flat, endless canvas of references: AMELIO’s own book pages plus openly licensed images. Drag to explore, open an image for its source and licence, and save it to a collection.</p></div>
  <aside className="eh-side card"><b>How it works</b><ol><li>Drag the canvas to move; Ctrl + scroll or pinch to zoom.</li><li>Open an image to see creator, licence and credit.</li><li>Press Save to add it to a <a href="#/collections">collection</a>.</li></ol></aside></div>""")
# form restructure
i=s.index('  <form className="row" style={{gap:8,alignItems:\'end\',margin:\'6px 0 14px\'}}');j=s.index('  </form>',i)+len('  </form>')
form='''  <form className="row" style={{gap:10,alignItems:'end',margin:'6px 0 8px'}} onSubmit={e=>{e.preventDefault();setQ(qIn.trim())}} role="search">
   <label className="f" style={{flex:'1 1 240px',maxWidth:460}}>Search this gallery<input className="in" value={qIn} onChange={e=>setQIn(e.target.value)} placeholder={cat==='book'?'e.g. grid, hero, halftone':'e.g. risograph, brutalist, sari'}/></label>
   <button className="btn" type="submit">Search</button>{(q||qIn)&&<button className="chip" type="button" onClick={()=>{setQ('');setQIn('')}}>Clear</button>}
   <label className="f">View<span className="seg" role="group" aria-label="View">{(['canvas','masonry','grid','list'] as const).map(l=><button key={l} type="button" aria-pressed={layout===l} onClick={()=>setLayout(l)}>{l==='canvas'?'Canvas':l==='masonry'?'Feed':l==='grid'?'Grid':'List'}</button>)}</span></label>
   <details className="mf" style={{flexBasis:'100%'}}><summary className="chip" style={{display:'inline-flex',cursor:'pointer'}}>More filters{(orient||use||colour||style||ind||src!=='mix')?' · active':''}</summary>
    <div className="row" style={{gap:10,alignItems:'end',marginTop:10}}>
     <label className="f">Shape<select className="in" value={orient} onChange={e=>setOrient(e.target.value)} disabled={cat==='book'}><option value="">Any</option><option value="tall">Portrait</option><option value="wide">Landscape</option><option value="square">Square</option></select></label>
     <label className="f">Use<select className="in" value={use} onChange={e=>setUse(e.target.value)} disabled={cat==='book'||src==='px'||src==='un'}><option value="">Any open licence</option><option value="commercial">Commercial use OK</option><option value="modification">Can be modified</option></select></label>
     <label className="f">Source<select className="in" value={src} onChange={e=>setSrc(e.target.value)} disabled={cat==='book'}>{SRCS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
     <label className="f">Colour<select className="in" value={colour} onChange={e=>setColour(e.target.value)}>{COLOURS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
     <label className="f">Style<select className="in" value={style} onChange={e=>setStyle(e.target.value)}><option value="">Any style</option>{STYLES.map(v=><option key={v}>{v}</option>)}</select></label>
     <label className="f">Industry<select className="in" value={ind} onChange={e=>setInd(e.target.value)}><option value="">Any industry</option>{INDUSTRIES.map(v=><option key={v}>{v}</option>)}</select></label></div></details>
  </form>'''
s=s[:i]+form+s[j:]
# body
a="""  <div ref={box} className={layout==='list'?'':'mas'} style={layout==='list'?{display:'grid',gap:10}:undefined}>
   {layout==='list'?items.map(c=><Tile key={c.id} c={c}/>):cols.map((col,i)=><div key={i}>{col.map(c=><Tile key={c.id} c={c}/>)}</div>)}
  </div>"""
b="""  {layout==='canvas'?<GalleryCanvas items={items} busy={busy} done={done} note={err} onOpen={c=>setSel(items.find(x=>x.id===c.id)||null)} onSave={c=>{const f=items.find(x=>x.id===c.id);if(f)save(f)}} onMore={()=>next(true)}/>:
  <div ref={box} className={layout==='list'?'':'mas'} style={layout==='list'?{display:'grid',gap:10}:undefined}>
   {layout==='list'?items.map(c=><Tile key={c.id} c={c}/>):cols.map((col,i)=><div key={i}>{col.map(c=><Tile key={c.id} c={c}/>)}</div>)}
  </div>}"""
rep(a,b)
rep("{!items.length&&busy&&<div className=\"mas\" aria-hidden>","{layout!=='canvas'&&!items.length&&busy&&<div className=\"mas\" aria-hidden>")
rep("{!items.length&&!busy&&!err&&<div className=\"card\"","{layout!=='canvas'&&!items.length&&!busy&&!err&&<div className=\"card\"")
rep("<div style={{textAlign:'center',padding:'18px 0 40px'}}>{done?","<div style={{textAlign:'center',padding:'18px 0 40px'}}>{layout==='canvas'?<span className=\"note\">{total} references on the canvas{done?' · that is everything for this search':' · more load as you move toward the bottom'}.</span>:done?")
# drawer additions
rep("""<button className="chip" onClick={()=>{navigator.clipboard?.writeText(credit(sel));flash('Credit copied')}}>Copy credit</button>""","""<button className="chip" onClick={()=>{navigator.clipboard?.writeText(credit(sel));flash('Credit copied')}}>Copy credit</button>
    <button className="chip" onClick={()=>{navigator.clipboard?.writeText(sel.href?location.origin+location.pathname+'#'+sel.href:sel.source);flash('Link copied')}}>Copy link</button>""")
rep("""<p className="note" style={{margin:'4px 0'}}>By {sel.creator} · {sel.license}</p>""","""<p className="note" style={{margin:'4px 0'}}>By {sel.creator} · {sel.license} · from {sel.src==='book'?'AMELIO book':sel.src}</p>
   <div className="row" style={{gap:4}}><span className="tag o">{(CATS.find(x=>x[0]===sel.cat)||CATS[0])[1]}</span>{sel.href&&<span className="tag o">own work</span>}</div>
   <div className="card" style={{margin:'10px 0',display:'grid',gap:4}}><b>Attribution</b><span className="note" style={{margin:0,whiteSpace:'pre-wrap'}}>{credit(sel)}</span></div>""")
rep("""   <div className="card" style={{display:'grid',gap:6,marginTop:10}}><b>Make something from this</b>""","""   {items.filter(x=>x.id!==sel.id&&x.cat===sel.cat&&x.src===sel.src).slice(0,4).length>0&&<div className="card" style={{display:'grid',gap:6,marginTop:10}}><b>Related references</b><div className="row" style={{gap:8}}>{items.filter(x=>x.id!==sel.id&&x.cat===sel.cat&&x.src===sel.src).slice(0,4).map(x=><button key={x.id} className="chip" style={{padding:0,overflow:'hidden',width:72,height:72}} onClick={()=>setSel(x)} aria-label={'Open '+x.title}><img src={x.thumb} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}}/></button>)}</div></div>}
   <div className="card" style={{display:'grid',gap:6,marginTop:10}}><b>Make something from this</b>""")
open(p,'w',encoding='utf8').write(s)
