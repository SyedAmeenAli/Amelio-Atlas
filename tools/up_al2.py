p='src/pages/UIBuilder.tsx';s=open(p,encoding='utf8').read()
a="setDoc({vp:a.vp,cw:a.cw,ch:a.ch,blocks:a.blocks,tpl:a.tpl,theme:d.theme,comps:d.comps||[]});setSel(null);setStack([]);return}"
assert s.count(a)==1
s=s.replace(a,a.replace("tpl:a.tpl,","tpl:a.tpl,al:a.al,"));open(p,'w',encoding='utf8').write(s)
