p='C:/amelio_atlas/src/pages/Discover.tsx';s=open(p,encoding='utf8').read()
a="const rs=useRef<any>((()=>{try{const j=JSON.parse(sessionStorage.getItem(SKEY)||'null');sessionStorage.removeItem(SKEY);return j}catch{return null}})());const R0=rs.current;\n "
assert s.count(a)==1;s=s.replace(a,"")
h="export default function Discover(){\n"
assert s.count(h)==1;s=s.replace(h,h+" "+a.rstrip()+"\n")
open(p,'w',encoding='utf8').write(s)
