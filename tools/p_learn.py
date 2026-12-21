p='src/pages/Learn.tsx';s=open(p,encoding='utf8').read()
a="function View({l}:{l:Lesson}){const[done,setDone]=useState<number[]>([]);return <div className=\"wrap\" style={{maxWidth:880}}>"
assert s.count(a)==1
s=s.replace(a,"function View({l}:{l:Lesson}){const[done,setDone]=useState<number[]>([]);useEffect(()=>{try{localStorage.setItem('atlas.lastlesson',l.id)}catch{}},[l.id]);return <div className=\"wrap\" style={{maxWidth:880}}>")
s=s.replace("import {useMemo,useState} from 'react';","import {useEffect,useMemo,useState} from 'react';",1)
open(p,'w',encoding='utf8').write(s)
