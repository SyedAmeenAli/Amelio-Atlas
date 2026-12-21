import re
def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:50],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
sub('src/pages/Effects.tsx',[
("import {EXTRA_BUTTONS,EXTRA_TRANS,XSTYLE} from './effectsExtra';","import {EXTRA_BUTTONS,EXTRA_TRANS,XSTYLE} from './effectsExtra';\nimport {EXTRA_P4,P4STYLE} from './effectsP4';"),
("r:(p:P)=>ReactNode;live?:boolean};","r:(p:P)=>ReactNode;live?:boolean;tall?:boolean};"),
("D.push(...EXTRA_BUTTONS,...EXTRA_TRANS);","const N0=D.length;\nD.push(...EXTRA_BUTTONS,...EXTRA_TRANS);\nconst N1=D.length;\nD.push(...EXTRA_P4);\nconst GROUPS=['',...Array.from(new Set(D.map(d=>d.group)))];"),
("<div className=\"st\" style={{['--stage' as any]:d.group==='Transitions'?'#fbf8f2':undefined}}>","<div className=\"st\" style={{['--stage' as any]:d.group==='Transitions'?'#fbf8f2':undefined,minHeight:d.tall?270:undefined}}>"),
("<style>{XSTYLE}</style>","<style>{XSTYLE+P4STYLE}</style>"),
("Live buttons, transitions and type","Live buttons, transitions, cards, navigation and more"),
("{['','Buttons','Transitions','Text'].map(x=>","{GROUPS.map(x=>"),
("{D.filter(d=>d.group==='Buttons').length} buttons, {D.filter(d=>d.group==='Transitions').length} transitions and {D.filter(d=>d.group==='Text').length} text effects, each with its own mechanic.","The original set is {N1} demos (67 buttons, 43 transitions, 4 text effects) and Phase 4 added {D.length-N1} more across cards, navigation, footers, loaders, hairlines, materials, 3D and text; each has its own mechanic. The 3D demos are Canvas 2D, not WebGL. The spectral orb is original and the microphone is used only if you press its button and allow it. No “Venom button” is included because no verified reference for it was found."),
])
sub('src/lib/effectMeta.ts',[
("if(d.group==='Buttons')location.push('Button');if(d.group==='Transitions')location.push('Page transition');",
"if(d.group==='Buttons')location.push('Button');if(d.group==='Transitions')location.push('Page transition');\n const GL:Record<string,string>={Cards:'Card',Navigation:'Navigation',Footers:'Footer',Loaders:'Loading',Hairlines:'Section / divider',Materials:'Background / material','3D & generative':'Background / hero'};\n if(GL[d.group])location.push(GL[d.group]);"),
("if(has(t,'3d','perspective','webgl'))device.push('3D / WebGL');","if(has(t,'3d','perspective','webgl')||d.group==='3D & generative')device.push('3D / WebGL');\n if(d.group==='Navigation'||d.group==='Footers')device.push('Mobile phone','Tablet');"),
("if(!impl.length)impl.push('CSS');","if(has(t,'canvas 2d','canvas.','getcontext'))impl.push('Canvas 2D');\n if(!impl.length)impl.push('CSS');"),
("has(t,'blur(','filter','tile grid','particle','burst','marquee','backdrop')?'Medium'","has(t,'blur(','filter','tile grid','particle','burst','marquee','backdrop','canvas 2d','requestanimationframe')?'Medium'"),
])
