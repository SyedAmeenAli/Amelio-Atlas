def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:80],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
sub('src/components/PosterFamilies.tsx',[
("import {ReactNode,useMemo,useState} from 'react';","import {ReactNode,useEffect,useMemo,useState} from 'react';import {loadFont} from '../lib/pack';"),
(" const rows:[string,string][]="," const[,setV]=useState(0);useEffect(()=>{let on=true;const fs=[...new Set([...filled.objs,...blank.objs].filter(o=>o.k==='text').map(o=>o.font))];Promise.all(fs.map(loadFont)).then(()=>on&&setV(v=>v+1));return()=>{on=false}},[filled,blank]);\n const rows:[string,string][]="),
])
sub('src/lib/posterFamilies.ts',[("Math.min(210*u,(W-2*m)/3.2),UN","Math.min(150*u,(W-2*m)/5.2),UN")])
