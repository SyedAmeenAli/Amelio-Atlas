p='src/pages/ImageStudio.tsx';s=open(p,encoding='utf8').read()
a="{ls.kind!=='adj'&&<div className=\"row\"><label className=\"chip\"><input type=\"checkbox\" checked={ls.lock} onChange={e=>upL({lock:e.target.checked})}/> Lock position</label>"
assert s.count(a)==1
s=s.replace(a,"<div className=\"row\">{ls.kind!=='adj'&&<label className=\"chip\"><input type=\"checkbox\" checked={ls.lock} onChange={e=>upL({lock:e.target.checked})}/> Lock position</label>}")
open(p,'w',encoding='utf8').write(s)
