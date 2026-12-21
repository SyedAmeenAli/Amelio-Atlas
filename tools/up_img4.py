def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
sub('src/lib/selection.ts',[
("export type SelT='rect'|'ellipse'|'lasso'|'wand';\nexport type Sel={t:SelT;","export type SelT='rect'|'ellipse'|'lasso'|'wand'|'group';\nexport type Op='add'|'sub'|'and';\nexport type Sel={t:SelT;parts?:{op:Op;s:Sel}[];"),
("export function selLabel(s:Sel){return s.t==='rect'","export function selLabel(s:Sel):string{return s.t==='group'?`combined selection (${s.parts?.length||0} parts)`:s.t==='rect'"),
(" let m=mk(W,H);const x=m.getContext('2d')!;\n if(s.t==='wand')"," let m=mk(W,H);const x=m.getContext('2d')!;\n if(s.t==='group'){for(const p of s.parts||[]){const pm=selMask(p.s,W,H,src,ver);x.globalCompositeOperation=p.op==='add'?'source-over':p.op==='sub'?'destination-out':'destination-in';x.drawImage(pm,0,0)}x.globalCompositeOperation='source-over'}\n else if(s.t==='wand')"),
("/** Alpha mask","/** Combine a new selection with the current one. */\nexport function combine(cur:Sel|null,add:Sel,op:Op|'replace'):Sel{if(!cur||op==='replace')return add;const base:Sel=cur.t==='group'?cur:{t:'group',parts:[{op:'add',s:{...cur}}],f:0,inv:false};return{...base,parts:[...(base.parts||[]),{op,s:add}]}}\n/** Alpha mask"),
])
sub('src/pages/ImageStudio.tsx',[
("import {Sel,selMask,shapePath,selLabel} from '../lib/selection';","import {Sel,Op,selMask,shapePath,selLabel,combine} from '../lib/selection';"),
("const[showMask,setShowMask]=useState(true);","const[showMask,setShowMask]=useState(true);const[smode,setSmode]=useState<Op|'replace'>('replace');const[lockB,setLockB]=useState(false);const[cmpOn,setCmpOn]=useState(false);const[cpos,setCpos]=useState(50);const[corient,setCorient]=useState<'lr'|'tb'>('lr');const[czoom,setCzoom]=useState(1);const[cfx,setCfx]=useState(50);const[cfy,setCfy]=useState(50);const cdrag=useRef(false);const cmpC=useRef<HTMLCanvasElement>(null);const cwrap=useRef<HTMLDivElement>(null);"),
("const[before,setBefore]=useState(false);","const[holdB,setBefore]=useState(false);"),
(" const cv=useRef<HTMLCanvasElement>(null);"," const before=holdB||lockB;const cv=useRef<HTMLCanvasElement>(null);"),
("  if(tool==='wand'){setSel({t:'wand',seed:pt(e),tol,contig,f:feather/1000,inv:false});return}\n  if(tool==='rect'||tool==='ellipse'||tool==='lasso'){const p=pt(e);dr.current={t:tool,a:p,b:p,pts:[p]};setDraft(dr.current);return}",
"  const md:Op|'replace'=e.shiftKey?(e.altKey?'and':'add'):e.altKey?'sub':smode;\n  if(tool==='wand'){const n:Sel={t:'wand',seed:pt(e),tol,contig,f:md==='replace'?feather/1000:0,inv:false};setSel(x=>combine(x,n,md));return}\n  if(tool==='rect'||tool==='ellipse'||tool==='lasso'){const p=pt(e);dr.current={t:tool,a:p,b:p,pts:[p],md} as any;setDraft(dr.current);return}"),
("const f=feather/1000;if(d.t==='lasso')setSel(d.pts.length>3?{t:'lasso',pts:d.pts,f,inv:false}:null);else setSel(Math.abs(d.b[0]-d.a[0])<.004||Math.abs(d.b[1]-d.a[1])<.004?null:{t:d.t,a:d.a,b:d.b,f,inv:false});return}",
"const md:Op|'replace'=(d as any).md||'replace';const f=md==='replace'?feather/1000:0;const nw:Sel|null=d.t==='lasso'?(d.pts.length>3?{t:'lasso',pts:d.pts,f,inv:false}:null):(Math.abs(d.b[0]-d.a[0])<.004||Math.abs(d.b[1]-d.a[1])<.004?null:{t:d.t,a:d.a,b:d.b,f,inv:false});if(nw)setSel(x=>combine(x,nw,md));else if(md==='replace')setSel(null);return}"),
("if(sel&&sel.t!=='wand')line(sel);","const outl=(sl:Sel)=>{if(sl.t==='group')sl.parts?.forEach(p=>outl(p.s));else if(sl.t!=='wand')line(sl)};if(sel)outl(sel);"),
("{tool==='wand'&&<><label className=\"f\">Colour tolerance","<div className=\"row\" role=\"group\" aria-label=\"Selection mode\"><span className=\"hint\">New selection:</span>{([['replace','Replace'],['add','Add'],['sub','Subtract'],['and','Intersect']] as const).map(([k,l])=><button key={k} className={'chip'+(smode===k?' on':'')} aria-pressed={smode===k} onClick={()=>setSmode(k)}>{l}</button>)}</div><p className=\"hint\" style={{margin:0}}>Shortcut while dragging: hold Shift to add, Alt to subtract, Shift+Alt to intersect.</p>\n     {tool==='wand'&&<><label className=\"f\">Colour tolerance"),
("<div className=\"row\"><button className=\"chip\" disabled={!sel} onClick={()=>setSel(x=>x&&{...x,inv:!x.inv})}>Invert</button>","<div className=\"row\"><button className=\"chip\" disabled={!sel||sel.t!=='group'||(sel.parts?.length||0)<2} onClick={()=>setSel(x=>{if(!x||x.t!=='group'||!x.parts)return x;const p=x.parts.slice(0,-1);return p.length===1&&x.f===0&&!x.inv?p[0].s:{...x,parts:p}})}>Undo last part</button><button className=\"chip\" disabled={!sel} onClick={()=>setSel(x=>x&&{...x,inv:!x.inv})}>Invert</button>"),
("One selection at a time; a new one replaces the old.","Use New selection (Add, Subtract, Intersect) to combine shapes."),
("Selections follow the current crop, rotation and flip.","Combined selections follow the current crop, rotation and flip too."),
# compare
("<button className=\"chip\" onMouseDown={()=>setBefore(true)}","<button className=\"chip\" aria-pressed={lockB} onClick={()=>setLockB(!lockB)} title=\"Show the original photo until you click again\">Before (toggle)</button><button className=\"chip\" aria-pressed={cmpOn} onClick={()=>{setCmpOn(!cmpOn);setTool('none')}}>Compare slider</button>\n     <button className=\"chip\" onMouseDown={()=>setBefore(true)}"),
])
