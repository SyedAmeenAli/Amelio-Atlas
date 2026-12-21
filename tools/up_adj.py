def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
sub('src/lib/imageLayers.ts',[
("kind:'img'|'color';","kind:'img'|'color'|'adj';adj?:import('./adjLayer').AdjS;"),
(" const t=mk(W,H),tx=t.getContext('2d')!;\n"," if(l.kind==='adj')return;\n const t=mk(W,H),tx=t.getContext('2d')!;\n"),
])
I='src/pages/ImageStudio.tsx'
sub(I,[
("import {takeIntent} from '../lib/startIntent';","import {takeIntent} from '../lib/startIntent';import {ADJ0,ADJ_PRESETS,AdjS,drawAdj,adjActive} from '../lib/adjLayer';"),
("const vl=layers.filter(l=>l.vis&&(l.kind==='color'||limgs.current.get(l.id)));","const vl=layers.filter(l=>l.vis&&(l.kind==='color'||(l.kind==='adj'&&l.adj&&adjActive(l.adj))||limgs.current.get(l.id)));"),
("const dl=(l:IL)=>drawLayer(g,l,limgs.current.get(l.id)||null,W,H,selFn);","const dl=(l:IL)=>{if(l.kind==='adj'){if(l.pos==='above'&&l.adj)drawAdj(g,t,l.adj,l.op,l.mask,selFn);return}drawLayer(g,l,limgs.current.get(l.id)||null,W,H,selFn)};"),
(" const addColor=()=>"," const addAdj=(name:string,p:Partial<AdjS>)=>{const id=lid();setLayers(a=>[...a,base0({id,name,kind:'adj',pos:'above',adj:{...ADJ0,...p}})]);setLsel(id);setMsg('Adjustment layer added above everything below it. Its settings change the look without touching the pixels.')};\n const upA=(p:Partial<AdjS>)=>setLayers(a=>a.map(l=>l.id===lsel&&l.adj?{...l,adj:{...l.adj,...p}}:l));\n const addColor=()=>"),
("{l.kind==='color'?'■ ':'▣ '}","{l.kind==='color'?'■ ':l.kind==='adj'?'◐ ':'▣ '}"),
("<button className=\"chip\" onClick={addColor}>Add colour background</button>","<button className=\"chip\" onClick={addColor}>Add colour background</button><select className=\"in\" style={{width:'auto'}} aria-label=\"Add adjustment layer\" value=\"\" onChange={e=>{const p=ADJ_PRESETS.find(q=>q[0]===e.target.value);if(p)addAdj(p[0],p[1]);e.target.value=''}}><option value=\"\">+ Adjustment layer…</option>{ADJ_PRESETS.map(([n])=><option key={n} value={n}>{n}</option>)}</select>"),
("      {ls.kind==='img'?<>","      {ls.kind==='adj'&&ls.adj?<div data-adj-panel style={{display:'grid',gap:6}}><p className=\"hint\" style={{margin:0}}>Changes everything beneath this layer in the stack. Move it up or down to choose what it affects; use opacity and a mask to limit it.</p>\n       {([['Brightness','bri',40,160,1],['Contrast','con',40,220,1],['Saturation','sat',0,220,1],['Hue','hue',0,360,1],['Black & white','gray',0,100,1],['Sepia','sepia',0,100,1],['Exposure (stops)','ex',-2,2,.05],['Highlights','hl',-100,100,1],['Shadows','sh',-100,100,1],['Whites','wh',-100,100,1],['Blacks','bk',-100,100,1],['Temperature','tmp',-100,100,1],['Tint','tnt',-100,100,1],['Vibrance','vib',-100,100,1],['Clarity','cla',-100,100,1],['Dehaze','dhz',-100,100,1],['Sharpen','shp',0,200,1],['Levels: black point','lb',0,254,1],['Levels: white point','lw',1,255,1],['Levels: midtones (gamma)','lg',.2,3,.05]] as [string,keyof AdjS,number,number,number][]).map(([l,k,mn,mx,st])=><label key={k} className=\"f\">{l} {String(ls.adj![k])}<input type=\"range\" aria-label={'Adjustment '+l} min={mn} max={mx} step={st} value={ls.adj![k] as number} onChange={e=>upA({[k]:+e.target.value} as Partial<AdjS>)}/></label>)}\n       <b style={{fontSize:13}}>Curves for this layer</b><CurveEditor cur={ls.adj.cur||{}} set={c=>upA({cur:c})} hist={hist}/>\n       <div className=\"row\"><button className=\"chip\" onClick={()=>upL({adj:{...ADJ0}})}>Reset all</button></div></div>\n      :ls.kind==='img'?<>"),
("      <label className=\"f\">Blend<select value={ls.bl}","      {ls.kind!=='adj'&&<label className=\"f\">Blend<select value={ls.bl}"),
("{BL.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>\n      <label className=\"f\">Place<select value={ls.pos}","{BL.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>}\n      {ls.kind!=='adj'&&<label className=\"f\">Place<select value={ls.pos}"),
("<option value=\"below\">Behind the photo (shows where it is cut out)</option></select></label>\n      <div className=\"row\"><label className=\"chip\"><input type=\"checkbox\" checked={ls.lock}","<option value=\"below\">Behind the photo (shows where it is cut out)</option></select></label>}\n      {ls.kind!=='adj'&&<div className=\"row\"><label className=\"chip\"><input type=\"checkbox\" checked={ls.lock}"),
])
