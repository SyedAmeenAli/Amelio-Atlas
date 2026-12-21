p='src/pages/Typography.tsx';s=open(p,encoding='utf8').read()
a="const useCat=(id:string)=>{if(!getShort().includes(id))"
assert s.count(a)==1
s=s.replace(a,"const useCat=(id:string)=>{if(A.fonts.some(f=>f.slug===id)){setSel(p=>p.includes(id)?p:[...p.slice(-3),id]);setTab('spec');setMsg('That family is bundled, so it was added from the offline set.');return}if(!getShort().includes(id))")
open(p,'w',encoding='utf8').write(s)
