p='src/lib/theme.ts';s=open(p,encoding='utf8').read()
a=" if(persist)localStorage.setItem(K,m);\n"
assert s.count(a)==1
s=s.replace(a,a+" latest=m;\n")
s=s.replace("export function applyMode(","let latest:Mode='system';// the newest request wins even if an earlier view transition has not run its callback yet\nexport function applyMode(",1)
b="vt.call(document,()=>set(m))"
assert s.count(b)==1
s=s.replace(b,"vt.call(document,()=>set(latest))")
open(p,'w',encoding='utf8').write(s)
