p='src/pages/Poster.tsx';s=open(p,encoding='utf8').read()
a="{URL.revokeObjectURL(url);return await toDataUrl(url).catch(()=>'')||''}"
assert s.count(a)==1
s=s.replace(a,"{const d=await toDataUrl(url).catch(()=>'')||'';URL.revokeObjectURL(url);return d}")
a="const src=await shrink(f);const img=new Image();img.src=src;await img.decode().catch(()=>{});const ar=img.width/img.height||1;const w=Math.min(W,H*ar)*.9;"
assert s.count(a)==1
s=s.replace(a,"const src=await shrink(f);if(!src){setMsg('Could not read that image.');return}const img=new Image();img.src=src;await img.decode().catch(()=>{});const ar=img.width/img.height||1;const w=Math.min(W,H*ar)*.9;")
open(p,'w',encoding='utf8').write(s)
