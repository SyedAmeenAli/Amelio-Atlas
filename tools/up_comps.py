R='C:/amelio_atlas/'
def rw(p,pairs,allrep=()):
    s=open(R+p,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:80],s.count(a));s=s.replace(a,b)
    for a,b,n in allrep:
        assert s.count(a)==n,(p,a[:60],s.count(a));s=s.replace(a,b)
    open(R+p,'w',encoding='utf8').write(s)
rw('src/lib/uiKit.ts',[("pad:string;bg:string;go?:number};","pad:string;bg:string;go?:number;ci?:number;cv?:string;ov?:Props};")])
EDIT_JSX = r"""    {tab==='comps'&&<div className="card" style={{display:'grid',gap:8}}>
     <div className="note"><b>Component</b>: a reusable design you define once. <b>Instance</b>: a copy placed on a screen that follows the component. <b>Variant</b>: a named version of it (for example Primary or Disabled). <b>Property</b>: a setting such as a label or state. Select a block, then press “Make this a component”.</div>
     {!doc.comps.length&&<div className="note">No components yet.</div>}
     <div className="lst">{doc.comps.map(m=><button key={m.id} aria-pressed={editC===m.id} onClick={()=>{setEditC(m.id);setEdV('base')}}><span>{m.name}</span><span style={{opacity:.7}}>{cnt(m.id)} in project</span></button>)}</div>
     {EC&&<div className="card" style={{display:'grid',gap:8,background:'var(--bone)'}}>
      <label className="f">Component name<input className="in" value={EC.name} onChange={e=>setComps(cs=>cs.map(x=>x.id===EC.id?{...x,name:e.target.value}:x),'cn'+EC.id)}/></label>
      <div className="note">Built from: {comp(EC.c).name}. {cnt(EC.id)} instance{cnt(EC.id)===1?'':'s'}.</div>
      <b>Variants side by side</b>
      <div style={{display:'flex',flexWrap:'wrap',gap:10}}>{[{id:'base',name:'Base',p:{} as Props},...EC.vars].map(v=><div key={v.id}><div className="note">{v.name}</div><div style={{width:180,height:100,overflow:'hidden',background:'#fff',borderRadius:6,border:'1px solid var(--bd)'}}><iframe title={'Variant '+v.name} sandbox="allow-same-origin" srcDoc={pageHtml([{id:1,c:EC.c,p:{...EC.p,...v.p},pad:'md',bg:'none'}],th,empty,fontsPrev)} style={{width:300,height:167,border:0,transform:'scale(.6)',transformOrigin:'0 0',pointerEvents:'none'}}/></div></div>)}</div>
      <div className="lst">{[{id:'base',name:'Base (every instance)'},...EC.vars].map(v=><button key={v.id} aria-pressed={(EV?.id||'base')===v.id} onClick={()=>setEdV(v.id)}><span>Edit: {v.name}</span></button>)}</div>
      {EV&&<div className="row"><input className="in" aria-label="Variant name" value={EV.name} onChange={e=>setComps(cs=>cs.map(x=>x.id!==EC.id?x:{...x,vars:x.vars.map(y=>y.id===EV.id?{...y,name:e.target.value}:y)}),'vn'+EV.id)}/><button className="chip" onClick={()=>setComps(cs=>cs.map(x=>x.id!==EC.id?x:{...x,vars:x.vars.map(y=>y.id===EV.id?{...y,p:{}}:y)}))}>Clear changes</button><button className="chip" onClick={()=>{setComps(cs=>cs.map(x=>x.id!==EC.id?x:{...x,vars:x.vars.filter(y=>y.id!==EV.id)}),undefined,EV.id);setEdV('base')}}>Delete variant</button></div>}
      <div className="note">{EV?'Changes below apply to this variant only, on top of the base.':'Changes below apply to the base and so to every variant and instance.'}</div>
      {comp(EC.c).fields.map(f=>fld({id:-EC.id,c:EC.c,p:EV?{...EC.p,...EV.p}:EC.p,pad:'md',bg:'none'},f,(k,v)=>setComps(cs=>cs.map(x=>x.id!==EC.id?x:EV?{...x,vars:x.vars.map(y=>y.id===EV.id?{...y,p:{...y.p,[k]:v}}:y)}:{...x,p:{...x.p,[k]:v}}),'ce'+EC.id+(EV?.id||'b')+k)))}
      <div className="row" style={{gap:6}}><input className="in" aria-label="New variant name" placeholder="New variant name" value={newV} onChange={e=>setNewV(e.target.value)}/><button className="chip" disabled={!newV.trim()} onClick={()=>{const id='v'+Date.now();setComps(cs=>cs.map(x=>x.id!==EC.id?x:{...x,vars:[...x.vars,{id,name:newV.trim(),p:{}}]}));setEdV(id);setNewV('')}}>+ Add variant</button></div>
      <div className="row" style={{gap:6}}>{comp(EC.c).fields.filter(f=>f.t==='sel'&&f.o&&f.o.length<=8&&!EC.vars.some(v=>f.o!.includes(v.name))).map(f=><button key={f.k} className="chip" onClick={()=>setComps(cs=>cs.map(x=>x.id!==EC.id?x:{...x,vars:[...x.vars,...f.o!.map((o,i)=>({id:'v'+Date.now()+i,name:o,p:{[f.k]:o}}))]}))}>+ One variant per “{f.l}”</button>)}</div>
      <div className="row" style={{gap:6}}><button className="chip" onClick={()=>insertInst(EC.id)}>Insert an instance</button><button className="chip" onClick={()=>delComp(EC.id)}>Delete component</button></div></div>}
    </div>}
"""
rw('src/pages/UIBuilder.tsx',[
("import {COMPS,CATS,VPS,ACCENTS,CSS,Block,Theme,Props,comp,","import {COMPS,CATS,VPS,ACCENTS,CSS,Block,Theme,Props,Pv,comp,"),
("type Doc={vp:string;cw:number;ch:number;theme:Theme;blocks:Block[];tpl:string};","type Cmp={id:number;name:string;c:string;p:Props;vars:{id:string;name:string;p:Props}[]};\ntype Doc={vp:string;cw:number;ch:number;theme:Theme;blocks:Block[];tpl:string;comps:Cmp[]};\nconst res=(b:Block,cs:Cmp[]):Block=>{if(b.ci==null)return b;const m=cs.find(x=>x.id===b.ci);if(!m)return b;const v=m.vars.find(x=>x.id===b.cv);return{...b,c:m.c,p:{...m.p,...(v?.p||{}),...(b.ov||{})}}};"),
("blocks:t.build(),tpl:id}};","blocks:t.build(),tpl:id,comps:[]}};"),
("const api=useRef<any>({});","const api=useRef<any>({});const[editC,setEditC]=useState<number|null>(null);const[edV,setEdV]=useState('base');const[newV,setNewV]=useState('');"),
("useState<'screens'|'add'|'frame'|'theme'|'frames'>('screens')","useState<'screens'|'add'|'frame'|'theme'|'frames'|'comps'>('screens')"),
("setDoc({vp:f.vp,cw:f.cw,ch:f.ch,blocks:f.blocks,tpl:f.tpl,theme:doc.theme});setSel(null)};","setDoc({vp:f.vp,cw:f.cw,ch:f.ch,blocks:f.blocks,tpl:f.tpl,theme:doc.theme,comps:doc.comps});setSel(null)};"),
("setDoc({vp:a.vp,cw:a.cw,ch:a.ch,blocks:a.blocks,tpl:a.tpl,theme:d.theme});","(d.comps||[]).forEach((m:Cmp)=>comp(m.c));setDoc({vp:a.vp,cw:a.cw,ch:a.ch,blocks:a.blocks,tpl:a.tpl,theme:d.theme,comps:d.comps||[]});"),
("setStack([]);commit(d);setSel(null)};","setStack([]);commit({...d,comps:d.comps||[]});setSel(null)};"),
(" const names=useMemo("," const rb=(bs:Block[])=>bs.map(b=>res(b,doc.comps));\n const setComps=(f:(c:Cmp[])=>Cmp[],key?:string,_x?:string)=>commit({...doc,comps:f(doc.comps)},key);\n const setOv=(id:number,k:string,v:Pv)=>setBlocks(bs=>bs.map(b=>b.id===id?{...b,ov:{...(b.ov||{}),[k]:v}}:b),'ov'+id+k);\n const detachB=(b:Block):Block=>({...res(b,doc.comps),ci:undefined,cv:undefined,ov:undefined});\n const cnt=(cid:number)=>snap().reduce((n,f)=>n+f.blocks.filter(b=>b.ci===cid).length,0);\n const makeComp=(b:Block)=>{const cid=Math.max(0,...doc.comps.map(c=>c.id))+1;const m:Cmp={id:cid,name:comp(b.c).name+' '+cid,c:b.c,p:{...b.p},vars:[]};commit({...doc,comps:[...doc.comps,m],blocks:doc.blocks.map(x=>x.id===b.id?{...x,ci:cid,cv:undefined,ov:{}}:x)});setEditC(cid);setEdV('base');setTab('comps');setMsg('Component created. This block is now an instance of it. Add variants below.')};\n const insertInst=(cid:number)=>{const m=doc.comps.find(x=>x.id===cid);if(!m)return;const nb:Block={id:bid(),c:m.c,p:{...m.p},pad:'md',bg:'none',ci:cid,ov:{}};setBlocks(bs=>{const i=bs.findIndex(b=>b.id===sel);if(i<0)return[...bs,nb];const o=[...bs];o.splice(i+1,0,nb);return o});setSel(nb.id)};\n const delComp=(cid:number)=>{const m=doc.comps.find(x=>x.id===cid);if(!m||!confirm('Delete component \"'+m.name+'\"? Its '+cnt(cid)+' instance(s) become ordinary blocks keeping their current look.'))return;setFrames(snap().map(f=>f.id===aid?f:{...f,blocks:f.blocks.map(b=>b.ci===cid?detachB(b):b)}));commit({...doc,comps:doc.comps.filter(x=>x.id!==cid),blocks:doc.blocks.map(b=>b.ci===cid?detachB(b):b)});setEditC(null)};\n const EC=doc.comps.find(x=>x.id===editC);const EV=EC?.vars.find(x=>x.id===edV);const MC=S?.ci!=null?doc.comps.find(x=>x.id===S.ci):undefined;const RS=S?res(S,doc.comps):undefined;\n const names=useMemo("),
("const html=useMemo(()=>pageHtml(doc.blocks,th,empty,fontsPrev),[doc.blocks,th,empty,fontsPrev]);","const html=useMemo(()=>pageHtml(rb(doc.blocks),th,empty,fontsPrev),[doc.blocks,doc.comps,th,empty,fontsPrev]);"),
("download(nm+'.html',pageHtml(doc.blocks,th,","download(nm+'.html',pageHtml(rb(doc.blocks),th,"),
("const body=renderBlocks(doc.blocks,empty)","const body=renderBlocks(rb(doc.blocks),empty)"),
("const h=pageHtml(f.blocks,th,empty,css,","const h=pageHtml(rb(f.blocks),th,empty,css,"),
("const src=pageHtml(f.blocks,th,empty,fontsPrev);","const src=pageHtml(rb(f.blocks),th,empty,fontsPrev);"),
("const fld=(b:Block,f:ReturnType<typeof comp>['fields'][number])=>{","const fld=(b:Block,f:ReturnType<typeof comp>['fields'][number],set:(k:string,v:Pv)=>void=(k,v)=>setP(b.id,k,v))=>{"),
("const d=mk(t.id);bump(Math.max(...d.blocks.map(b=>b.id)));commit(d);setSel(null);setEmpty(false)","const d=mk(t.id);bump(Math.max(...d.blocks.map(b=>b.id)));commit({...d,comps:doc.comps});setSel(null);setEmpty(false)"),
("{(['frames','screens','add','frame','theme'] as const).map(t=>","{(['frames','screens','add','comps','frame','theme'] as const).map(t=>"),
("{{frames:'Frames',screens:'Screens',add:'Add',frame:'Size',theme:'Theme'}[t]}","{{frames:'Frames',screens:'Screens',add:'Add',comps:'Components',frame:'Size',theme:'Theme'}[t]}"),
("    {tab==='frames'&&<div className=\"card\" style={{display:'grid',gap:8}}>",EDIT_JSX+"    {tab==='frames'&&<div className=\"card\" style={{display:'grid',gap:8}}>"),
("     {S&&<>{cur.fields.map(f=>fld(S,f))}","""     {S&&<>{S.ci!=null&&MC&&<div className="card" style={{display:'grid',gap:6,background:'var(--bone)'}}><b>Instance of “{MC.name}”</b>
       <label className="f">Variant<select className="in" value={S.cv||''} onChange={e=>setB(S.id,{cv:e.target.value||undefined})}><option value="">Base</option>{MC.vars.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
       <div className="note">The fields below change only this instance ({Object.keys(S.ov||{}).length} override{Object.keys(S.ov||{}).length===1?'':'s'}). Edit the component itself to change every instance.</div>
       <div className="row" style={{gap:6}}><button className="chip" disabled={!Object.keys(S.ov||{}).length} onClick={()=>setB(S.id,{ov:{}})}>Reset overrides</button><button className="chip" onClick={()=>{setTab('comps');setEditC(MC.id);setEdV(S.cv||'base')}}>Edit component</button><button className="chip" onClick={()=>setB(S.id,detachB(S))}>Detach</button></div></div>}
      {S.ci!=null&&RS?cur.fields.map(f=>fld(RS,f,(k,v)=>setOv(S.id,k,v))):cur.fields.map(f=>fld(S,f))}
      {S.ci==null&&<div className="row"><button className="chip" onClick={()=>makeComp(S)}>Make this a component</button></div>}"""),
("{i+1}. {comp(b.c).name}</button>","{i+1}. {comp(b.c).name}{b.ci!=null?' ◆':''}</button>"),
("idbSet('uikit-project',{v:2,frames:snap(),aid,theme:doc.theme})","idbSet('uikit-project',{v:2,frames:snap(),aid,theme:doc.theme,comps:doc.comps})"),
("JSON.stringify({v:2,frames:snap(),aid,theme:doc.theme})","JSON.stringify({v:2,frames:snap(),aid,theme:doc.theme,comps:doc.comps})"),
],[("setP(b.id,f.k,","set(f.k,",4)])
