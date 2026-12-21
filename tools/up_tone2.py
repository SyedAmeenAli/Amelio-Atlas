s=open('src/lib/tone.ts',encoding='utf8').read()
a="const y=Math.round(.299*r+.587*g+.114*b);const k=gain[y];r*=k;g*=k;b*=k}"
assert s.count(a)==1
s=s.replace(a,"const y=Math.round(.299*r+.587*g+.114*b);if(y<16){const dl=f[y]*255-y;r+=dl;g+=dl;b+=dl}else{const k=gain[y];r*=k;g*=k;b*=k}}")
open('src/lib/tone.ts','w',encoding='utf8').write(s)
