def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
sub('src/lib/posterTemplates.ts',[("export type Page={id:number;bg:Bg;objs:O[]};","export type Ref={src:string;op:number;show:boolean;lock:boolean;x:number;y:number;w:number;h:number};\nexport type Page={id:number;bg:Bg;objs:O[];ref?:Ref;role?:string};")])
sub('src/lib/pack.ts',[
("export type PdfPage={jpg:Uint8Array;wPx:number;hPx:number;wPt:number;hPt:number};","export type PdfPage={jpg:Uint8Array;wPx:number;hPx:number;wPt:number;hPt:number;trim?:[number,number,number,number];bleed?:[number,number,number,number]};"),
("/MediaBox [0 0 ${w} ${h}] /Resources","/MediaBox [0 0 ${w} ${h}]${p.trim?` /TrimBox [${p.trim.map(v=>v.toFixed(2)).join(' ')}]`:''}${p.bleed?` /BleedBox [${p.bleed.map(v=>v.toFixed(2)).join(' ')}]`:''} /Resources")])
sub('src/pages/Poster.tsx',[
("import {zip,pdf,","import PosterFamilies from '../components/PosterFamilies';import {FAMILIES,buildFamily} from '../lib/posterFamilies';import {Ref} from '../lib/posterTemplates';\nimport {zip,pdf,"),
("useState<'size'|'layout'|'add'|'page'>('size')","useState<'size'|'layout'|'families'|'add'|'page'>('size')"),
("(['size','layout','add','page'] as const)","(['size','layout','families','add','page'] as const)"),
("{size:'Size',layout:'Templates',add:'Add',page:'Page'}[t]","{size:'Size',layout:'Templates',families:'Families',add:'Add',page:'Page'}[t]"),
("    {tab==='layout'&&","""    {tab==='families'&&<div className="card"><PosterFamilies W={W} H={H} onApply={applyFam} thumb={(p,l)=><div><div className="note" style={{fontWeight:700}}>{l}</div><svg viewBox={`0 0 ${W} ${H}`} width={Math.round(125*W/Math.max(W,H))} height={Math.round(125*H/Math.max(W,H))} style={{border:'1px solid var(--bd)',display:'block'}} role="img" aria-label={l}><Body page={p} W={W} H={H} idp={'f'+l[0]}/></svg></div>}/></div>}
    {tab==='layout'&&"""),
(" const applyTpl=(id:string)=>"," const[bleed,setBleed]=useState(0);const[marks,setMarks]=useState(false);const[base,setBase]=useState(false);const[bstep,setBstep]=useState(0);const[iters,setIters]=useState<{name:string;page:Page}[]>([]);const[cmpA,setCmpA]=useState('');const[cmpB,setCmpB]=useState('');\n const applyFam=(id:string,filled:boolean)=>{const f=FAMILIES.find(x=>x.id===id)!;commit({...doc,pages:buildFamily(f,W,H,filled)});setPi(0);setSel(null);setMsg(filled?`${f.name} example applied.`:`${f.name} blank grid applied.`);if(!filled){setGrid(true);setShowM(true)}};\n const applyTpl=(id:string)=>"),
("      <Body page={page} W={W} H={H} idp=\"s\" onDown={down}/>","      <Body page={page} W={W} H={H} idp=\"s\" onDown={down}/>\n      {page.ref&&page.ref.show&&page.ref.src&&<image data-ref-overlay href={page.ref.src} x={page.ref.x} y={page.ref.y} width={page.ref.w} height={page.ref.h} opacity={page.ref.op} preserveAspectRatio=\"xMidYMid meet\" pointerEvents=\"none\"/>}\n      {base&&<g data-baseline stroke=\"#2B59FF\" strokeOpacity=\".28\" pointerEvents=\"none\">{Array.from({length:Math.floor(H/(bstep||Math.round(W/60)))+1},(_,i)=><line key={i} x1={0} x2={W} y1={i*(bstep||Math.round(W/60))} y2={i*(bstep||Math.round(W/60))} strokeWidth={1/z}/>)}</g>}"),
])
