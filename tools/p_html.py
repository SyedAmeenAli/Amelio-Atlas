p='index.html';s=open(p,encoding='utf8').read()
a="@font-face{font-family:'Inter'"
add="""@font-face{font-family:'Instrument Serif';src:url(./fonts/instrument-serif-latin-400-normal.woff2) format('woff2');font-weight:400;font-display:swap}
@font-face{font-family:'Geist';src:url(./fonts/geist-latin-400-normal.woff2) format('woff2');font-weight:300 500;font-display:swap}
@font-face{font-family:'Geist';src:url(./fonts/geist-latin-700-normal.woff2) format('woff2');font-weight:600 900;font-display:swap}
@font-face{font-family:'IBM Plex Mono';src:url(./fonts/ibm-plex-mono-latin-400-normal.woff2) format('woff2');font-weight:300 500;font-display:swap}
@font-face{font-family:'IBM Plex Mono';src:url(./fonts/ibm-plex-mono-latin-700-normal.woff2) format('woff2');font-weight:600 900;font-display:swap}
"""
assert s.count(a)==1 and 'Instrument Serif' not in s
s=s.replace(a,add+a);open(p,'w',encoding='utf8').write(s)
# tooltip state in App
p='src/App.tsx';s=open(p,encoding='utf8').read()
a="const[mode,setMode]=useState<Mode>(getMode);"
assert s.count(a)==1;s=s.replace(a,"const[tip,setTip]=useState<{t:string;y:number}|null>(null);"+a)
a=" aria-label={mini?label:undefined} data-tip={mini?label:undefined} title={mini?undefined:tip}>"
assert s.count(a)==1
s=s.replace(a," aria-label={mini?label:undefined} title={mini?undefined:tip} onMouseEnter={e=>mini&&showTip(label,e.currentTarget)} onMouseLeave={()=>setTip(null)} onFocus={e=>mini&&showTip(label,e.currentTarget)} onBlur={()=>setTip(null)}>")
a=" const link=(to:string,label:string,icon:string,tip:string)=>"
assert s.count(a)==1
s=s.replace(a," const showTip=(t:string,el:HTMLElement)=>{const r=el.getBoundingClientRect();setTip({t,y:r.top+r.height/2})};\n const link=(to:string,label:string,icon:string,tip:string)=>")
a=" aria-label={mini?'Expand sidebar':'Collapse sidebar'} data-tip={mini?'Expand sidebar':undefined}>"
assert s.count(a)==1
s=s.replace(a," aria-label={mini?'Expand sidebar':'Collapse sidebar'} onMouseEnter={e=>mini&&showTip('Expand sidebar',e.currentTarget)} onMouseLeave={()=>setTip(null)} onFocus={e=>mini&&showTip('Expand sidebar',e.currentTarget)} onBlur={()=>setTip(null)}>")
a="  {cmd&&<Palette"
assert s.count(a)==1
s=s.replace(a,"  {mini&&tip&&<div className=\"rtip\" role=\"tooltip\" style={{top:tip.y}}>{tip.t}</div>}\n"+a)
open(p,'w',encoding='utf8').write(s)
