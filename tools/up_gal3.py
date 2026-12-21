p='C:/amelio_atlas/src/pages/Discover.tsx';s=open(p,encoding='utf8').read()
a="title:strip(m.ObjectName?.value)||String(x.title)"
assert s.count(a)==1;s=s.replace(a,"title:String(x.title)")
a="creator:strip(m.Artist?.value)||'Unknown creator'"
assert s.count(a)==1;s=s.replace(a,"creator:(strip(m.Artist?.value)||'Unknown creator').slice(0,80)")
open(p,'w',encoding='utf8').write(s)
