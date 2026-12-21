R='C:/amelio_atlas/src/lib/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
rw('uiKit.ts',lambda s:s.replace("bl('art','Show placeholder art')],def:{eyebrow","bl('art','Show placeholder art'),sel('level','Heading level',['h1','h2'])],def:{level:'h1',eyebrow").replace('<h1>${x(p.title)}</h1><p class="lead">','<${p.level||\'h1\'} class="h1s">${x(p.title)}</${p.level||\'h1\'}><p class="lead">').replace(".ui .hero h1{",".ui .hero .h1s{"))
rw('uiTemplates.ts',lambda s:s.replace("cta2:'',align:'center',art:false}","cta2:'',align:'center',art:false,level:'h2'}"))
