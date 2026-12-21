def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
P='src/pages/ImageStudio.tsx'
sub(P,[
("import {Sel,Op,","import CurveEditor from '../components/CurveEditor';import {Curves,Hist,buildLut,histogram,autoLevels,CURVE_PRESETS} from '../lib/curves';import {Sel,Op,"),
("wk:number;wbl:string};","wk:number;wbl:string;lb:number;lw:number;lg:number;lob:number;low:number;cur:Curves};"),
("wk:50,wbl:'multiply'};","wk:50,wbl:'multiply',lb:0,lw:255,lg:1,lob:0,low:255,cur:{}};"),
("  if(st.duo||st.post||st.pix||st.grain||st.half||st.vig||st.chroma){let id=","  const lut=buildLut(st);\n  if(lut||st.duo||st.post||st.pix||st.grain||st.half||st.vig||st.chroma){let id="),
("   const dd=id.data;\n","   const dd=id.data;\n   if(lut)for(let i=0;i<dd.length;i+=4){dd[i]=lut[0][dd[i]];dd[i+1]=lut[1][dd[i+1]];dd[i+2]=lut[2][dd[i+2]]}\n"),
("const[lmask,setLmask]=useState<LM>({});","const[lmask,setLmask]=useState<LM>({});const[hist,setHist]=useState<Hist>({l:new Array(256).fill(0),r:new Array(256).fill(0),g:new Array(256).fill(0),b:new Array(256).fill(0)});"),
(" const wsrc=(W:number,H:number)=>"," const hkey=JSON.stringify({...s,lb:0,lw:255,lg:1,lob:0,low:255,cur:0});\n useEffect(()=>{if(!img)return;const t=document.createElement('canvas');renderRef.current(t,{...s,lb:0,lw:255,lg:1,lob:0,low:255,cur:{}},300,false);setHist(histogram(t))},[img,hkey]);\n const wsrc=(W:number,H:number)=>"),
("const fv=(v:any)=>typeof v==='boolean'?(v?'on':'off'):String(v);","const fv=(v:any)=>typeof v==='boolean'?(v?'on':'off'):typeof v==='object'?'edited':String(v);"),
(".filter(k=>s[k]!==D[k]).map(","  .filter(k=>JSON.stringify(s[k])!==JSON.stringify(D[k])).map("),
("wbl:'Wash blend'};","wbl:'Wash blend',lb:'Levels input black',lw:'Levels input white',lg:'Levels midtones',lob:'Levels output black',low:'Levels output white',cur:'Curves'};"),
("{R('Sepia','sepia',0,100)}</div>","{R('Sepia','sepia',0,100)}<div className=\"row\"><button className=\"chip\" onClick={()=>{const a=autoLevels(hist);set({lb:a.lb,lw:a.lw,lg:1})}} title=\"Sets black and white points so the picture uses the full range\">Auto levels</button><button className=\"chip\" onClick={()=>set({lb:0,lw:255,lg:1,lob:0,low:255})}>Reset levels</button></div></div>"),
("    <div data-adv className=\"card\" style={{display:'grid',gap:8}}><b>Texture & print</b>",
"""    <div data-adv className="card" style={{display:'grid',gap:8}}><b>Levels & curves</b><p className="hint" style={{margin:0}}>Levels set where black and white sit and how bright the midtones are. Curves reshape light and colour at any point. The grey shape is a histogram: how much of the picture is at each brightness, dark on the left.</p>
     <svg viewBox="0 0 255 60" width="100%" role="img" aria-label="Brightness histogram with black and white points" style={{background:'#fff',border:'1px solid var(--bd)',borderRadius:6}}><path d={'M0 60 '+hist.l.map((v,i)=>`L${i} ${60-Math.sqrt(v/Math.max(1,...hist.l))*55}`).join(' ')+' L255 60Z'} fill="#191817" opacity={.35}/><line x1={s.lb} x2={s.lb} y1={0} y2={60} stroke="#191817" strokeWidth={2}/><line x1={s.lw} x2={s.lw} y1={0} y2={60} stroke="#C8321E" strokeWidth={2}/></svg>
     {R('Input black','lb',0,254)}{R('Midtones (1 = unchanged, higher = brighter)','lg',.2,3,.05)}{R('Input white','lw',1,255)}{R('Output black','lob',0,254)}{R('Output white','low',1,255)}
     <div className="row"><button className="chip" onClick={()=>{const a=autoLevels(hist);set({lb:a.lb,lw:a.lw,lg:1})}}>Auto levels</button><button className="chip" onClick={()=>set({lb:0,lw:255,lg:1,lob:0,low:255})}>Reset levels</button></div>
     <b style={{fontSize:13}}>Curves</b><CurveEditor cur={s.cur||{}} set={c=>set({cur:c})} hist={hist}/>
     <div className="row">{CURVE_PRESETS.map(([n,c])=><button key={n} className="chip" onClick={()=>set({cur:c})}>{n}</button>)}<button className="chip" onClick={()=>set({cur:{}})}>Reset curves</button></div></div>
    <div data-adv className="card" style={{display:'grid',gap:8}}><b>Texture & print</b>"""),
("New: selections (rectangle,","New: levels and curves (with a histogram), selections (rectangle,"),
])
