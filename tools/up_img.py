def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:60],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
sub('src/lib/paintLayers.ts',[
("export type Mode='paint'|'erase'|'restore'|'erasePaint';\nexport type Stroke={m:Mode;pts:[number,number][];size:number;hard:number;op:number;col:string};\nexport type Vis={cut:boolean;paint:boolean};",
"import type {Sel} from './selection';\nexport type Mode='paint'|'erase'|'restore'|'erasePaint'|'selErase'|'selRestore'|'selFill';\nexport type Stroke={m:Mode;pts:[number,number][];size:number;hard:number;op:number;col:string;sel?:Sel};\nexport type Vis={cut:boolean;paint:boolean;pbl?:string;pop?:number};\nexport type SelFn=(s:Sel,W:number,H:number)=>HTMLCanvasElement;\nexport const isCut=(m:Mode)=>m==='erase'||m==='restore'||m==='selErase'||m==='selRestore';"),
("export function applyLayers(c:HTMLCanvasElement,strokes:Stroke[],vis:Vis){","export function applyLayers(c:HTMLCanvasElement,strokes:Stroke[],vis:Vis,selFn?:SelFn){"),
("const cut=strokes.filter(s=>s.m==='erase'||s.m==='restore');","const cut=strokes.filter(s=>isCut(s.m));"),
("for(const s of cut){tx.clearRect(0,0,W,H);path(tx,s,W,H,'#ffffff');mx.globalCompositeOperation=s.m==='erase'?'destination-out':'source-over';mx.globalAlpha=s.op;mx.drawImage(T,0,0)}",
"for(const s of cut){tx.clearRect(0,0,W,H);if(s.sel&&selFn){tx.globalCompositeOperation='source-over';tx.drawImage(selFn(s.sel,W,H),0,0)}else path(tx,s,W,H,'#ffffff');mx.globalCompositeOperation=(s.m==='erase'||s.m==='selErase')?'destination-out':'source-over';mx.globalAlpha=s.op;mx.drawImage(T,0,0)}"),
("const pa=strokes.filter(s=>s.m==='paint'||s.m==='erasePaint');","const pa=strokes.filter(s=>s.m==='paint'||s.m==='erasePaint'||s.m==='selFill');"),
("for(const s of pa){tx.clearRect(0,0,W,H);path(tx,s,W,H,s.m==='paint'?s.col:'#000000');",
"for(const s of pa){tx.clearRect(0,0,W,H);tx.globalCompositeOperation='source-over';if(s.m==='selFill'&&s.sel&&selFn){tx.drawImage(selFn(s.sel,W,H),0,0);tx.globalCompositeOperation='source-in';tx.fillStyle=s.col;tx.fillRect(0,0,W,H);tx.globalCompositeOperation='source-over'}else path(tx,s,W,H,s.m==='paint'||s.m==='selFill'?s.col:'#000000');"),
("px.globalCompositeOperation=s.m==='paint'?'source-over':'destination-out';","px.globalCompositeOperation=s.m==='erasePaint'?'destination-out':'source-over';"),
("x.save();x.globalCompositeOperation='source-over';x.drawImage(P,0,0);x.restore()}}","x.save();x.globalCompositeOperation=(vis.pbl||'source-over') as GlobalCompositeOperation;x.globalAlpha=vis.pop??1;x.drawImage(P,0,0);x.restore()}}"),
])
