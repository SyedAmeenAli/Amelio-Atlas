p='src/pages/ImageStudio.tsx';s=open(p,encoding='utf8').read()
a=s.index("const th=(ls0.rot-90)");b=s.index("\n   if(Math.hypot(rx-px,ry-py)<tol)")
new="const mx=(cs[0][0]+cs[1][0])/2,my=(cs[0][1]+cs[1][1])/2;const L=Math.max(1,Math.hypot(mx-cx,my-cy));const rx=cx+(mx-cx)*(1+Wc*.06/L),ry=cy+(my-cy)*(1+Wc*.06/L);"
s=s[:a]+new+s[b:]
open(p,'w',encoding='utf8').write(s)
