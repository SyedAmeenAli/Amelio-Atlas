P='src/pages/ImageStudio.tsx';s=open(P,encoding='utf8').read()
i=s.index(" const nCut=strokes.filter");j=s.index("\n",i)
line=s[i:j]
s=s[:i]+s[j+1:]
k=s.index(" const LBL:Record")
s=s[:k]+line+"\n"+s[k:]
open(P,'w',encoding='utf8').write(s)
print(line[:140])
