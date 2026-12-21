def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
def sub(s,a,b,n=1):
    assert s.count(a)==n,(a[:60],s.count(a));return s.replace(a,b)
p='src/components/GalleryCanvas.tsx';s=rd(p)
s=sub(s,"const CW=240,G=26,COLS=4,CGAP=170,CAP=50,HEAD=54","const CW=240,G=30,COLS=4,CGAP=190,CAP=0,HEAD=54")
s=sub(s,"export default function GalleryCanvas({items,onOpen,onSave,onMore,busy,done,note}:{items:CItem[];onOpen:(c:CItem)=>void;onSave:(c:CItem)=>void;onMore:()=>void;busy:boolean;done:boolean;note?:string}){",
"export type CanvasApi={zoomIn:()=>void;zoomOut:()=>void;fit:()=>void;reset:()=>void};\nexport default function GalleryCanvas({items,onOpen,onSave,onMore,busy,done,note,arrange,apiRef,onZoom,savedIds}:{items:CItem[];onOpen:(c:CItem)=>void;onSave:(c:CItem)=>void;onMore:()=>void;busy:boolean;done:boolean;note?:string;arrange:boolean;apiRef:{current:CanvasApi|null};onZoom:(pct:number)=>void;savedIds:Set<string>}){")
s=sub(s," const[arrange,setArrange]=useState(false);const[pos,setPos]=useState(rd);const fitted=useRef(false);const[msg,setMsg]=useState('');"," const[pos,setPos]=useState(rd);const fitted=useRef(false);const[mm,setMm]=useState(true);const[mmBig,setMmBig]=useState(false);")
# api + zoom report, placed after zoomC definition
s=sub(s," const zoomC=(f:number)=>zoomAt(size.w/2,size.h/2,vr.current.k*f);"," const zoomC=(f:number)=>zoomAt(size.w/2,size.h/2,vr.current.k*f);\n apiRef.current={zoomIn:()=>zoomC(1.25),zoomOut:()=>zoomC(1/1.25),fit:()=>fit(),reset:()=>setV({x:40,y:24,k:1})};\n useEffect(()=>{onZoom(Math.round(v.k*100))},[v.k]);")
# remove bar
i=s.index('  <div className="gcv-bar"');j=s.index('  <div ref={box} className={\'gcv-v\'')
s=s[:i]+s[j:]
s=sub(s,"const lod=v.k<.4;","const lod=v.k<.4;const MW=mmBig?260:180,MH=mmBig?170:118;")
# card markup
i=s.index('    {vis.map(it=>');j=s.index('   </div>\n   <canvas ref={mini}')
card='''    {vis.map(it=>{const p=pl.get(it.id)!;const hi=v.k>1.3&&it.src==='book'?it.thumb.replace('./thumbs/','./pages/'):it.thumb;const sv=savedIds.has(it.id);return <figure key={it.id} data-card={it.id} className={'gcv-c'+(sv?' saved':'')} style={{left:p.x,top:p.y,width:p.w}}>
     <button className="gcv-i" style={{aspectRatio:String(clamp(it.ratio,.45,2.4))}} onClick={()=>{if(!moved.current)onOpen(it)}} aria-label={'Open '+it.title}><img src={hi} alt="" loading="lazy" draggable={false}/></button>
     <figcaption><b title={it.title}>{it.title}</b><span>{it.creator} · {it.license}</span></figcaption>
     <button className="gcv-bm" onClick={e=>{e.stopPropagation();onSave(it)}} onPointerDown={e=>e.stopPropagation()} aria-pressed={sv} aria-label={(sv?'Saved: ':'Save ')+it.title} title={sv?'Saved to Moodboard':'Save to Moodboard'}><svg viewBox="0 0 14 18" aria-hidden="true"><path d="M2 1.5h10v15l-5-3.8-5 3.8z" fill={sv?'#F04E18':'none'} stroke={sv?'#F04E18':'currentColor'} strokeWidth="1.6" strokeLinejoin="round"/></svg></button></figure>})}
'''
s=s[:i]+card+s[j:]
# minimap markup
i=s.index('   <canvas ref={mini}');j=s.index('   {!items.length')
mm='''   <div className={'gcv-mm'+(mm?'':' shut')}>{mm&&<canvas ref={mini} className="gcv-m" width={MW} height={MH} style={{width:MW,height:MH}} onClick={jump} aria-label="Minimap: click to move the view"/>}
    <div className="gcv-mb"><button className="gcv-mt" onClick={()=>setMm(m=>!m)} aria-expanded={mm} aria-label={mm?'Hide minimap':'Show minimap'} title={mm?'Hide minimap':'Show minimap'}>{mm?'Map −':'Map +'}</button>{mm&&<button className="gcv-mt" onClick={()=>setMmBig(b=>!b)} aria-label={mmBig?'Smaller minimap':'Larger minimap'} title={mmBig?'Smaller minimap':'Larger minimap'}>{mmBig?'↙':'↗'}</button>}</div></div>
   <p className="gcv-hint" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 11V5a1.5 1.5 0 013 0v5m0 0V4a1.5 1.5 0 013 0v7m0-3a1.5 1.5 0 013 0v6c0 4-2.5 6-6 6s-5-1.5-7-5l-1.5-3a1.5 1.5 0 012.4-1.6L9 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg><i>Drag to explore<br/>(∞ infinite canvas)</i></p>
'''
s=s[:i]+mm+s[j:]
s=sub(s,"const mini=useRef<HTMLCanvasElement>(null);","const mini=useRef<HTMLCanvasElement>(null);")
s=sub(s,"ctx.fillStyle=css.getPropertyValue('--mut').trim()||'#888';ctx.globalAlpha=.55;","ctx.fillStyle='#37332E';ctx.globalAlpha=.5;")
s=sub(s,"},[pl,v,size,bb]);\n const jump","},[pl,v,size,bb,mm,mmBig]);\n const jump")
wr(p,s)
