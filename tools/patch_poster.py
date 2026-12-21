f='C:/amelio_atlas/src/pages/Poster.tsx'
s=open(f,encoding='utf8').read()
a="const preset=PRESETS.find(p=>p.id===doc.presetId);"
assert a in s
s=s.replace(a,"const preset:Preset|undefined=PRESETS.find(p=>p.id===doc.presetId)||{id:'custom',group:'Custom',name:'Custom size',w:doc.w,h:doc.h,status:'custom',note:'Custom size: no platform rules were checked for it. Pixel dimensions are exported as set.'};")
b="     {preset&&<div className=\"note\" style={{borderTop"
assert b in s
cust='''     <div style={{borderTop:'1px solid var(--bd)',paddingTop:8}}><div className="note" style={{fontWeight:700}}>Custom size (px, 16–8000)</div><div className="row"><input className="in" style={{width:80}} type="number" aria-label="Custom width" value={cw} onChange={e=>setCw(+e.target.value)}/><span>×</span><input className="in" style={{width:80}} type="number" aria-label="Custom height" value={ch} onChange={e=>setCh(+e.target.value)}/><button className="chip" onClick={()=>{const w=Math.min(8000,Math.max(16,Math.round(cw))),h=Math.min(8000,Math.max(16,Math.round(ch)));pick({id:'custom',group:'Custom',name:'Custom size',w,h,status:'custom',note:''})}}>Apply</button></div></div>
'''
s=s.replace(b,cust+b,1)
s=s.replace("const[boxW,setBoxW]=useState(700);","const[boxW,setBoxW]=useState(700);const[cw,setCw]=useState(1080);const[ch,setCh]=useState(1080);",1)
s=s.replace("const fld=","const fld=",1)
open(f,'w',encoding='utf8').write(s)
print('ok')
