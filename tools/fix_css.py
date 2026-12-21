f='C:/amelio_atlas/src/lib/uiKit.ts'
s=open(f,encoding='utf8').read()
a=".ui .bg-ac .mu{color:inherit;opacity:.88}"
assert a in s
s=s.replace(a,".ui .bg-ac .mu,.ui .bg-ac .eyebrow,.ui .bg-ac .lead,.ui .bg-ac .msg{color:inherit}")
open(f,'w',encoding='utf8').write(s)
