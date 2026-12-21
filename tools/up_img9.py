def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
sub('src/components/CurveEditor.tsx',[
(" const pts:Pt[]=cur[ch]&&cur[ch].length>=2?cur[ch]:ID;\n const put=(p:Pt[])=>{const n={...cur};"," const pts:Pt[]=cur[ch]&&cur[ch].length>=2?cur[ch]:ID;const live=useRef<{p:Pt[];c:Curves}>({p:pts,c:cur});live.current={p:pts,c:cur};\n const put=(p:Pt[])=>{live.current={p,c:live.current.c};const n={...live.current.c};"),
("const move=(i:number,q:Pt)=>{const p=pts.map(","const move=(i:number,q:Pt)=>{const pts=live.current.p;const p=pts.map("),
("const down=(e:React.PointerEvent)=>{e.preventDefault();","const down=(e:React.PointerEvent)=>{e.preventDefault();const pts=live.current.p;"),
("const del=(i:number)=>{if(i===0||i===pts.length-1)return;put(pts.filter(","const del=(i:number)=>{const pts=live.current.p;if(i===0||i===pts.length-1)return;put(pts.filter("),
("const key=(e:React.KeyboardEvent,i:number)=>{const s=e.shiftKey?10:1;const a=pts[i];","const key=(e:React.KeyboardEvent,i:number)=>{const pts=live.current.p;const s=e.shiftKey?10:1;const a=pts[i];"),
])
sub('src/pages/ImageStudio.tsx',[("typeof v==='object'?'edited':String(v)","typeof v==='object'?(Object.keys(v).length?'edited':'none'):String(v)")])
