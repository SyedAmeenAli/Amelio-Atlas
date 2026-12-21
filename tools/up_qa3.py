def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
# Poster + Logo: layers visible in Simple mode
p='src/pages/Poster.tsx';s=rd(p)
a='<div data-adv className="card"><b>Layers</b>{[...page.objs]'
assert s.count(a)==1
s=s.replace(a,'<div className="card" role="group" aria-label="Layers (keyboard alternative to clicking the page)"><b>Layers</b><p className="note" style={{margin:\'2px 0\'}}>Select a layer here, then use the arrow keys to move it, [ and ] to reorder, Delete to remove.</p>{[...page.objs]')
wr(p,s)
p='src/pages/LogoLab.tsx';s=rd(p)
a='<div data-adv className="card"><b>Layers</b>{[...objs]'
assert s.count(a)==1
s=s.replace(a,'<div className="card" role="group" aria-label="Layers (keyboard alternative to clicking the canvas)"><b>Layers</b><p className="note" style={{margin:\'2px 0\'}}>Select a layer here, then use the arrow keys to move it and Delete to remove.</p>{[...objs]')
wr(p,s)
# Shape lab keyboard grid
p='src/pages/ShapeLab.tsx';s=rd(p)
a='''onPointerDown={e=>{e.preventDefault();down(x,y)}} onPointerEnter'''
assert s.count(a)==1
s=s.replace(a,'''data-cell={x+','+y} tabIndex={(fc?fc[0]===x&&fc[1]===y:x===0&&y===0)?0:-1} aria-label={`Row ${y+1}, column ${x+1}, ${v?'filled':'empty'}`} onFocus={()=>setFc([x,y])} onKeyDown={e=>{const mv:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(mv[e.key]){e.preventDefault();const nx=Math.max(0,Math.min(n-1,x+mv[e.key][0])),ny=Math.max(0,Math.min(n-1,y+mv[e.key][1]));(e.currentTarget.parentElement?.querySelector(`[data-cell="${nx},${ny}"]`) as HTMLElement|null)?.focus()}else if(e.key===' '||e.key==='Enter'){e.preventDefault();hist.current.push(g);fut.current=[];paint(x,y,!v)}}} onPointerDown={e=>{e.preventDefault();down(x,y)}} onPointerEnter''')
a=' const paint=(x:number'
assert s.count(a)==1
s=s.replace(a,' const[fc,setFc]=useState<[number,number]|null>(null);\n'+a)
a='aria-label="Shape grid">'
assert s.count(a)==1
s=s.replace(a,'aria-label="Shape grid. Arrow keys move between cells; Space or Enter toggles the focused cell (symmetry applies).">')
wr(p,s)
# Whiteboard object list
p='src/pages/Whiteboard.tsx';s=rd(p)
a='    <div className="card" style={{display:\'grid\',gap:8}}><b>Save and export</b>'
assert s.count(a)==1
b='''    <div className="card" role="group" aria-label="Objects (keyboard alternative to clicking the board)" style={{display:'grid',gap:6}}><b>Objects</b><p className="note" style={{margin:0}}>Select here, then arrow keys move it, Delete removes it. Ctrl or Shift selects several.</p>
     <div style={{display:'grid',gap:4,maxHeight:220,overflow:'auto'}}>{doc.objs.map(o=>{const nm=(o.t||'').trim().slice(0,22);return <button key={o.id} className="chip" aria-pressed={sel.includes(o.id)} style={{textAlign:'left',background:sel.includes(o.id)?'var(--ink)':undefined,color:sel.includes(o.id)?'var(--ivory)':undefined}} onClick={e=>{setSelC(null);setSel(p=>(e.shiftKey||e.ctrlKey||e.metaKey)?(p.includes(o.id)?p.filter(x=>x!==o.id):[...p,o.id]):[o.id])}}>{o.k}{nm?` — ${nm}`:''}</button>})}
     {doc.conns.map(c=>{const A=doc.objs.find(o=>o.id===c.a),B=doc.objs.find(o=>o.id===c.b);return <button key={'c'+c.id} className="chip" aria-pressed={selC===c.id} style={{textAlign:'left',background:selC===c.id?'var(--ink)':undefined,color:selC===c.id?'var(--ivory)':undefined}} onClick={()=>{setSelC(c.id);setSel([])}}>connector — {(A?.t||A?.k||'?').slice(0,14)} → {(B?.t||B?.k||'?').slice(0,14)}</button>})}
     {!doc.objs.length&&<span className="note">Empty board. Press a tool letter (S sticky, R rectangle) and click the board, or use Screens below.</span>}</div>
     {(sel.length>0||selC!=null)&&<button className="chip" onClick={del}>Delete selected</button>}</div>
'''
s=s.replace(a,b+a)
wr(p,s)
