def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
sub('src/lib/tone.ts',[
("gain[i]=i<2?(f[i]*255>=1?f[i]*255/Math.max(1,i):1):f[i]*255/i;","gain[i]=i===0?1:f[i]*255/i;"),
("r*=k;g*=k;b*=k;if(i<2&&false)continue}","r*=k;g*=k;b*=k}"),
("const amt=v*(1-sat)*(v>0?1:1);","const amt=v*(1-sat);"),
])
P='src/pages/ImageStudio.tsx'
sub(P,[
("import CurveEditor","import {applyTone,toneOn,unsharp} from '../lib/tone';import CurveEditor"),
("cur:Curves};","cur:Curves;ex:number;hl:number;sh:number;wh:number;bk:number;tmp:number;tnt:number;vib:number;shp:number;shr:number;sht:number};"),
("low:255,cur:{}};","low:255,cur:{},ex:0,hl:0,sh:0,wh:0,bk:0,tmp:0,tnt:0,vib:0,shp:0,shr:1,sht:0};"),
("  if(lut||st.duo||","  const tone=toneOn(st);\n  if(tone||st.shp||lut||st.duo||"),
("   if(lut)for(let i=0;i<dd.length;i+=4){dd[i]=lut[0][dd[i]];dd[i+1]=lut[1][dd[i+1]];dd[i+2]=lut[2][dd[i+2]]}\n",
"   if(tone)applyTone(dd,st);\n   if(lut)for(let i=0;i<dd.length;i+=4){dd[i]=lut[0][Math.min(255,Math.max(0,Math.round(dd[i])))];dd[i+1]=lut[1][Math.min(255,Math.max(0,Math.round(dd[i+1])))];dd[i+2]=lut[2][Math.min(255,Math.max(0,Math.round(dd[i+2])))]}\n   if(st.shp)unsharp(dd,W,H,st.shp,st.shr*W/1000,st.sht);\n"),
("lob:'Levels output black',","ex:'Exposure',hl:'Highlights',sh:'Shadows',wh:'Whites',bk:'Blacks',tmp:'Temperature',tnt:'Tint',vib:'Vibrance',shp:'Sharpen amount',shr:'Sharpen radius',sht:'Sharpen threshold',lob:'Levels output black',"),
("{R('Sepia','sepia',0,100)}<div className=\"row\">","{R('Sepia','sepia',0,100)}{R('Exposure (stops)','ex',-2,2,.05)}{R('Highlights','hl',-100,100)}{R('Shadows','sh',-100,100)}{R('Sharpen','shp',0,200)}<div className=\"row\">"),
("    <div data-adv className=\"card\" style={{display:'grid',gap:8}}><b>Levels & curves</b>",
"""    <div data-adv className="card" style={{display:'grid',gap:8}}><b>Light, colour balance & detail</b><p className="hint" style={{margin:0}}>Highlights and Shadows change only the bright or dark parts and keep the colours; Whites and Blacks move the end points. Sharpen adds edge contrast (brightness only, so no coloured fringes).</p>
     {R('Whites','wh',-100,100)}{R('Blacks','bk',-100,100)}{R('Temperature (blue to orange)','tmp',-100,100)}{R('Tint (green to magenta)','tnt',-100,100)}{R('Vibrance (boosts dull colours most)','vib',-100,100)}
     {R('Sharpen radius (px at 1000 wide)','shr',.5,5,.1)}{R('Sharpen threshold (ignore noise)','sht',0,30)}
     <div className="row"><button className="chip" onClick={()=>set({ex:0,hl:0,sh:0,wh:0,bk:0,tmp:0,tnt:0,vib:0,shp:0,shr:1,sht:0})}>Reset these</button></div></div>
    <div data-adv className="card" style={{display:'grid',gap:8}}><b>Levels & curves</b>"""),
("New: levels and curves","New: exposure, highlights, shadows, whites, blacks, temperature, tint, vibrance and sharpen; levels and curves"),
])
