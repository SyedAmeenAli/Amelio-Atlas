import re
f='C:/amelio_atlas/src/lib/uiKit.ts'
s=open(f,encoding='utf8').read()
a="const TABS_JS=";assert a in s;s=s.replace(a,"export const TABS_JS=",1)
a=".ui .hero .h1s{font-size:clamp(2.1rem,5.2vw,3.75rem);";assert a in s
s=s.replace(a,".ui .hero .h1s{font-size:calc(clamp(2.1rem,5.2vw,3.75rem)*var(--hs,1));",1)
open(f,'w',encoding='utf8').write(s)
f='C:/amelio_atlas/src/lib/siteKit.ts'
s=open(f,encoding='utf8').read()
m=re.search(r"\.ui\.wire\{([^}]*)\}",s);body=m.group(1)
nb=';'.join((d+'!important') if d else d for d in body.split(';'))
s=s.replace(m.group(0),".ui.wire{"+nb+"}",1)
open(f,'w',encoding='utf8').write(s)
