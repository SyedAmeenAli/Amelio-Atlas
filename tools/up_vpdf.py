def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='src/pages/Poster.tsx';s=rd(p)
a='<option value="pdf">PDF (image pages)</option>'
assert s.count(a)==1
s=s.replace(a,'<option value="vpdf">PDF (vector, text as outlines)</option>'+a)
a="  else if(fmt==='pdf'){const out=[];"
assert s.count(a)==1
b="""  else if(fmt==='vpdf'){const{svgToVectorPdf}=await import('../lib/vectorPdf');const q2=(v:number)=>v/25.4*72,mmv=Mx/upm;const wPt=preset?.mm?(preset.mm[0]+2*mmv)/25.4*72:(W+2*Mx)*.75,hPt=preset?.mm?(preset.mm[1]+2*mmv)/25.4*72:(H+2*Mx)*.75;
   const pgs=[];for(const p of targets){const svg=(await svgOf(p,W+2*Mx,H+2*Mx)).replace(/<style>[\\s\\S]*?<\\/style>/,'');pgs.push({svg,wPt,hPt,...(Mx&&preset?.mm?{trim:[q2(mmv),q2(mmv),q2(mmv+preset.mm[0]),q2(mmv+preset.mm[1])] as [number,number,number,number],bleed:[q2(mmv-bleed),q2(mmv-bleed),q2(mmv+preset.mm[0]+bleed),q2(mmv+preset.mm[1]+bleed)] as [number,number,number,number]}:{})})}
   const r=await svgToVectorPdf(pgs,'AMELIO poster');download('design-vector.pdf',r.blob,'application/pdf');setMsg(`Vector PDF exported: ${r.pages} page(s), ${(r.blob.size/1e6).toFixed(2)} MB. Shapes and text are vector; text is converted to outlines (not selectable, no fonts embedded). Photos stay as pictures at their uploaded size.${Mx?` Includes ${bleed} mm bleed${marks?' and crop marks':''}.`:''}${r.warnings.length?' Skipped: '+r.warnings.join('; ')+'.':''}`)}
"""
s=s.replace(a,b+a)
s=s.replace("<option value=\"pdf\">PDF (image pages)</option>","<option value=\"pdf\">PDF (flattened picture)</option>")
a="{fmt!=='svg'&&(preset?.mm?<label className=\"f\">Resolution"
assert s.count(a)==1
s=s.replace(a,"{fmt!=='svg'&&fmt!=='vpdf'&&(preset?.mm?<label className=\"f\">Resolution")
s=s.replace("All pages ({fmt==='pdf'?'one PDF':'ZIP'})","All pages ({fmt==='pdf'||fmt==='vpdf'?'one PDF':'ZIP'})")
s=s.replace("{fmt==='svg'?`${W}×${H} vector`:","{fmt==='svg'||fmt==='vpdf'?`${W}×${H} vector`:")
wr(p,s)
p='src/pages/LogoLab.tsx';s=rd(p)
a="const exp=async(kind:'svg'|'png'|'json'|'mono'|'pdf')=>{try{if(kind==='pdf'){"
assert s.count(a)==1
s=s.replace(a,"const exp=async(kind:'svg'|'png'|'json'|'mono'|'pdf'|'vpdf')=>{try{if(kind==='vpdf'){const{svgToVectorPdf}=await import('../lib/vectorPdf');const sv=(await svgString(undefined,true)).replace(/<style>[\\s\\S]*?<\\/style>/,'');const r=await svgToVectorPdf([{svg:sv,wPt:425.2,hPt:425.2}],'AMELIO logo');download('logo-vector.pdf',r.blob,'application/pdf');setMsg('Exported vector PDF ('+(r.blob.size/1024).toFixed(0)+' KB). Text is converted to outlines.'+(r.warnings.length?' Skipped: '+r.warnings.join('; ')+'.':''));setTimeout(()=>setMsg(''),5000);return}if(kind==='pdf'){")
a="<button className=\"btn ghost\" onClick={()=>exp('pdf')} title=\"A picture inside a PDF, not vector\">PDF (picture)</button>"
assert s.count(a)==1
s=s.replace(a,"<button className=\"btn ghost\" onClick={()=>exp('vpdf')} title=\"Vector PDF: shapes stay vector, text becomes outlines\">PDF (vector)</button>"+a)
wr(p,s)
