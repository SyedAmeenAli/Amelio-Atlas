def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
# uiKit theme
sub('src/lib/uiKit.ts',[
("export type Theme={mode:'light'|'dark';acc:string;r:number;dens:'compact'|'comfortable'|'spacious';fh:string;fb:string};","export type Theme={mode:'light'|'dark';acc:string;r:number;dens:'compact'|'comfortable'|'spacious';fh:string;fb:string;pal?:{name:string;bg:string;sf:string;ink:string;mu:string;ln:string;bd:string;ac:string;ok:string;bad:string}};"),
("return `--bg:${d?'#14130F':'#F6F2EA'};--sf:${d?'#1F1E19':'#FFFFFF'};--ink:${d?'#F3EEE4':'#191817'};--mu:${d?'#B2ACA0':'#5B574F'};--ln:${d?'#36342D':'#E0D9CB'};--bd:${d?'#948E80':'#7E786C'};--ac:${t.acc};--ai:${pick(t.acc)};--ok:${d?'#4CC38A':'#1B7F4B'};--bad:${d?'#FF8A7A':'#B42318'};",
 "const P=t.pal;return `--bg:${P?P.bg:d?'#14130F':'#F6F2EA'};--sf:${P?P.sf:d?'#1F1E19':'#FFFFFF'};--ink:${P?P.ink:d?'#F3EEE4':'#191817'};--mu:${P?P.mu:d?'#B2ACA0':'#5B574F'};--ln:${P?P.ln:d?'#36342D':'#E0D9CB'};--bd:${P?P.bd:d?'#948E80':'#7E786C'};--ac:${t.acc};--ai:${pick(t.acc)};--ok:${P?P.ok:d?'#4CC38A':'#1B7F4B'};--bad:${P?P.bad:d?'#FF8A7A':'#B42318'};"),
])
MODEROW_OLD="onClick={()=>setTheme({mode:m})}>{m}</button>)}</div>"
MODEROW_NEW="onClick={()=>setTheme(switchMode(th.pal,m))}>{m}</button>)}</div><ThemePalette th={th} setTheme={setTheme}/>"
for f in ('src/pages/UIBuilder.tsx','src/pages/WebsiteBuilder.tsx'):
    sub(f,[(MODEROW_OLD,MODEROW_NEW),("import {takeIntent} from '../lib/startIntent';","import {takeIntent} from '../lib/startIntent';import {ThemePalette} from '../components/PaletteApply';import {switchMode} from '../lib/activePalette';")])
# poster
sub('src/pages/Poster.tsx',[
("import {takeIntent} from '../lib/startIntent';","import {takeIntent} from '../lib/startIntent';import {useActive,posterPal} from '../lib/activePalette';"),
("const pal=PALS[palName];","const act=useActive();const PA:Record<string,{bg:string;ink:string;acc:string;alt:string}>=act?{...PALS,['Active: '+act.name]:posterPal(act),...(act.dark?{['Active (dark): '+act.name]:posterPal(act,'dark')}:{})}:PALS;const pal=PA[palName]||PALS['AMELIO ivory'];const applied=useRef<{bg:string;ink:string;acc:string;alt:string}|null>(null);\n const recolour=()=>{const map=new Map<string,string>();const addMap=(f:{bg:string;ink:string;acc:string;alt:string})=>{(['bg','ink','acc','alt'] as const).forEach(k=>{const c=f[k].toLowerCase();if(!map.has(c))map.set(c,pal[k])})};Object.values(PA).forEach(addMap);if(applied.current)addMap(applied.current);let n=0;const m=(c:string)=>{const r=map.get(c.toLowerCase());if(r&&r.toLowerCase()!==c.toLowerCase()){n++;return r}return c};const pages=doc.pages.map(p=>({...p,bg:{...p.bg,c1:m(p.bg.c1),c2:m(p.bg.c2)},objs:p.objs.map(o=>({...o,fill:m(o.fill),stroke:m(o.stroke)}))}));applied.current=pal;commit({...doc,pages});setMsg(n?`Recoloured ${n} colour${n===1?'':'s'} to ${palName}. Colours that were not from a palette (white, black, photos) were left alone. Undo with Ctrl+Z.`:'Nothing to recolour: no colours from a known palette were found on these pages.')};"),
("{Object.keys(PALS).map(p=><option key={p}>{p}</option>)}</select></label>","{Object.keys(PA).map(p=><option key={p}>{p}</option>)}</select></label>\n     <button className=\"chip\" onClick={recolour}>Recolour pages to this palette</button>"),
])
# logo
sub('src/pages/LogoLab.tsx',[
("export default function LogoLab(){","export default function LogoLab(){\n const act=useActive();const PX=act?[act.light[4],act.light[2],act.light[0],act.light[5],act.light[1],act.light[6]]:PAL;"),
("{fill:PAL[objs.length%PAL.length]}","{fill:PX[objs.length%PX.length]}"),
("const c=[PAL[(i)%PAL.length],PAL[(i+1)%PAL.length],PAL[(i+2)%PAL.length]];","const c=[PX[(i)%PX.length],PX[(i+1)%PX.length],PX[(i+2)%PX.length]];"),
("onChange={e=>upd(S.id,{stroke:e.target.value,sw:S.sw||8})}/></label></div>","onChange={e=>upd(S.id,{stroke:e.target.value,sw:S.sw||8})}/></label></div><Swatches label=\"Fill from palette\" onPick={c=>upd(S.id,{fill:c})}/>"),
("<label className=\"f\">Canvas colour<input type=\"color\" value={bg} onChange={e=>setBg(e.target.value)}/></label>","<label className=\"f\">Canvas colour<input type=\"color\" value={bg} onChange={e=>setBg(e.target.value)}/></label><Swatches label=\"Canvas from palette\" onPick={setBg}/>"),
("import {takeIntent} from '../lib/startIntent';","import {takeIntent} from '../lib/startIntent';import {useActive} from '../lib/activePalette';import {Swatches} from '../components/PaletteApply';"),
])
# image studio
sub('src/pages/ImageStudio.tsx',[
("import {takeIntent} from '../lib/startIntent';","import {takeIntent} from '../lib/startIntent';import {useActive} from '../lib/activePalette';import {Strip,Swatches} from '../components/PaletteApply';"),
(" const set=(p:Partial<S>)=>setS(x=>({...x,...p}));"," const act=useActive();\n const set=(p:Partial<S>)=>setS(x=>({...x,...p}));"),
("    <div className=\"card\"><b>Presets</b>","""    {act&&<div className="card" style={{display:'grid',gap:6}} data-palette-apply><b>Colour lab palette</b><div className="row" style={{gap:8}}><Strip a={act} mode="light"/><span className="note">{act.name}</span></div>
     <div className="row" style={{gap:6}}><button className="chip" onClick={()=>set({duo:true,d1:act.light[2],d2:act.light[0],duoK:100})} title="Shadows take the text colour, highlights take the background colour">Duotone from palette</button><button className="chip" onClick={()=>set({wash:true,wcol:act.light[4],wgrad:false})} title="A flat wash in the accent colour">Accent colour wash</button><button className="chip" onClick={()=>set({wash:true,wgrad:true,wcol:act.light[4],wcol2:act.light[5]})}>Accent gradient wash</button><button className="chip" onClick={()=>set({tcol:act.light[0]})}>Text in background colour</button><button className="chip" onClick={()=>set({tcol:act.light[2]})}>Text in text colour</button></div>
     <Swatches label="Brush" onPick={c=>setBcol(c)}/><Swatches label="Fill" onPick={c=>setFcol(c)}/></div>}
    <div className="card"><b>Presets</b>"""),
])
# colour lab
sub('src/pages/Colour.tsx',[
("import {PREVIEWS} from '../components/ColourPreviews';","import {PREVIEWS} from '../components/ColourPreviews';import {setActive,useActive} from '../lib/activePalette';"),
(" const D=auto?darken(light):dk;"," const act=useActive();const D=auto?darken(light):dk;"),
("<button className=\"btn\" onClick={save}>Save palette</button>","<button className=\"btn\" onClick={save}>Save palette</button><button className=\"btn\" onClick={()=>{setActive({name,light,dark:D});setMsg(`\"${name}\" is now the active palette. Open the poster, UI builder, website builder, logo lab or image studio and press Apply there.`)}}>Use in other tools</button>{act&&<span className=\"note\">Active: {act.name} <button className=\"chip\" onClick={()=>setActive(null)}>Clear</button></span>}"),
])
