R='C:/amelio_atlas/'
def rw(p,pairs):
    s=open(R+p,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:70],s.count(a));s=s.replace(a,b)
    open(R+p,'w',encoding='utf8').write(s)
rw('src/components/StartGate.tsx',[
 ("import {setIntent} from '../lib/startIntent';","import {setIntent,peekIntent,getOrigin,setOrigin} from '../lib/startIntent';"),
 ("const[go,setGo]=useState(false);","const[go,setGo]=useState(()=>!!peekIntent());const[org]=useState(()=>peekIntent()?getOrigin():null);"),
 ("<ModeBar cfg={cfg} mode={mode} setMode={setMode}/><span className={'savebar'","{org&&<button className=\"chip\" onClick={()=>{if(!dirty||confirm('Go back to '+org.label+'? Changes here that are not saved or exported will be lost.')){setIntent({kind:'recent'});setOrigin(null);location.hash=org.to}}}>← Back to {org.label}</button>}<ModeBar cfg={cfg} mode={mode} setMode={setMode}/><span className={'savebar'")])
rw('src/pages/Whiteboard.tsx',[
 ("import {takeIntent} from '../lib/startIntent';","import {takeIntent,setIntent,setOrigin} from '../lib/startIntent';import {TPLS} from '../lib/uiTemplates';"),
 ("t:string;c:string;pts?:[number,number][]};","t:string;c:string;pts?:[number,number][];scr?:string};"),
 (" journey:()=>{"," appflow:()=>{const S:[string,string][]=[['onboard','Onboarding'],['login','Login'],['dash','Dashboard'],['settings','Settings']];return{objs:S.map(([id,n],i)=>({...mk(i+1,'rect',i*220,0,n,'#a5d8ff',150,70),scr:id})),conns:[cn(20,1,2),cn(21,2,3),cn(22,3,4)]}},\n journey:()=>{"),
 ("const exp=async(","""const openScreen=async(o:O)=>{if(!o.scr)return;await idbSet('board-project',docR.current);setIntent({kind:'sample',id:o.scr});setOrigin({to:'/board',label:'whiteboard'});location.hash='/uibuilder'};
 const tname=(id?:string)=>TPLS.find(t=>t.id===id)?.name||id||'';
 const[addId,setAddId]=useState('login');
 const addScreen=()=>{const d=docR.current;const t=TPLS.find(q=>q.id===addId);if(!t)return;const src=sel.length===1?find(sel[0]):undefined;const r=box.current!.getBoundingClientRect();const v=viewR.current;const o:O={...mk(nid(),'rect',0,0,t.name,'#a5d8ff',150,70),scr:t.id};
  if(src&&src.k!=='pen'&&src.k!=='frame'){o.x=src.x+src.w+80;o.y=src.y}else{o.x=(r.width/2-v.x)/v.z-75+Math.random()*40;o.y=(r.height/2-v.y)/v.z-35+Math.random()*40}
  push({objs:[...d.objs,o],conns:src&&src.k!=='pen'&&src.k!=='frame'?[...d.conns,cn(nid(),src.id,o.id)]:d.conns});setSel([o.id])};
 const order=useMemo(()=>{const L=doc.objs.filter(o=>o.scr);const seen:O[]=[];const inn=(id:number)=>doc.conns.some(c=>c.b===id);const q=L.filter(o=>!inn(o.id)).sort((a,b)=>a.x-b.x||a.y-b.y);const visit=(o:O)=>{if(seen.includes(o))return;seen.push(o);doc.conns.filter(c=>c.a===o.id).forEach(c=>{const n=doc.objs.find(x=>x.id===c.b);if(n?.scr)visit(n)})};q.forEach(visit);L.forEach(visit);return seen},[doc]);
 const exp=async("""),
 ("  const starts=shapes.filter(","""  const lk=shapes.filter(o=>o.scr).length;if(lk&&lk<shapes.length)msgs.push(`${lk} of ${shapes.length} shapes link to a screen; the others are plain steps.`);
  const starts=shapes.filter("""),
 ("   {isS&&<rect x={o.x-4}","""   {o.scr&&<g onPointerDown={e=>{e.stopPropagation();openScreen(o)}} style={{cursor:'pointer'}}><rect x={o.x} y={o.y+o.h+6} width={Math.max(60,tname(o.scr).length*6.4+34)} height={20} rx={10} fill="#e7f0ff" stroke="#1d4ed8"/><text x={o.x+10} y={o.y+o.h+20} fontSize={11} fill="#1d4ed8">▯ {tname(o.scr)} ↗</text></g>}
   {isS&&<rect x={o.x-4}"""),
 ("      {S&&S.k!=='pen'&&<button className=\"chip\" onClick={()=>setEdit({c:false,id:S.id})}>Edit text</button>}","""      {S&&S.k!=='pen'&&<button className="chip" onClick={()=>setEdit({c:false,id:S.id})}>Edit text</button>}
      {S&&['rect','ellipse','diamond','sticky'].includes(S.k)&&<label className="f">Linked screen<select className="in" value={S.scr||''} onChange={e=>upd(o=>({...o,scr:e.target.value||undefined}))}><option value="">None</option>{TPLS.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>}
      {S?.scr&&<button className="chip" onClick={()=>openScreen(S)}>Open this screen in the UI builder</button>}"""),
 ("    <div data-adv className=\"card\" style={{display:'grid',gap:8}}><b>Check my flow</b>","""    <div className="card" style={{display:'grid',gap:8}}><b>Screens</b><p className="note" style={{margin:0}}>Add a screen step. If one shape is selected, the new step is placed after it and connected.</p>
     <div className="row" style={{gap:6}}><select className="in" aria-label="Screen to add" value={addId} onChange={e=>setAddId(e.target.value)} style={{flex:1}}>{TPLS.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select><button className="chip" onClick={addScreen}>Add</button></div>
     {order.length>0&&<><b style={{fontSize:13}}>Screens in this flow</b><ol style={{margin:0,paddingLeft:18,fontSize:13,display:'grid',gap:4}}>{order.map(o=><li key={o.id}>{o.t||'Step'} → {tname(o.scr)} <button className="chip" style={{padding:'2px 8px'}} onClick={()=>openScreen(o)}>Open</button></li>)}</ol></>}</div>
    <div data-adv className="card" style={{display:'grid',gap:8}}><b>Check my flow</b>""")])
rw('src/lib/startConfigs.ts',[("['brainstorm','Brainstorm','A topic with six idea notes','5 notes'],","['appflow','App flow with screens','Onboarding, login, dashboard, settings, each linked to a screen','4 linked'],['brainstorm','Brainstorm','A topic with six idea notes','5 notes'],")])
