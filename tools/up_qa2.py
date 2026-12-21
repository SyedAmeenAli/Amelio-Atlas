p='src/pages/SearchPage.tsx';s=open(p,encoding='utf8').read()
a='  <div className="card" style={{padding:0}}>{L.map('
assert s.count(a)==1
b='''  {v.trim()&&h.length===0&&<div className="card" role="status" style={{marginBottom:12}}><b>No results for “{v.trim()}”.</b><p className="note" style={{margin:'6px 0 8px'}}>Try a shorter or more general word (for example “grid” instead of a product name), check the spelling, or browse instead:</p><div className="row"><a className="chip" href="#/tasks">Task finder</a><a className="chip" href="#/discover">Discover gallery</a><a className="chip" href="#/glossary">Glossary</a><a className="chip" href="#/explore">Explore the book</a></div></div>}
'''
s=s.replace(a,b+a)
open(p,'w',encoding='utf8').write(s)
