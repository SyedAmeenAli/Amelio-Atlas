def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(a[:80],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
CARD=r"""    <div className="card" style={{display:'grid',gap:8}}><b>Pictures & backgrounds</b><p className="hint" style={{margin:0}}>Add another picture on top of the photo (a logo, a sticker, a second photo) or behind it, where you have cut the photo out. Each one keeps its own size, angle, opacity, blend mode and mask.</p>
     <div className="row"><label className="chip" style={{cursor:'pointer'}}>Add picture<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" hidden data-layer-input aria-label="Add picture layer" onChange={e=>{addImgLayer(e.target.files?.[0]);e.target.value=''}}/></label><button className="chip" onClick={addColor}>Add colour background</button><button className="chip" aria-pressed={tool==='layer'} onClick={()=>setTool(tool==='layer'?'none':'layer')} title="Drag a picture on the canvas to move it">Move on canvas</button></div>
     <ul style={{listStyle:'none',padding:0,margin:0,display:'grid',gap:4}} aria-label="Picture layers, top first">
      {[...layers.filter(l=>l.pos==='above')].reverse().map(row)}
      <li className="hint" style={{padding:'2px 6px',borderTop:'1px dashed var(--bd)',borderBottom:'1px dashed var(--bd)'}}>Photo + adjustments + painting</li>
      {[...layers.filter(l=>l.pos==='below')].reverse().map(row)}
     </ul>
     {!layers.length&&<p className="hint" style={{margin:0}}>No extra layers yet.</p>}
     {ls&&<div style={{display:'grid',gap:6,borderTop:'1px solid var(--bd)',paddingTop:8}}><b style={{fontSize:13}}>{ls.name}</b>
      {ls.kind==='img'?<>
       <label className="f">Size {Math.round(ls.w*100)}% of width<input type="range" min={3} max={300} value={Math.round(ls.w*100)} onChange={e=>upL({w:+e.target.value/100})}/></label>
       <label className="f">Rotate {ls.rot}°<input type="range" min={-180} max={180} value={ls.rot} onChange={e=>upL({rot:+e.target.value})}/></label>
       <div className="row"><button className="chip" onClick={()=>fitL('fit')}>Fit frame</button><button className="chip" onClick={()=>fitL('fill')}>Fill frame</button><button className="chip" onClick={()=>upL({x:.5,y:.5})}>Centre</button><label className="chip"><input type="checkbox" checked={ls.flip} onChange={e=>upL({flip:e.target.checked})}/> Flip</label></div></>
      :<><div className="row"><label className="f" style={{display:'inline-flex',gap:6}}>Colour <input type="color" value={ls.col} onChange={e=>upL({col:e.target.value})}/></label><label className="chip"><input type="checkbox" checked={ls.grad} onChange={e=>upL({grad:e.target.checked})}/> Gradient</label>{ls.grad&&<input type="color" aria-label="Second colour" value={ls.col2} onChange={e=>upL({col2:e.target.value})}/>}</div></>}
      <label className="f">Opacity {ls.op}%<input type="range" min={0} max={100} value={ls.op} onChange={e=>upL({op:+e.target.value})}/></label>
      <label className="f">Blend<select value={ls.bl} onChange={e=>upL({bl:e.target.value})}>{BL.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
      <label className="f">Place<select value={ls.pos} onChange={e=>upL({pos:e.target.value as 'above'|'below'})}><option value="above">Above the photo</option><option value="below">Behind the photo (shows where it is cut out)</option></select></label>
      <div className="row"><label className="chip"><input type="checkbox" checked={ls.lock} onChange={e=>upL({lock:e.target.checked})}/> Lock position</label><button className="chip" onClick={()=>mvL(1)}>Up</button><button className="chip" onClick={()=>mvL(-1)}>Down</button><button className="chip" onClick={dupL}>Duplicate</button><button className="chip" onClick={delL}>Delete</button></div>
      <div className="row"><span className="hint">{ls.mask?`Masked by a ${selLabel(ls.mask)}${ls.mask.inv?' (inverted)':''}`:'No mask'}</span><button className="chip" disabled={!sel} onClick={()=>sel&&upL({mask:{...sel}})}>Mask from selection</button><button className="chip" disabled={!ls.mask} onClick={()=>ls.mask&&upL({mask:{...ls.mask,inv:!ls.mask.inv}})}>Invert</button><button className="chip" disabled={!ls.mask} onClick={()=>upL({mask:null})}>Remove</button></div></div>}
    </div>
"""
FN=r""" const lid=()=>'L'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 const ls=layers.find(l=>l.id===lsel)||null;
 const upL=(p:Partial<IL>)=>setLayers(a=>a.map(l=>l.id===lsel?{...l,...p}:l));
 const base0=(o:Partial<IL>):IL=>({id:lid(),name:'Layer',kind:'img',src:'',asp:1,x:.5,y:.5,w:.5,rot:0,flip:false,op:100,bl:'source-over',vis:true,lock:false,pos:'above',mask:null,col:'#C8321E',col2:'#191817',grad:false,...o});
 const addImgLayer=(f?:File|null)=>{if(!f)return;if(!/^image\/(png|jpe?g|webp|gif|svg)/.test(f.type)){setMsg('Unsupported file type');return}const id=lid();lblobs.current.set(id,f);const u=URL.createObjectURL(f);const im=new Image();im.onload=()=>{limgs.current.set(id,im);const asp=im.height/Math.max(1,im.width);const cw=cv.current?.width||1000,ch=cv.current?.height||1000;const w=Math.min(.6,.6*ch/(cw*Math.max(asp,.0001)));setLayers(a=>[...a,base0({id,name:f.name.replace(/\.[^.]+$/,'').slice(0,28)||'Picture',src:u,asp,w})]);setLsel(id);setLv(v=>v+1);setMsg('Picture added above the photo. Drag it with Move on canvas.')};im.onerror=()=>setMsg('That picture could not be read');im.src=u};
 const addColor=()=>{const id=lid();setLayers(a=>[...a,base0({id,name:'Colour background',kind:'color',pos:'below',col:'#F3EEE5'})]);setLsel(id);setMsg('Colour added behind the photo. It shows where the photo is cut out.')};
 const fitL=(m:'fit'|'fill')=>{if(!ls||!cv.current)return;const cw=cv.current.width,ch=cv.current.height;const wf=ch/(cw*ls.asp);upL({x:.5,y:.5,rot:0,w:m==='fit'?Math.min(1,wf):Math.max(1,wf)})};
 const mvL=(d:number)=>setLayers(a=>{const i=a.findIndex(l=>l.id===lsel);if(i<0)return a;const pos=a[i].pos;let j=i+d;while(j>=0&&j<a.length&&a[j].pos!==pos)j+=d;if(j<0||j>=a.length)return a;const n=[...a];[n[i],n[j]]=[n[j],n[i]];return n});
 const dupL=()=>{if(!ls)return;const id=lid();const b=lblobs.current.get(ls.id);if(b)lblobs.current.set(id,b);const im=limgs.current.get(ls.id);if(im)limgs.current.set(id,im);setLayers(a=>[...a,{...ls,id,name:ls.name+' copy',x:Math.min(.95,ls.x+.04),y:Math.min(.95,ls.y+.04)}]);setLsel(id)};
 const delL=()=>{if(!ls)return;lblobs.current.delete(ls.id);limgs.current.delete(ls.id);setLayers(a=>a.filter(l=>l.id!==ls.id));setLsel(null)};
 const row=(l:IL)=><li key={l.id} className="row" style={{justifyContent:'space-between',gap:6,padding:'2px 6px',borderRadius:6,background:l.id===lsel?'var(--ink-soft,#0001)':'transparent'}}><button className="chip" aria-pressed={l.id===lsel} onClick={()=>setLsel(l.id)} style={{flex:1,textAlign:'left'}}>{l.kind==='color'?'■ ':'▣ '}{l.name} <span className="hint">{l.pos==='below'?'behind':'above'}{l.mask?' · masked':''}{l.lock?' · locked':''}</span></button><button className="chip" aria-pressed={l.vis} aria-label={(l.vis?'Hide ':'Show ')+l.name} onClick={()=>setLayers(a=>a.map(q=>q.id===l.id?{...q,vis:!q.vis}:q))}>{l.vis?'Hide':'Show'}</button></li>;
 const compose=(c:HTMLCanvasElement)=>{const vl=layers.filter(l=>l.vis&&(l.kind==='color'||limgs.current.get(l.id)));if(!vl.length)return;const W=c.width,H=c.height;const t=document.createElement('canvas');t.width=W;t.height=H;const g=t.getContext('2d')!;const dl=(l:IL)=>drawLayer(g,l,limgs.current.get(l.id)||null,W,H,selFn);vl.filter(l=>l.pos==='below').forEach(dl);g.drawImage(c,0,0);vl.filter(l=>l.pos==='above').forEach(dl);const x=c.getContext('2d')!;x.clearRect(0,0,W,H);x.drawImage(t,0,0)};
 const hitL=(p:[number,number]):IL|null=>{const c=cv.current;if(!c)return null;const W=c.width,H=c.height;const inside=(l:IL)=>{if(l.kind!=='img'||!l.vis)return false;const a=-l.rot*Math.PI/180,dx=p[0]*W-l.x*W,dy=p[1]*H-l.y*H;let u=dx*Math.cos(a)-dy*Math.sin(a);const v=dx*Math.sin(a)+dy*Math.cos(a);if(l.flip)u=-u;const w=l.w*W;return Math.abs(u)<=w/2&&Math.abs(v)<=w*l.asp/2};const cur=layers.find(l=>l.id===lsel);if(cur&&inside(cur))return cur;for(let i=layers.length-1;i>=0;i--)if(inside(layers[i]))return layers[i];return null};
"""
sub('src/pages/ImageStudio.tsx',[
("import {applyTone,toneOn,unsharp} from '../lib/tone';","import {applyTone,toneOn,unsharp} from '../lib/tone';import {IL,drawLayer,corners} from '../lib/imageLayers';"),
("type Tool='none'|'brush'|'eraser'|'restore'|'rect'|'ellipse'|'lasso'|'wand';","type Tool='none'|'brush'|'eraser'|'restore'|'rect'|'ellipse'|'lasso'|'wand'|'layer';"),
("const before=holdB||lockB;","const before=holdB||lockB;const[layers,setLayers]=useState<IL[]>([]);const[lsel,setLsel]=useState<string|null>(null);const[lv,setLv]=useState(0);const limgs=useRef(new Map<string,HTMLImageElement>());const lblobs=useRef(new Map<string,Blob>());const ldr=useRef<{id:string;x:number;y:number;sx:number;sy:number}|null>(null);"),
("if(!before)applyLayers(c,live?","if(!before){applyLayers(c,live?"),
("pmask:lmask.paint},selFn)},[baseV,strokes,live,visCut,visPaint,before,lmask.paint]);","pmask:lmask.paint},selFn);compose(c)}},[baseV,strokes,live,visCut,visPaint,before,lmask.paint,layers,lv]);"),
("  if(showMask&&adjMask)tint(adjMask,","  const lsx=layers.find(l=>l.id===lsel);if(tool==='layer'&&lsx&&lsx.kind==='img'&&lsx.vis){const cs=corners(lsx,W,H);x.save();x.lineWidth=Math.max(2,W/300);x.strokeStyle='#fff';x.setLineDash([8,6]);x.beginPath();cs.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.stroke();x.strokeStyle='#C8321E';x.lineDashOffset=7;x.stroke();x.restore()}\n  if(showMask&&adjMask)tint(adjMask,"),
("[baseV,sel,adjMask,showMask,draft,before,lmask,showL]);","[baseV,sel,adjMask,showMask,draft,before,lmask,showL,layers,lsel,tool]);"),
("  const md:Op|'replace'=e.shiftKey?(e.altKey?'and':'add'):e.altKey?'sub':smode;\n  if(tool==='wand')","  if(tool==='layer'){const p=pt(e);const h=hitL(p);if(h){setLsel(h.id);if(!h.lock)ldr.current={id:h.id,x:h.x,y:h.y,sx:p[0],sy:p[1]}}return}\n  const md:Op|'replace'=e.shiftKey?(e.altKey?'and':'add'):e.altKey?'sub':smode;\n  if(tool==='wand')"),
(" const pmove=(e:React.PointerEvent)=>{"," const pmove=(e:React.PointerEvent)=>{if(ldr.current){const p=pt(e);const d=ldr.current;setLayers(a=>a.map(l=>l.id===d.id?{...l,x:d.x+p[0]-d.sx,y:d.y+p[1]-d.sy}:l));return}"),
(" const pup=()=>{if(dr.current){"," const pup=()=>{if(ldr.current){ldr.current=null;return}if(dr.current){"),
("cursor:tool==='none'?'default':isSel?'crosshair':'none'","cursor:tool==='none'?'default':tool==='layer'?'move':isSel?'crosshair':'none'"),
("pmask:lmask.paint},selFn);const b:Blob","pmask:lmask.paint},selFn);compose(c);const b:Blob"),
("await idbSet('image-project',{s,src:b?b:src,credit,strokes,adjMask,lmask});","await idbSet('image-project',{s,src:b?b:src,credit,strokes,adjMask,lmask,layers:layers.map(l=>({...l,src:'',blob:lblobs.current.get(l.id)||null}))});"),
("setLmask(p.lmask||{});setSel(null);setStrokes(p.strokes||[]);","setLmask(p.lmask||{});setSel(null);lblobs.current.clear();limgs.current.clear();setLayers((p.layers||[]).map((q:any)=>{const {blob,...l}=q;if(blob){lblobs.current.set(l.id,blob);const u=URL.createObjectURL(blob);l.src=u;const im=new Image();im.onload=()=>{limgs.current.set(l.id,im);setLv(v=>v+1)};im.src=u}return l as IL}));setLsel(null);setStrokes(p.strokes||[]);"),
("setS(D);setSel(null);setAdjMask(null);setLmask({})};","setS(D);setSel(null);setAdjMask(null);setLmask({});setLayers([]);setLsel(null);lblobs.current.clear();limgs.current.clear()};"),
(" const set=(p:Partial<S>)=>setS(x=>({...x,...p}));"," const set=(p:Partial<S>)=>setS(x=>({...x,...p}));\n"+FN),
("    <div data-adv className=\"card\" style={{display:'grid',gap:8}}><b>Layer masks</b>",CARD+"    <div data-adv className=\"card\" style={{display:'grid',gap:8}}><b>Layer masks</b>"),
("...(adjMask?['Adjustments limited by a mask']:[]),","...(adjMask?['Adjustments limited by a mask']:[]),...(layers.length?[`${layers.length} extra layer${layers.length===1?'':'s'} (${layers.filter(l=>l.kind==='img').length} picture, ${layers.filter(l=>l.kind==='color').length} colour)`]:[]),"),
("New: exposure,","New: extra picture and colour layers (move, size, rotate, opacity, blend, mask), exposure,"),
])
