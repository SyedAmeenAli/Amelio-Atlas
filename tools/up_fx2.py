def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:50],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
sub('src/pages/Effects.tsx',[('<div className="grid g3">{L.map(','<div className="grid" style={{gridTemplateColumns:\'repeat(auto-fill,minmax(min(100%,330px),1fr))\'}}>{L.map(')])
sub('src/pages/effectsP4.tsx',[("const R=46,Z=1+p.k/60;const W=360,H=170;","const R=46,Z=1+p.k/60;const W=300,H=170;"),
(".p4b{font:600 13px",".demo .st{overflow-x:auto}\n.p4b{font:600 13px")])
