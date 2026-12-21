p='src/lib/trends.ts';s=open(p,encoding='utf8').read()
a="observed:['Glassmorphism has an encyclopedia entry describing it as a UI style (see source). This page does not date it or rank its popularity.']"
assert s.count(a)==1
s=s.replace(a,"observed:['Glassmorphism is described as a design style using vibrant colours covered with glassy layers, semi-transparent panels, soft lighting, depth effects and background blur.','It has been described as a successor to, or evolution of, Neumorphism. This page does not date it or rank its popularity.']")
open(p,'w',encoding='utf8').write(s)
