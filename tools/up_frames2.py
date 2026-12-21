p='C:/amelio_atlas/src/pages/UIBuilder.tsx';s=open(p,encoding='utf8').read()
a="const b=f.blocks.find(q=>q.c==='btn');if(b)b.go=nx.id;else miss.push(f.name)"
assert s.count(a)==1;s=s.replace(a,"const b=['btn','hero','form','side','nav','tabbar'].map(c=>f.blocks.find(q=>q.c===c)).find(Boolean);if(b)b.go=nx.id;else miss.push(f.name)")
a="Each frame's first Button block was linked to the next frame."
assert s.count(a)==1;s=s.replace(a,"In each frame the first Button (else Hero, Form, Sidebar, Navigation or Tab bar) block was linked to the next frame; check the links make sense.")
open(p,'w',encoding='utf8').write(s)
