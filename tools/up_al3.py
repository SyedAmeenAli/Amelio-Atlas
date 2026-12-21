p='src/pages/UIBuilder.tsx';s=open(p,encoding='utf8').read()
a="pageHtml(rb(doc.blocks),th,empty,css,{script:true,title:'AMELIO Atlas export'})"
assert s.count(a)==1
s=s.replace(a,"pageHtml(rb(doc.blocks),th,empty,css,{script:true,title:'AMELIO Atlas export',al:doc.al})")
open(p,'w',encoding='utf8').write(s)
