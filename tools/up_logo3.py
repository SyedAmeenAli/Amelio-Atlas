def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
L='src/pages/LogoLab.tsx'
sub(L,[
("const el0=(o:O,p:O)=>{const orig=o;o=p;const t=","const el0=(_o:O,o:O)=>{const t="),
("const el=(o:O,ff?:string)=>{","const el=(o:O,_ff?:string)=>{"),
("useState<'select'|'pen'|'node'|'add'>('select')","useState<'select'|'pen'|'pencil'|'node'|'add'>('select')"),
(" const markup=(inv?:string,bgc?:string,pad=0)=>{const body=objs.map(o=>{const c=inv?{...o,fill:",
 " const markup=(inv?:string,bgc?:string,pad=0)=>{const body=objs.map(o=>{const c=inv?{...o,g:undefined,fill:"),
# pencil drawing
(" const sdown=(e:React.PointerEvent)=>{const p=pt(e);\n",
 " const strokeRef=useRef<{x:number;y:number}[]|null>(null);const[live,setLive]=useState<{x:number;y:number}[]|null>(null);\n const pencilEnd=()=>{const s=strokeRef.current;strokeRef.current=null;setLive(null);if(!s)return;if(s.length<4){setMsg('Draw a longer line with the pencil.');return}const r=toNodes(s,3);if(r.nodes.length<2){setMsg('Draw a longer line with the pencil.');return}const o=mk('path',{x:0,y:0,w:0,h:0,nodes:r.nodes,closed:r.closed,fill:r.closed?PX[objs.length%PX.length]:'none',stroke:r.closed?'none':'#191817',sw:r.closed?0:10});commit([...objs,o]);setSel(o.id);setSelNode(null);setMsg(`Pencil: ${s.length} sampled points became ${r.nodes.length} editable point${r.nodes.length===1?'':'s'}${r.closed?' (closed shape)':''}. Use Edit points to refine.`)};\n const sdown=(e:React.PointerEvent)=>{const p=pt(e);\n  if(tool==='pencil'){e.preventDefault();strokeRef.current=[{x:p.x,y:p.y}];setLive([{x:p.x,y:p.y}]);try{(e.currentTarget as Element).setPointerCapture(e.pointerId)}catch{}return}\n"),
(" const gdown=(e:React.PointerEvent,o:O)=>{\n"," const gdown=(e:React.PointerEvent,o:O)=>{\n  if(tool==='pencil'){e.stopPropagation();const p=pt(e);strokeRef.current=[{x:p.x,y:p.y}];setLive([{x:p.x,y:p.y}]);try{(svgRef.current as Element).setPointerCapture(e.pointerId)}catch{}return}\n"),
("  if(tool==='pen'){if(draft)setCur({x:sn(p.x),y:sn(p.y)});","  if(tool==='pencil'){const s=strokeRef.current;if(s){const l=s[s.length-1];if(Math.hypot(p.x-l.x,p.y-l.y)>2){s.push({x:p.x,y:p.y});setLive([...s])}}return}\n  if(tool==='pen'){if(draft)setCur({x:sn(p.x),y:sn(p.y)});"),
("onPointerUp={sup}","onPointerUp={e=>{if(tool==='pencil'){pencilEnd();return}sup(e)}}"),
("['node','Edit points','A','Drag points and handles of a path']","['pencil','Pencil','B','Draw freehand; the line becomes a smooth path with editable points. End near the start to close a shape.'],['node','Edit points','A','Drag points and handles of a path']"),
("     {objs.map(o=><g key={o.id} onPointerDown={e=>gdown(e,o)}","     {live&&<polyline points={live.map(q=>q.x+','+q.y).join(' ')} fill=\"none\" stroke=\"#2448C8\" strokeWidth={3} strokeLinecap=\"round\" strokeLinejoin=\"round\" pointerEvents=\"none\"/>}\n     {objs.map(o=><g key={o.id} onPointerDown={e=>gdown(e,o)}"),
# gradient ui
("<div className=\"grid g2\" style={{gap:8}}><label className=\"f\">Fill<input type=\"color\"",
 "{S.k!=='line'&&<div data-gradient className=\"row\" style={{gap:6,flexWrap:'wrap'}} role=\"group\" aria-label=\"Fill type\">{([['solid','Solid'],['linear','Linear gradient'],['radial','Radial gradient']] as const).map(([k,l])=><button key={k} className={'chip'+(((S.g?.type)||'solid')===k?' on':'')} aria-pressed={((S.g?.type)||'solid')===k} onClick={()=>upd(S.id,{g:k==='solid'?undefined:{type:k,b:S.g?.b||'#2448C8',ang:S.g?.ang??90}})}>{l}</button>)}{S.g&&<><label className=\"f\">End colour<input type=\"color\" aria-label=\"Gradient end colour\" value={S.g.b} onChange={e=>upd(S.id,{g:{...S.g!,b:e.target.value}})}/></label>{S.g.type==='linear'&&<label className=\"f\">Angle {S.g.ang}°<input type=\"range\" aria-label=\"Gradient angle\" min={0} max={360} value={S.g.ang} onChange={e=>upd(S.id,{g:{...S.g!,ang:+e.target.value}})}/></label>}</>}</div>}\n     <div className=\"grid g2\" style={{gap:8}}><label className=\"f\">Fill<input type=\"color\""),
# concepts
("   [mk('poly',{n:3,w:220,h:200,fill:c[0],y:250}),mk('text',{t:name||'Name',fs:64,font:'fraunces',fill:c[0],y:430,fw:600})]];",
 "   [mk('poly',{n:3,w:220,h:200,fill:c[0],y:250}),mk('text',{t:name||'Name',fs:64,font:'fraunces',fill:c[0],y:430,fw:600})],\n   [mk('ellipse',{x:250,w:240,h:240,fill:c[0],op:.85}),mk('ellipse',{x:350,w:240,h:240,fill:c[1],op:.85}),mk('ellipse',{w:60,h:60,fill:c[2]})],\n   [mk('ellipse',{w:420,h:420,fill:c[0]}),mk('ellipse',{w:370,h:370,fill:'none',stroke:c[2],sw:6}),mk('star',{w:90,h:90,y:200,fill:c[2]}),mk('text',{t:L,fill:c[2],fs:62,fw:700,font:'dm-serif-display',y:310}),mk('ellipse',{w:300,h:300,fill:'none',stroke:c[2],sw:2})],\n   [mk('rect',{w:420,h:420,r:96,fill:c[0],g:{type:'linear',b:c[1],ang:45}}),mk('text',{t:ini,fill:c[2],fs:200,fw:700,font:'bricolage-grotesque'})],\n   [mk('text',{t:name||'Name',fs:130,fw:800,font:'bricolage-grotesque',fill:c[0],ls:-4,g:{type:'linear',b:c[1],ang:0}}),mk('rect',{x:300,y:380,w:360,h:14,fill:c[1],g:{type:'linear',b:c[0],ang:0}})]];"),
# pdf export
("const exp=async(kind:'svg'|'png'|'json'|'mono')=>{try{if(kind==='svg')","const exp=async(kind:'svg'|'png'|'json'|'mono'|'pdf')=>{try{if(kind==='pdf'){const s=await svgString(undefined,true);const jb=await rasterize(s,2400,2400,'image/jpeg',.95);const jpg=new Uint8Array(await jb.arrayBuffer());download('logo.pdf',pdf([{jpg,wPx:2400,hPx:2400,wPt:425.2,hPt:425.2}]),'application/pdf');setMsg('Exported PDF (a 2400 px picture on a 15 cm page, not vector). Use SVG for vector.');setTimeout(()=>setMsg(''),4000);return}if(kind==='svg')"),
("<button className=\"btn ghost\" onClick={()=>exp('mono')}>Black SVG</button>","<button className=\"btn ghost\" onClick={()=>exp('mono')}>Black SVG</button><button className=\"btn ghost\" onClick={()=>exp('pdf')} title=\"A picture inside a PDF, not vector\">PDF (picture)</button>"),
])
