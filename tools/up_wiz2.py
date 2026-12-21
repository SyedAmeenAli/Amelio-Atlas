p='src/lib/siteTemplates.ts';s=open(p,encoding='utf8').read()
a="if(p.slug!=='index'&&!p.inNav&&!targeted.has(p.slug))"
assert s.count(a)==1
s=s.replace(a,"if(p.slug!=='index'&&!['legal','privacy','terms','case-study'].includes(p.slug)&&!p.inNav&&!targeted.has(p.slug))")
s=s.replace("Orphan: not in the navigation and no call to action links to it.","Orphan: not in the navigation and no call to action links to it (the footer lists every page, but visitors rarely look there).")
open(p,'w',encoding='utf8').write(s)
