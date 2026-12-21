p='C:/amelio_atlas/src/pages/Whiteboard.tsx';s=open(p,encoding='utf8').read()
a="style={{display:'block',cursor:tool==='hand'"
assert s.count(a)==1;s=s.replace(a,"style={{display:'block',userSelect:'none',WebkitUserSelect:'none',cursor:tool==='hand'")
a="o.push(mk(7,'rect',0,280,'Case study 1','#dee2e6',140,60),mk(8,'rect',0,370,'Case study 2','#dee2e6',140,60))"
assert s.count(a)==1;s=s.replace(a,"o.push(mk(7,'rect',-80,280,'Case study 1','#dee2e6',140,60),mk(8,'rect',80,280,'Case study 2','#dee2e6',140,60))")
open(p,'w',encoding='utf8').write(s)
