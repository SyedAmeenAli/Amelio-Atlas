p='src/pages/ImageStudio.tsx';s=open(p,encoding='utf8').read()
a="const compose=(c:HTMLCanvasElement)=>{const vl=layers.filter(l=>l.vis&&("
assert s.count(a)==1
s=s.replace(a,"const compose=(c:HTMLCanvasElement)=>{const gone=new Set<string>();const bh:Record<string,boolean>={};layers.forEach(l=>{if(!l.clip)bh[l.pos]=!l.vis;else if(bh[l.pos])gone.add(l.id)});const vl=layers.filter(l=>l.vis&&!gone.has(l.id)&&(")
open(p,'w',encoding='utf8').write(s)
