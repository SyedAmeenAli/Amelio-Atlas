f='C:/amelio_atlas/src/pages/ClientMode.tsx'
s=open(f,encoding='utf8').read()
def r(a,b):
    global s
    assert a in s,a;s=s.replace(a,b,1)
r("const[q,setQ]=useState('');","const[q,setQ]=useState('');const colRef=useRef<HTMLDivElement>(null);const[cw,setCw]=useState(600);\n useEffect(()=>{const e=colRef.current;if(!e)return;const ro=new ResizeObserver(()=>setCw(Math.floor(e.clientWidth)));ro.observe(e);setCw(Math.floor(e.clientWidth));return()=>ro.disconnect()},[]);")
r("<div>{sl?<><Frame w={640} s={sl}/>","<div ref={colRef} style={{minWidth:0}}>{sl?<><Frame w={Math.max(300,cw)} s={sl}/>")
open(f,'w',encoding='utf8').write(s)
