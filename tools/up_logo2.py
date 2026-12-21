def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
sub('src/lib/startConfigs.ts',[("['5','Triangle and name','A peak above the name']]","['5','Triangle and name','A peak above the name'],['6','Symbol','Two overlapping circles and a dot'],['7','Emblem','A badge: double ring, star and name'],['8','App icon','A rounded square with a gradient glyph'],['9','Gradient wordmark','Your name filled with a gradient']]")])
L='src/pages/LogoLab.tsx'
sub(L,[
("import {takeIntent} from '../lib/startIntent';","import {takeIntent} from '../lib/startIntent';import {toNodes} from '../lib/pencil';import {rasterize,pdf} from '../lib/pack';"),
("fs:number;fw:number;ls:number;nodes?:Nd[]","fs:number;fw:number;ls:number;g?:{type:'linear'|'radial';b:string;ang:number};nodes?:Nd[]"),
("const el=(o:O,fontFam?:string)=>{const t=","const gid=(o:O)=>'g'+o.id;\nconst el=(o:O,ff?:string)=>{const e=el0(o,o.g&&o.k!=='line'?{...o,fill:`url(#${gid(o)})`}:o);if(!o.g||o.k==='line')return e;const g=o.g;const r=(g.ang||0)*Math.PI/180,cx=Math.cos(r)/2,cy=Math.sin(r)/2;\n return <g key={o.id}><defs>{g.type==='radial'?<radialGradient id={gid(o)} cx=\"0.5\" cy=\"0.5\" r=\"0.5\"><stop offset=\"0\" stopColor={o.fill}/><stop offset=\"1\" stopColor={g.b}/></radialGradient>:<linearGradient id={gid(o)} x1={.5-cx} y1={.5-cy} x2={.5+cx} y2={.5+cy}><stop offset=\"0\" stopColor={o.fill}/><stop offset=\"1\" stopColor={g.b}/></linearGradient>}</defs>{e}</g>};\nconst el0=(o:O,p:O)=>{const orig=o;o=p;const t="),
])
