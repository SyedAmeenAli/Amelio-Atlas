p='C:/amelio_atlas/src/pages/LogoLab.tsx';s=open(p,encoding='utf8').read()
def rep(a,b):
    global s;assert s.count(a)==1,(a[:70],s.count(a));s=s.replace(a,b)
rep("import {Nd,node,pathD,pathBox,nearest,insertAt} from '../lib/pathTool';","import {Nd,node,pathD,pathBox,nearest,insertAt} from '../lib/pathTool';import {boolOp,canBool,BOp} from '../lib/booleanOps';")
rep("nodes?:Nd[];closed?:boolean};","nodes?:Nd[];closed?:boolean;d?:string;bb?:[number,number,number,number]};")
rep("const boxOf=(o:O)=>o.k==='path'?","const boxOf=(o:O)=>o.k==='path'&&o.d&&o.bb?{cx:o.bb[0]+o.bb[2]/2+o.x,cy:o.bb[1]+o.bb[3]/2+o.y,w:o.bb[2],h:o.bb[3]}:o.k==='path'?")
rep("d={pathD(o.nodes||[],!!o.closed)} strokeLinejoin","d={o.d||pathD(o.nodes||[],!!o.closed)} fillRule=\"evenodd\" strokeLinejoin")
rep("const[tool,setTool]=useState","const[grp,setGrp]=useState<number[]>([]);const[tool,setTool]=useState")
rep("const down=(e:React.PointerEvent,o:O)=>{e.stopPropagation();setSel(o.id);","const down=(e:React.PointerEvent,o:O)=>{e.stopPropagation();if(e.shiftKey||e.ctrlKey||e.metaKey){toggleGrp(o.id);return}setGrp([o.id]);setSel(o.id);")
rep("  setSel(null);setSelNode(null)};\n","  setSel(null);setSelNode(null);setGrp([])};\n")
logic="""
 const group=sel!=null&&grp.includes(sel)?grp.filter(id=>objs.some(o=>o.id===id)):sel!=null?[sel]:[];
 const toggleGrp=(id:number)=>{const g=group.includes(id)?group.filter(x=>x!==id):[...group,id];setGrp(g);setSel(g.includes(id)?id:g.length?g[g.length-1]:null);setSelNode(null)};
 const poly=(o:any):[number,number][]=>pts(o as O).split(' ').map(q=>q.split(',').map(Number) as [number,number]);
 const [busy,setBusy]=useState(false);
 const bool=async(op:BOp)=>{const items=objs.filter(o=>group.includes(o.id));
  if(op==='convert'?items.length!==1:items.length<2){setMsg(op==='convert'?'Select one shape to convert.':'Select two or more shapes first (Shift-click them).');return}
  const bad=items.find(o=>!canBool(o));if(bad){setMsg(`${bad.k==='text'?'Text':'Lines'} cannot be combined yet. Use rectangles, ellipses, polygons, stars or paths.`);return}
  setBusy(true);let r;try{r=await boolOp(op,items as any,poly)}catch{setMsg('That operation failed on these shapes.');setBusy(false);return}setBusy(false);
  if(!r){setMsg('Nothing is left: the shapes do not overlap that way.');return}
  const base=items[0];const o=mk('path',{x:0,y:0,w:0,h:0,rot:0,fill:base.fill==='none'?'#191817':base.fill,stroke:base.stroke,sw:base.sw,op:base.op,nodes:r.nodes,closed:true,d:r.d,bb:r.bb});
  if(op==='convert')o.id=base.id;
  const at=objs.slice(0,objs.findIndex(x=>x.id===base.id)).filter(x=>!group.includes(x.id)).length;
  const rest=objs.filter(x=>!group.includes(x.id));rest.splice(at,0,o);commit(rest);setSel(o.id);setGrp([o.id]);setSelNode(null);setTool(op==='convert'?'node':'select');
  setMsg(op==='convert'?'Converted to a path: use Edit points to reshape it.':`${({unite:'Union',subtract:'Subtract',intersect:'Intersect',exclude:'Exclude'} as any)[op]} done. Undo restores the shapes.`);setTimeout(()=>setMsg(''),3500)};
"""
rep("\n const setNodes=",logic+"\n const setNodes=")
# group outlines
rep("     {draft&&<g pointerEvents=\"none\">","     {group.length>1&&objs.filter(o=>group.includes(o.id)).map(o=>{const b=boxOf(o);return <rect key={'g'+o.id} x={b.cx-b.w/2-4} y={b.cy-b.h/2-4} width={b.w+8} height={b.h+8} fill=\"none\" stroke=\"#E45E43\" strokeDasharray=\"3 3\" transform={`rotate(${o.rot} ${b.cx} ${b.cy})`} pointerEvents=\"none\"/>})}\n     {draft&&<g pointerEvents=\"none\">")
# layers click
rep("onClick={()=>setSel(o.id)}>{o.k}{o.k==='text'","onClick={e=>{if(e.shiftKey||e.ctrlKey||e.metaKey)toggleGrp(o.id);else{setGrp([o.id]);setSel(o.id)}}} aria-pressed={group.includes(o.id)}>{o.k}{o.k==='path'&&o.d?' (compound)':''}{o.k==='text'")
# style for grouped layer button
rep("background:o.id===sel?'var(--ink)':undefined,color:o.id===sel?'var(--ivory)':undefined}} onClick={e=>","background:o.id===sel?'var(--ink)':group.includes(o.id)?'var(--sand, #e9e1d2)':undefined,color:o.id===sel?'var(--ivory)':undefined}} onClick={e=>")
card="""    <div className="card" style={{display:'grid',gap:8}}><b>Combine shapes</b>
     <p className="hint" style={{margin:0}}>Shift-click two or more shapes on the canvas or in Layers, then combine them. Subtract cuts every shape above the lowest one out of it. Text and lines are not supported yet.</p>
     <p className="hint" style={{margin:0}}><b>{group.length}</b> selected{busy?' · working…':''}</p>
     <div className="grid g2" style={{gap:8}}>{([['unite','Union','Merge into one shape'],['subtract','Subtract','Cut the upper shapes out of the lowest one'],['intersect','Intersect','Keep only the overlap'],['exclude','Exclude','Keep everything except the overlap']] as const).map(([k,l,t])=><button key={k} className="chip" title={t} disabled={group.length<2||busy} onClick={()=>bool(k)}>{l}</button>)}</div>
     <button className="chip" disabled={group.length!==1||busy||!S||!canBool(S)||(S.k==='path')} title="Turn a rectangle, ellipse, polygon or star into an editable path" onClick={()=>bool('convert')}>Convert shape to path</button></div>
"""
rep("    <div className=\"card\"><b>Layers</b>",card+"    <div className=\"card\"><b>Layers</b>")
rep("Still not here: boolean operations (union, subtract) or any AI generation","Also new: combine shapes with union, subtract, intersect and exclude. Still not here: any AI generation")
open(p,'w',encoding='utf8').write(s)
