def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
I='src/pages/ImageStudio.tsx'
sub(I,[
("import {takeIntent} from '../lib/startIntent';","import {takeIntent} from '../lib/startIntent';import {clarity,dehaze,denoise} from '../lib/denoise';"),
("shp:number;shr:number;sht:number","shp:number;shr:number;sht:number;cla:number;dhz:number;nrl:number;nrc:number"),
("shp:0,shr:1,sht:0};","shp:0,shr:1,sht:0,cla:0,dhz:0,nrl:0,nrc:0};"),
("if(tone||st.shp||lut||","if(tone||st.cla||st.dhz||st.nrl||st.nrc||st.shp||lut||"),
("   const dd=id.data;\n   if(tone)applyTone(dd,st);","   const dd=id.data;\n   if(st.nrl||st.nrc)denoise(dd,W,H,st.nrl,st.nrc);\n   if(tone)applyTone(dd,st);"),
("   if(st.shp)unsharp(dd,W,H,st.shp,st.shr*W/1000,st.sht);","   if(st.dhz)dehaze(dd,W,H,st.dhz);\n   if(st.cla)clarity(dd,W,H,st.cla);\n   if(st.shp)unsharp(dd,W,H,st.shp,st.shr*W/1000,st.sht);"),
("shp:'Sharpen amount',","shp:'Sharpen amount',cla:'Clarity',dhz:'Dehaze',nrl:'Noise reduction (brightness)',nrc:'Noise reduction (colour)',"),
("     <div className=\"row\"><button className=\"chip\" onClick={()=>set({ex:0,hl:0,sh:0,wh:0,bk:0,tmp:0,tnt:0,vib:0,shp:0,shr:1,sht:0})}>Reset these</button></div></div>",
 "     {R('Clarity (local contrast; negative softens)','cla',-100,100)}{R('Dehaze (negative adds haze)','dhz',-100,100)}{R('Noise reduction: brightness grain','nrl',0,100)}{R('Noise reduction: colour speckle','nrc',0,100)}\n     <div className=\"note\">Noise reduction runs first, then tone, then dehaze, clarity and sharpen. Strong settings on a large photo can take a few seconds. Heavy noise reduction smooths fine detail.</div>\n     <div className=\"row\"><button className=\"chip\" onClick={()=>set({ex:0,hl:0,sh:0,wh:0,bk:0,tmp:0,tnt:0,vib:0,shp:0,shr:1,sht:0,cla:0,dhz:0,nrl:0,nrc:0})}>Reset these</button></div></div>"),
# layer handles
("const ldr=useRef<{id:string;x:number;y:number;sx:number;sy:number}|null>(null)","const ldr=useRef<{id:string;x:number;y:number;sx:number;sy:number;m?:'size'|'rot';w0?:number;d0?:number}|null>(null)"),
("  if(tool==='layer'){const p=pt(e);const h=hitL(p);if(h){",
 "  if(tool==='layer'){const p=pt(e);const c0=cv.current!;const Wc=c0.width,Hc=c0.height;const ls0=layers.find(l=>l.id===lsel);if(ls0&&ls0.kind==='img'&&ls0.vis&&!ls0.lock){const cs=corners(ls0,Wc,Hc);const px=p[0]*Wc,py=p[1]*Hc;const tol=Math.max(14,Wc*.03);const cx=ls0.x*Wc,cy=ls0.y*Hc;const hit=cs.findIndex(([a,b])=>Math.hypot(a-px,b-py)<tol);const th=(ls0.rot-90)*Math.PI/180;const rd=Math.hypot(cs[0][0]-cs[3][0],cs[0][1]-cs[3][1])/2+Wc*.06;const rx=cx+Math.cos(th)*rd*0+(((cs[0][0]+cs[1][0])/2)-cx)*(1+Wc*.06/Math.max(1,Math.hypot(((cs[0][0]+cs[1][0])/2)-cx,((cs[0][1]+cs[1][1])/2)-cy))),ry=cy+(((cs[0][1]+cs[1][1])/2)-cy)*(1+Wc*.06/Math.max(1,Math.hypot(((cs[0][0]+cs[1][0])/2)-cx,((cs[0][1]+cs[1][1])/2)-cy)));\n   if(Math.hypot(rx-px,ry-py)<tol){ldr.current={id:ls0.id,x:ls0.x,y:ls0.y,sx:p[0],sy:p[1],m:'rot'};return}\n   if(hit>=0){ldr.current={id:ls0.id,x:ls0.x,y:ls0.y,sx:p[0],sy:p[1],m:'size',w0:ls0.w,d0:Math.hypot(px-cx,py-cy)||1};return}}\n   const h=hitL(p);if(h){"),
("const pmove=(e:React.PointerEvent)=>{if(ldr.current){const p=pt(e);const d=ldr.current;setLayers(a=>a.map(l=>l.id===d.id?{...l,x:d.x+p[0]-d.sx,y:d.y+p[1]-d.sy}:l));return}",
 "const pmove=(e:React.PointerEvent)=>{if(ldr.current){const p=pt(e);const d=ldr.current;if(d.m){const c0=cv.current!;const Wc=c0.width,Hc=c0.height;const px=p[0]*Wc,py=p[1]*Hc,cx=d.x*Wc,cy=d.y*Hc;if(d.m==='size'){const k=Math.hypot(px-cx,py-cy)/(d.d0||1);setLayers(a=>a.map(l=>l.id===d.id?{...l,w:Math.min(3,Math.max(.03,(d.w0||l.w)*k))}:l))}else{let ang=Math.atan2(py-cy,px-cx)*180/Math.PI+90;if(e.shiftKey)ang=Math.round(ang/15)*15;ang=((ang%360)+360)%360;setLayers(a=>a.map(l=>l.id===d.id?{...l,rot:Math.round(ang*10)/10}:l))}return}setLayers(a=>a.map(l=>l.id===d.id?{...l,x:d.x+p[0]-d.sx,y:d.y+p[1]-d.sy}:l));return}"),
("x.strokeStyle='#C8321E';x.lineDashOffset=7;x.stroke();x.restore()}",
 "x.strokeStyle='#C8321E';x.lineDashOffset=7;x.stroke();x.setLineDash([]);if(!lsx.lock){const hs=Math.max(8,W*.014);cs.forEach(([a,b])=>{x.fillStyle='#fff';x.strokeStyle='#C8321E';x.lineWidth=Math.max(2,W/400);x.fillRect(a-hs/2,b-hs/2,hs,hs);x.strokeRect(a-hs/2,b-hs/2,hs,hs)});const cx=lsx.x*W,cy=lsx.y*H,mx=(cs[0][0]+cs[1][0])/2,my=(cs[0][1]+cs[1][1])/2;const L=Math.max(1,Math.hypot(mx-cx,my-cy));const k=1+W*.06/L;const hx2=cx+(mx-cx)*k,hy2=cy+(my-cy)*k;x.beginPath();x.moveTo(mx,my);x.lineTo(hx2,hy2);x.strokeStyle='#C8321E';x.stroke();x.beginPath();x.arc(hx2,hy2,hs*.6,0,7);x.fillStyle='#fff';x.fill();x.stroke()}x.restore()}"),
])
