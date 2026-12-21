p='C:/amelio_atlas/src/pages/LogoLab.tsx';s=open(p,encoding='utf8').read()
def rep(a,b):
    global s;assert s.count(a)==1,(a[:70],s.count(a));s=s.replace(a,b)
rep("import {b64,download,svgToPng,idbGet,idbSet} from '../lib/io';","import {b64,download,svgToPng,idbGet,idbSet} from '../lib/io';import {Nd,node,pathD,pathBox,nearest,insertAt} from '../lib/pathTool';")
rep("type Kind='rect'|'ellipse'|'poly'|'star'|'line'|'text';","type Kind='rect'|'ellipse'|'poly'|'star'|'line'|'text'|'path';")
rep("fw:number;ls:number};","fw:number;ls:number;nodes?:Nd[];closed?:boolean};\nconst boxOf=(o:O)=>o.k==='path'?pathBox(o.nodes||[],!!o.closed,o.x,o.y):{cx:o.x,cy:o.y,w:o.w,h:o.h};")
rep("  case 'text':return <text key={o.id}","  case 'path':return <path key={o.id} transform={t} d={pathD(o.nodes||[],!!o.closed)} strokeLinejoin=\"round\" {...c}/>;\n  case 'text':return <text key={o.id}")
rep("const svgRef=useRef<SVGSVGElement>(null);","const svgRef=useRef<SVGSVGElement>(null);\n const[tool,setTool]=useState<'select'|'pen'|'node'|'add'>('select');const[draft,setDraft]=useState<Nd[]|null>(null);const[selNode,setSelNode]=useState<number|null>(null);const[cur,setCur]=useState<{x:number;y:number}|null>(null);const nd=useRef<{kind:'node'|'in'|'out';i:number;saved:boolean}|null>(null);const newDrag=useRef(false);")
# selection rect
rep("{S&&<rect x={S.x-S.w/2-4} y={S.y-S.h/2-4} width={S.w+8} height={S.h+8} fill=\"none\" stroke=\"#2448C8\" strokeDasharray=\"3 3\" transform={`rotate(${S.rot} ${S.x} ${S.y})`} pointerEvents=\"none\"/>}",
"{S&&(()=>{const b=boxOf(S);return <rect x={b.cx-b.w/2-4} y={b.cy-b.h/2-4} width={b.w+8} height={b.h+8} fill=\"none\" stroke=\"#2448C8\" strokeDasharray=\"3 3\" transform={`rotate(${S.rot} ${b.cx} ${b.cy})`} pointerEvents=\"none\"/>})()}\n     {draft&&<g pointerEvents=\"none\"><path d={pathD(cur?[...draft,node(cur.x,cur.y)]:draft,false)} fill=\"none\" stroke=\"#2448C8\" strokeWidth={2}/>{draft.map((n,i)=><rect key={i} x={n.x-4} y={n.y-4} width={8} height={8} fill={i===0?'#E45E43':'#fff'} stroke=\"#2448C8\"/>)}</g>}\n     {S&&S.k==='path'&&(tool==='node'||tool==='add')&&<g transform={`translate(${S.x} ${S.y})`}>{(S.nodes||[]).map((n,i)=><g key={i}>{i===selNode&&<>{(n.ix||n.iy)?<g><line x1={n.x} y1={n.y} x2={n.x+n.ix} y2={n.y+n.iy} stroke=\"#2448C8\"/><circle cx={n.x+n.ix} cy={n.y+n.iy} r={5} fill=\"#fff\" stroke=\"#2448C8\" style={{cursor:'grab'}} onPointerDown={e=>ndown(e,'in',i)}/></g>:null}{(n.ox||n.oy)?<g><line x1={n.x} y1={n.y} x2={n.x+n.ox} y2={n.y+n.oy} stroke=\"#2448C8\"/><circle cx={n.x+n.ox} cy={n.y+n.oy} r={5} fill=\"#fff\" stroke=\"#2448C8\" style={{cursor:'grab'}} onPointerDown={e=>ndown(e,'out',i)}/></g>:null}</>}<rect x={n.x-5} y={n.y-5} width={10} height={10} fill={i===selNode?'#2448C8':'#fff'} stroke=\"#2448C8\" strokeWidth={1.5} style={{cursor:'move'}} onPointerDown={e=>ndown(e,'node',i)}/></g>)}</g>}")
rep("const xs=objs.flatMap(o=>[o.x-o.w/2,o.x+o.w/2]),ys=objs.flatMap(o=>[o.y-o.h/2,o.y+o.h/2]);","const bx=objs.map(boxOf);const xs=bx.flatMap(b=>[b.cx-b.w/2,b.cx+b.w/2]),ys=bx.flatMap(b=>[b.cy-b.h/2,b.cy+b.h/2]);")
rep("Math.max(...objs.map(o=>Math.max(o.w,o.h)),100)","Math.max(...objs.map(o=>{const b=boxOf(o);return Math.max(b.w,b.h)}),100)")
rep("onPointerMove={move} onPointerUp={()=>{drag.current=null}} onPointerDown={()=>setSel(null)}","onPointerMove={smove} onPointerUp={sup} onPointerDown={sdown} style={{cursor:tool==='pen'?'crosshair':undefined}}")
rep("<g key={o.id} onPointerDown={e=>down(e,o)} style={{cursor:'move'}} data-ver={ver}>","<g key={o.id} onPointerDown={e=>gdown(e,o)} style={{cursor:tool==='select'?'move':tool==='pen'?'crosshair':'pointer'}} data-ver={ver}>")
rep(" const move=(e:React.PointerEvent)=>{const d=drag.current;"," const moveObj=(e:React.PointerEvent)=>{const d=drag.current;")
# logic block inserted before 'const add='
logic="""
 const setNodes=(id:number,fn:(n:Nd[])=>Nd[],push=true)=>commit(objs.map(o=>o.id===id?{...o,nodes:fn(o.nodes||[])}:o),push);
 const pen0=()=>({x:0,y:0});
 const finish=(closed:boolean)=>{const n=draft;setDraft(null);setCur(null);if(!n||n.length<2){setMsg('A path needs at least two points.');return}const o=mk('path',{x:0,y:0,w:0,h:0,nodes:n,closed,fill:closed?PAL[objs.length%PAL.length]:'none',stroke:closed?'none':'#191817',sw:closed?0:10});commit([...objs,o]);setSel(o.id);setSelNode(null);setTool('node')};
 const sdown=(e:React.PointerEvent)=>{const p=pt(e);
  if(tool==='pen'){e.preventDefault();const q={x:sn(p.x),y:sn(p.y)};if(draft&&draft.length>=3&&Math.hypot(q.x-draft[0].x,q.y-draft[0].y)<12){finish(true);return}setDraft(d=>[...(d||[]),node(q.x,q.y)]);newDrag.current=true;try{(e.currentTarget as Element).setPointerCapture(e.pointerId)}catch{}return}
  setSel(null);setSelNode(null)};
 const gdown=(e:React.PointerEvent,o:O)=>{
  if(tool==='pen')return;
  if(tool==='add'&&o.k==='path'){e.stopPropagation();const p=pt(e);const n=(o.nodes||[]);const r=nearest(n,!!o.closed,p.x-o.x,p.y-o.y);if(r.d>14){setSel(o.id);return}commit(objs.map(x=>x.id===o.id?{...x,nodes:insertAt(n,r.seg,r.t)}:x));setSel(o.id);setSelNode(r.seg+1);return}
  if(tool==='node'){e.stopPropagation();setSel(o.id);setSelNode(null);return}
  down(e,o)};
 const ndown=(e:React.PointerEvent,kind:'node'|'in'|'out',i:number)=>{e.stopPropagation();setSelNode(i);nd.current={kind,i,saved:false};try{(e.currentTarget as Element).setPointerCapture(e.pointerId)}catch{}};
 const smove=(e:React.PointerEvent)=>{const p=pt(e);
  if(tool==='pen'){if(draft)setCur({x:sn(p.x),y:sn(p.y)});if(newDrag.current&&draft&&draft.length){const l=draft[draft.length-1];const dx=p.x-l.x,dy=p.y-l.y;if(Math.hypot(dx,dy)>4)setDraft(d=>d!.map((n,i)=>i===d!.length-1?{...n,ox:dx,oy:dy,ix:-dx,iy:-dy,smooth:true}:n))}return}
  const g=nd.current;if(g&&S&&S.k==='path'){if(!g.saved){hist.current.push(objs);fut.current=[];g.saved=true}const lx=p.x-S.x,ly=p.y-S.y;
   setObjs(os=>os.map(o=>{if(o.id!==S.id)return o;const n=(o.nodes||[]).map(q=>({...q}));const m=n[g.i];if(!m)return o;
    if(g.kind==='node'){m.x=sn(lx);m.y=sn(ly)}
    else{const dx=lx-m.x,dy=ly-m.y;if(g.kind==='in'){m.ix=dx;m.iy=dy}else{m.ox=dx;m.oy=dy}
     if(m.smooth){const L=g.kind==='in'?Math.hypot(m.ox,m.oy)||Math.hypot(dx,dy):Math.hypot(m.ix,m.iy)||Math.hypot(dx,dy);const d=Math.hypot(dx,dy)||1;const ux=-dx/d*L,uy=-dy/d*L;if(g.kind==='in'){m.ox=ux;m.oy=uy}else{m.ix=ux;m.iy=uy}}}
    return{...o,nodes:n}}));return}
  moveObj(e)};
 const sup=()=>{drag.current=null;nd.current=null;newDrag.current=false};
 const delNode=():boolean=>{if(!S||S.k!=='path'||selNode==null)return false;const n=S.nodes||[];if(n.length<=2){commit(objs.filter(o=>o.id!==S.id));setSel(null);setSelNode(null);return true}setNodes(S.id,x=>x.filter((_,i)=>i!==selNode));setSelNode(null);return true};
 const toggleSmooth=()=>{if(!S||S.k!=='path'||selNode==null)return;setNodes(S.id,n=>n.map((q,i)=>{if(i!==selNode)return q;if(q.smooth)return{...q,smooth:false};
   if(q.ix||q.iy||q.ox||q.oy)return{...q,smooth:true};const a=n[(i-1+n.length)%n.length],b=n[(i+1)%n.length];const tx=b.x-a.x,ty=b.y-a.y,tl=Math.hypot(tx,ty)||1;const L=Math.min(Math.hypot(b.x-q.x,b.y-q.y),Math.hypot(a.x-q.x,a.y-q.y))/3;return{...q,smooth:true,ox:tx/tl*L,oy:ty/tl*L,ix:-tx/tl*L,iy:-ty/tl*L}}))};
 const retract=()=>{if(!S||S.k!=='path'||selNode==null)return;setNodes(S.id,n=>n.map((q,i)=>i===selNode?{...q,ix:0,iy:0,ox:0,oy:0,smooth:false}:q))};
 const setClosed=(c:boolean)=>{if(!S||S.k!=='path')return;commit(objs.map(o=>o.id===S.id?{...o,closed:c,fill:c&&o.fill==='none'?PAL[objs.length%PAL.length]:o.fill}:o))};
 const SN=S&&S.k==='path'&&selNode!=null?(S.nodes||[])[selNode]:undefined;
"""
rep(" const add=(k:Kind)=>",logic+" const add=(k:Kind)=>")
# kb
rep("if((e.key==='Delete'||e.key==='Backspace')&&sel!=null){commit(objs.filter(o=>o.id!==sel));setSel(null)}","if(e.key==='Enter'&&draft){finish(false);return}if(e.key==='Escape'){if(draft){setDraft(null);setCur(null)}else setTool('select');return}if(!e.ctrlKey&&!e.metaKey&&!draft){const kk=e.key.toLowerCase();if(kk==='v')setTool('select');else if(kk==='p')setTool('pen');else if(kk==='a')setTool('node');else if(kk==='+'||kk==='=')setTool('add')}if((e.key==='Delete'||e.key==='Backspace')&&draft){e.preventDefault();setDraft(d=>d&&d.length>1?d.slice(0,-1):null);return}if((e.key==='Delete'||e.key==='Backspace')&&sel!=null){if(!delNode()){commit(objs.filter(o=>o.id!==sel));setSel(null)}}")
# tool buttons
rep("<div className=\"row\" style={{margin:'12px 0'}}>{(['rect'","<div className=\"row\" style={{margin:'12px 0'}} role=\"group\" aria-label=\"Drawing tools\">{([['select','Select','V','Move and resize shapes'],['pen','Pen','P','Click to add corner points, click and drag for curves. Click the first point to close, Enter to finish.'],['node','Edit points','A','Drag points and handles of a path'],['add','Add point','+','Click on a path to add a point']] as const).map(([k,l,key,t])=><button key={k} className={'chip'+(tool===k?' on':'')} aria-pressed={tool===k} title={t+' ('+key+')'} onClick={()=>{if(draft&&k!=='pen')setDraft(null);setTool(k)}}>{l} <span style={{opacity:.6}}>{key}</span></button>)}<span aria-hidden style={{width:1,alignSelf:'stretch',background:'var(--bd)'}}/>{(['rect'")
# inspector
rep("{F('X','x')}{F('Y','y')}{F('Width','w')}{F('Height','h')}{F('Rotate°','rot')}","{S.k!=='path'&&<>{F('X','x')}{F('Y','y')}{F('Width','w')}{F('Height','h')}{F('Rotate°','rot')}</>}")
pcard="""    {(tool!=='select'||(S&&S.k==='path'))&&<div className="card" style={{display:'grid',gap:8}}><b>Pen and points</b>
     <p className="hint" style={{margin:0}}>{tool==='pen'?(draft?`Drawing: ${draft.length} point${draft.length===1?'':'s'}. Click to add a corner, click and drag to pull a curve. Click the first (orange) point to close. Backspace removes the last point.`:'Click on the canvas to start a path. Click and drag to make a curve.'):tool==='node'?'Click a path, then drag its points. Click a point to show its curve handles and drag those to shape the curve.':tool==='add'?'Click on a path to add a point where you click.':'Pick Pen to draw a path.'}</p>
     {draft&&<div className="row"><button className="chip" onClick={()=>finish(false)} disabled={draft.length<2}>Finish open path (Enter)</button><button className="chip" onClick={()=>finish(true)} disabled={draft.length<3}>Close path</button><button className="chip" onClick={()=>{setDraft(null);setCur(null)}}>Cancel (Esc)</button></div>}
     {S&&S.k==='path'&&<><label className="f">Path<button className="chip" aria-pressed={!!S.closed} onClick={()=>setClosed(!S.closed)}>{S.closed?'Closed (click to open)':'Open (click to close)'}</button></label>
      <p className="hint" style={{margin:0}}>{(S.nodes||[]).length} points{SN?` · point ${selNode!+1} selected, ${SN.smooth?'smooth':'corner'}`:' · none selected'}</p>
      <div className="row"><button className="chip" disabled={!SN} onClick={toggleSmooth}>{SN?.smooth?'Make corner':'Make smooth'}</button><button className="chip" disabled={!SN||!(SN.ix||SN.iy||SN.ox||SN.oy)} onClick={retract}>Remove handles</button><button className="chip" disabled={!SN} onClick={()=>delNode()}>Delete point</button></div></>}</div>}
"""
rep("    <div className=\"card\"><b>Layers</b>",pcard+"    <div className=\"card\"><b>Layers</b>")
rep("Not yet: pen/Bézier tools, boolean operations, or any AI generation","New: a pen tool for Bézier paths with editable points. Still not here: boolean operations (union, subtract) or any AI generation")
open(p,'w',encoding='utf8').write(s)
