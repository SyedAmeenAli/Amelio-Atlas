p='C:/amelio_atlas/src/pages/LogoLab.tsx';s=open(p,encoding='utf8').read()
def rep(a,b):
    global s;assert s.count(a)==1,(a[:70],s.count(a));s=s.replace(a,b)
rep("d?:string;bb?:","gid?:number;d?:string;bb?:")
rep("drag=useRef<{id:number;","drag=useRef<{st?:{id:number;x:number;y:number}[];id:number;")
rep("setGrp([o.id]);setSel(o.id);const p=pt(e);drag.current={id:o.id,dx:p.x-o.x,dy:p.y-o.y,saved:false};",
"const ids=o.gid?objs.filter(x=>x.gid===o.gid).map(x=>x.id):group.length>1&&group.includes(o.id)?group:[o.id];setGrp(ids);setSel(o.id);const p=pt(e);drag.current={id:o.id,dx:p.x-o.x,dy:p.y-o.y,saved:false,st:objs.filter(x=>ids.includes(x.id)).map(x=>({id:x.id,x:x.x,y:x.y}))};")
rep("setObjs(os=>os.map(o=>o.id===d.id?{...o,x:sn(p.x-d.dx),y:sn(p.y-d.dy)}:o))};",
"const me=d.st?.find(q=>q.id===d.id);const nx=sn(p.x-d.dx),ny=sn(p.y-d.dy);setObjs(os=>os.map(o=>{const q=d.st?.find(z=>z.id===o.id);return q&&me?{...o,x:q.x+nx-me.x,y:q.y+ny-me.y}:o}))};")
# layers click select whole group
rep("else{setGrp([o.id]);setSel(o.id)}}}","else{setGrp(o.gid?objs.filter(x=>x.gid===o.gid).map(x=>x.id):[o.id]);setSel(o.id)}}}")
rep("{o.k==='path'&&o.d?' (compound)':''}","{o.k==='path'&&o.d?' (compound)':''}{o.gid?' ▸ grouped':''}")
# delete group
rep("if(!delNode()){commit(objs.filter(o=>o.id!==sel));setSel(null)}","if(!delNode()){const g=group.length>1?group:[sel];commit(objs.filter(o=>!g.includes(o.id)));setSel(null);setGrp([])}")
logic="""
 const[toCanvas,setToCanvas]=useState(false);
 const align=(how:'l'|'c'|'r'|'t'|'m'|'b'|'dh'|'dv')=>{
  const items=objs.filter(o=>group.includes(o.id));if(!items.length){setMsg('Select a shape first.');return}
  if((how==='dh'||how==='dv')&&items.length<3){setMsg('Distribute needs three or more shapes.');return}
  const bs=items.map(o=>({o,b:boxOf(o)}));const L=(q:typeof bs[0])=>q.b.cx-q.b.w/2,Rt=(q:typeof bs[0])=>q.b.cx+q.b.w/2,T=(q:typeof bs[0])=>q.b.cy-q.b.h/2,Bm=(q:typeof bs[0])=>q.b.cy+q.b.h/2;
  const ref=(items.length===1||toCanvas)?{l:0,r:W,t:0,b:W}:{l:Math.min(...bs.map(L)),r:Math.max(...bs.map(Rt)),t:Math.min(...bs.map(T)),b:Math.max(...bs.map(Bm))};
  const dx=new Map<number,number>(),dy=new Map<number,number>();
  for(const q of bs){if(how==='l')dx.set(q.o.id,ref.l-L(q));if(how==='r')dx.set(q.o.id,ref.r-Rt(q));if(how==='c')dx.set(q.o.id,(ref.l+ref.r)/2-q.b.cx);if(how==='t')dy.set(q.o.id,ref.t-T(q));if(how==='b')dy.set(q.o.id,ref.b-Bm(q));if(how==='m')dy.set(q.o.id,(ref.t+ref.b)/2-q.b.cy)}
  if(how==='dh'||how==='dv'){const h=how==='dh';const srt=[...bs].sort((a,b)=>h?a.b.cx-b.b.cx:a.b.cy-b.b.cy);const size=(q:typeof bs[0])=>h?q.b.w:q.b.h;const start=h?L(srt[0]):T(srt[0]);const end=h?Rt(srt[srt.length-1]):Bm(srt[srt.length-1]);const gap=(end-start-srt.reduce((a,q)=>a+size(q),0))/(srt.length-1);let pos=start;for(const q of srt){(h?dx:dy).set(q.o.id,pos-(h?L(q):T(q)));pos+=size(q)+gap}}
  commit(objs.map(o=>({...o,x:o.x+(dx.get(o.id)||0),y:o.y+(dy.get(o.id)||0)})));setMsg('Aligned. Undo restores positions.');setTimeout(()=>setMsg(''),2500)};
 const makeGroup=()=>{if(group.length<2){setMsg('Select two or more shapes first (Shift-click).');return}const g=uid++;commit(objs.map(o=>group.includes(o.id)?{...o,gid:g}:o));setMsg('Grouped. Click any member to select the whole group; drag moves them together.');setTimeout(()=>setMsg(''),3000)};
 const ungroup=()=>{const gs=new Set(objs.filter(o=>group.includes(o.id)&&o.gid).map(o=>o.gid));if(!gs.size){setMsg('Nothing grouped in the selection.');return}commit(objs.map(o=>o.gid&&gs.has(o.gid)?{...o,gid:undefined}:o));setMsg('Ungrouped.');setTimeout(()=>setMsg(''),2000)};
"""
rep("\n const setNodes=",logic+"\n const setNodes=")
card="""    <div className="card" style={{display:'grid',gap:8}}><b>Align and group</b>
     <p className="hint" style={{margin:0}}>{group.length>1?`Aligns ${group.length} selected shapes to each other.`:group.length===1?'One shape selected: it aligns to the canvas.':'Select shapes first (Shift-click for several).'} Rotation is ignored; shapes are measured by their unrotated frame.</p>
     <div className="grid g3" style={{gap:6}}>{([['l','Left'],['c','Centre'],['r','Right'],['t','Top'],['m','Middle'],['b','Bottom']] as const).map(([k,l])=><button key={k} className="chip" disabled={!group.length} onClick={()=>align(k)}>{l}</button>)}</div>
     <div className="row"><button className="chip" disabled={group.length<3} onClick={()=>align('dh')} title="Equal gaps left to right">Spread across</button><button className="chip" disabled={group.length<3} onClick={()=>align('dv')} title="Equal gaps top to bottom">Spread down</button><button className="chip" aria-pressed={toCanvas} onClick={()=>setToCanvas(!toCanvas)}>To canvas</button></div>
     <div className="row"><button className="chip" disabled={group.length<2} onClick={makeGroup}>Group</button><button className="chip" disabled={!group.some(id=>objs.find(o=>o.id===id)?.gid)} onClick={ungroup}>Ungroup</button></div></div>
"""
rep("    <div className=\"card\" style={{display:'grid',gap:8}}><b>Combine shapes</b>",card+"    <div className=\"card\" style={{display:'grid',gap:8}}><b>Combine shapes</b>")
open(p,'w',encoding='utf8').write(s)
