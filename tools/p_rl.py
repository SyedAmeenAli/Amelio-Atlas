p='src/pages/RuleHub.tsx';s=open(p,encoding='utf8').read()
a="onClick={()=>{const n=seen.includes(k)?seen:[...seen,k];setSeen(n);if(n.length>=L.factors.length)mark(L.id,0)}}"
assert s.count(a)==1
s=s.replace(a,"onClick={()=>setSeen(o=>o.includes(k)?o:[...o,k])}")
b="const ref=useRef<HTMLDivElement>(null);"
assert s.count(b)==1
s=s.replace(b,b+"\n useEffect(()=>{if(seen.length>=L.factors.length)mark(L.id,0)},[seen.length]);")
open(p,'w',encoding='utf8').write(s)
