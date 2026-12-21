p='C:/amelio_atlas/src/pages/Whiteboard.tsx';s=open(p,encoding='utf8').read()
a="<textarea autoFocus aria-label=\"Edit text\" defaultValue={(ed as any).t} onFocus={e=>e.currentTarget.select()}"
assert s.count(a)==1
s=s.replace(a,"<textarea ref={el=>{if(el&&!el.dataset.f){el.dataset.f='1';setTimeout(()=>{el.focus();el.select()},80)}}} aria-label=\"Edit text\" defaultValue={(ed as any).t}")
open(p,'w',encoding='utf8').write(s)
