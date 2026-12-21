R='C:/amelio_atlas/src/lib/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
rw('siteKit.ts',lambda s:s.replace("c.fields.forEach(f=>{if(f.t==='text')o[f.k]=`[${f.l}]`;});","c.fields.forEach(f=>{if(f.t==='text'||(f.t==='area'&&!String(c.def[f.k]).includes('\\n')))o[f.k]=`[${f.l}]`;});"))
rw('siteTemplates.ts',lambda s:s.replace("sec('features',{title:'What is on',style:'numbered',","sec('features',{title:'What is on',intro:'Three kinds of evening.',style:'numbered',"))
