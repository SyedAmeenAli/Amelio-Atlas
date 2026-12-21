def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
sub('src/lib/paintLayers.ts',[
("export type Vis={cut:boolean;paint:boolean;pbl?:string;pop?:number};","export type Vis={cut:boolean;paint:boolean;pbl?:string;pop?:number;pmask?:Sel|null};"),
("  x.save();x.globalCompositeOperation=(vis.pbl||'source-over')","  if(vis.pmask&&selFn){px.globalCompositeOperation='destination-in';px.globalAlpha=1;px.drawImage(selFn(vis.pmask,W,H),0,0)}\n  x.save();x.globalCompositeOperation=(vis.pbl||'source-over')"),
])
P='src/pages/ImageStudio.tsx'
sub(P,[
("type Tool=","type LK='paint'|'text'|'wash';type LM=Partial<Record<LK,Sel>>;\ntype Tool="),
("const[showMask,setShowMask]=useState(true);","const[showMask,setShowMask]=useState(true);const[lmask,setLmask]=useState<LM>({});const[showL,setShowL]=useState<LK|''>('');"),
("orig=false,am:Sel|null=null)=>{","orig=false,am:Sel|null=null,lm:LM={})=>{"),
("  if(am){const O=document.createElement('canvas');renderRef.current(O,st,maxDim,true);const M=",
"  let Oc:HTMLCanvasElement|null=null;const getO=()=>{if(!Oc){Oc=document.createElement('canvas');renderRef.current(Oc,st,maxDim,true)}return Oc};\n  const through=(sl:Sel|undefined,draw:(g:CanvasRenderingContext2D)=>void,blend:string,alpha:number)=>{if(!sl){x.save();x.globalCompositeOperation=blend as GlobalCompositeOperation;x.globalAlpha=alpha;draw(x);x.restore();return}const t=document.createElement('canvas');t.width=W;t.height=H;const tx=t.getContext('2d')!;draw(tx);const M=selMask(sl,W,H,getO,verOf(img,st));tx.globalCompositeOperation='destination-in';tx.drawImage(M,0,0);x.save();x.globalCompositeOperation=blend as GlobalCompositeOperation;x.globalAlpha=alpha;x.drawImage(t,0,0);x.restore()};\n  if(am){const O=getO();const M="),
("  if(st.wash){x.save();x.globalCompositeOperation=st.wbl as GlobalCompositeOperation;x.globalAlpha=st.wk/100;if(st.wgrad){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,st.wcol);g.addColorStop(1,st.wcol2);x.fillStyle=g}else x.fillStyle=st.wcol;x.fillRect(0,0,W,H);x.restore()}",
"  if(st.wash)through(lm.wash,g=>{if(st.wgrad){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,st.wcol);gr.addColorStop(1,st.wcol2);g.fillStyle=gr}else g.fillStyle=st.wcol;g.fillRect(0,0,W,H)},st.wbl,st.wk/100);"),
("  if(st.text){x.save();x.globalCompositeOperation=(st.tbl||'source-over') as GlobalCompositeOperation;x.globalAlpha=(st.top??100)/100;const f=A.fonts.find(q=>q.slug===st.tfont)!;x.fillStyle=st.tcol;x.font=`${f.variable?st.tw:(f.weights.includes(String(st.tw))?st.tw:f.weights.slice(-1)[0])} ${st.tsize*k*(W/900)}px '${f.name}'`;x.textAlign='center';x.textBaseline='middle';x.fillText(st.text,W*st.tx/100,H*st.ty/100);x.restore()}},[img]);",
"  if(st.text){const f=A.fonts.find(q=>q.slug===st.tfont)!;through(lm.text,g=>{g.fillStyle=st.tcol;g.font=`${f.variable?st.tw:(f.weights.includes(String(st.tw))?st.tw:f.weights.slice(-1)[0])} ${st.tsize*k*(W/900)}px '${f.name}'`;g.textAlign='center';g.textBaseline='middle';g.fillText(st.text,W*st.tx/100,H*st.ty/100)},st.tbl||'source-over',(st.top??100)/100)}},[img]);"),
("render(b,s,1000,before,adjMask);setBaseV(v=>v+1)},[s,img,before,render,adjMask]);","render(b,s,1000,before,adjMask,lmask);setBaseV(v=>v+1)},[s,img,before,render,adjMask,lmask]);"),
("pbl:s.pbl,pop:s.pop/100},selFn)},[baseV,strokes,live,visCut,visPaint,before]);","pbl:s.pbl,pop:s.pop/100,pmask:lmask.paint},selFn)},[baseV,strokes,live,visCut,visPaint,before,lmask.paint]);"),
("if(showMask&&adjMask)tint(adjMask,'rgba(30,160,90,.32)');","if(showMask&&adjMask)tint(adjMask,'rgba(30,160,90,.32)');if(showL&&lmask[showL])tint(lmask[showL]!,'rgba(230,120,20,.34)');"),
("},[baseV,sel,adjMask,showMask,draft,before]);","},[baseV,sel,adjMask,showMask,draft,before,lmask,showL]);"),
("render(c,s,maxW,false,adjMask);applyLayers(c,strokes,{cut:visCut,paint:visPaint,pbl:s.pbl,pop:s.pop/100},selFn);","render(c,s,maxW,false,adjMask,lmask);applyLayers(c,strokes,{cut:visCut,paint:visPaint,pbl:s.pbl,pop:s.pop/100,pmask:lmask.paint},selFn);"),
("credit,strokes,adjMask});","credit,strokes,adjMask,lmask});"),
("setAdjMask(p.adjMask||null);setSel(null);","setAdjMask(p.adjMask||null);setLmask(p.lmask||{});setSel(null);"),
("setS(D);setSel(null);setAdjMask(null)};","setS(D);setSel(null);setAdjMask(null);setLmask({})};"),
("onClick={()=>{setS(D);setAdjMask(null)}}>Reset all","onClick={()=>{setS(D);setAdjMask(null);setLmask({})}}>Reset all"),
("...(adjMask?['Adjustments limited by a mask']:[])];","...(adjMask?['Adjustments limited by a mask']:[]),...(Object.keys(lmask) as LK[]).filter(k=>lmask[k]).map(k=>`${k==='paint'?'Painting':k==='text'?'Text':'Colour wash'} layer has a mask`)];"),
("    <div className=\"card\"><b>Presets</b>",
"""    <div data-adv className="card" style={{display:'grid',gap:8}}><b>Layer masks</b><p className="hint" style={{margin:0}}>A mask decides where a layer shows: white (selected) shows it, the rest hides it, and nothing is deleted. Make a selection first, then press "Mask from selection" on a layer. Use Invert to hide the selected part instead.</p>
     {([['paint','Painting'],['text','Text'],['wash','Colour wash'],['adj','Adjustments (photo)']] as const).map(([k,l])=>{const m=k==='adj'?adjMask:lmask[k];const setM=(v:Sel|null)=>k==='adj'?setAdjMask(v):setLmask(x=>{const n={...x};if(v)n[k]=v;else delete n[k];return n});
      return <div key={k} className="row" style={{justifyContent:'space-between',gap:6}}><span><b style={{fontSize:13}}>{l}</b> <span className="hint">{m?`masked by a ${selLabel(m)}${m.inv?' (inverted)':''}`:'no mask'}</span></span>
       <span className="row" style={{gap:4}}><button className="chip" disabled={!sel} onClick={()=>sel&&setM({...sel})}>Mask from selection</button><button className="chip" disabled={!m} onClick={()=>m&&setM({...m,inv:!m.inv})}>Invert</button><button className="chip" disabled={!m} onClick={()=>setM(null)}>Remove</button>{k==='adj'?<button className="chip" disabled={!m} aria-pressed={showMask} onClick={()=>setShowMask(!showMask)}>View</button>:<button className="chip" disabled={!m} aria-pressed={showL===k} onClick={()=>setShowL(showL===k?'':k)}>View</button>}</span></div>})}
     <p className="hint" style={{margin:0}}>Masks are saved with the project and apply at export. Cut-outs are a mask of the photo itself, so they stay in the Select &amp; mask card. Masks follow the current crop; if you change it later, make the mask again.</p></div>
    <div className="card"><b>Presets</b>"""),
])
