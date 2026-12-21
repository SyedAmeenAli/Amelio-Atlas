import re
p='src/components/GalleryCanvas.tsx';s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]);s=s.replace(a,b)
rep("export type CItem={id:string;src:string;title:string;creator:string;license:string;thumb:string;ratio:number};","export type CItem={id:string;src:string;title:string;creator:string;license:string;thumb:string;ratio:number;cat?:string};")
# cluster logic
i=s.index("const CL=[['book'");j=s.index("const rd=()")
s=s[:i]+r'''// Clusters ("islands"): book pages are grouped by the topic in their title; other sources by their gallery category.
const BK:[string,string,RegExp][]=[['b:brand','AMELIO encyclopedia · Branding & identity',/brand|logo|identity/i],['b:type','AMELIO encyclopedia · Typography',/typ|font|letter|serif/i],['b:poster','AMELIO encyclopedia · Posters & editorial',/poster|print|editorial|layout|book/i],['b:ui','AMELIO encyclopedia · UI & web',/\bui\b|interface|web|site|hero|screen|app/i],['b:colour','AMELIO encyclopedia · Colour',/colou?r|palette|gradient/i],['b:motion','AMELIO encyclopedia · Motion, 3D & effects',/motion|anim|3d|effect|spatial|shader/i]];
const OL:Record<string,string>={posters:'Posters',branding:'Branding & logos',type:'Typography',ui:'App & web UI',photo:'Photography',illus:'Illustration',texture:'Textures & patterns',architecture:'Architecture & material'};
const keyOf=(c:CItem)=>c.src==='book'?(BK.find(b=>b[2].test(c.title))?.[0]||'b:rules'):'o:'+(c.cat||'misc');
const labelOf=(k:string)=>k==='b:rules'?'AMELIO encyclopedia · Design rules & principles':BK.find(b=>b[0]===k)?.[1]||'Openly licensed · '+(OL[k.slice(2)]||k.slice(2));
const CK='atlas.canvas.cam',ISL=3600;
'''+s[j:]
rep("const used=useMemo(()=>[...new Set(items.map(clusterOf))].sort(),[items]);\n","")
# placement
i=s.index(" const pl=useMemo(");j=s.index(" const fit=useCallback")
s=s[:i]+r''' // World model: islands are placed in 2D by masonry of islands (3 columns of islands), each island has a lead image spanning two columns and supporting images.
 // There is no world rectangle: nothing here limits the camera. `bb` is only the bounds of the loaded references (used by Fit and the minimap).
 const lay=useMemo(()=>{const m=new Map<string,Pl>();const groups=new Map<string,CItem[]>();for(const it of items){const k=keyOf(it);(groups.get(k)||groups.set(k,[]).get(k)!).push(it)}
  const keys=[...groups.keys()].sort((a,b)=>(a[0]==='b'?0:1)-(b[0]==='b'?0:1)||groups.get(b)!.length-groups.get(a)!.length);
  const IC=3,IW=IC*(CW+G)-G+CW*.2,GX=300,GY=300;const colH=[0,0,0];const heads:{k:string;x:number;y:number;w:number;n:number}[]=[];let first:{x:number;y:number;w:number;h:number}|null=null;
  keys.forEach((k,ki)=>{const list=groups.get(k)!;let b=0;for(let i=1;i<IC;i++)if(colH[i]<colH[b])b=i;if(ki<IC){b=ki}
   const ox=b*(IW+GX)+(ki%2?90:0),oy=colH[b];const hs=[HEAD,HEAD,HEAD,HEAD];let top=HEAD,ih=HEAD;
   list.forEach((it,i)=>{const o=pos[it.id];let w=CW,h:number,x:number,y:number;
    if(i===0){w=CW*2+G;h=Math.min(w/clamp(it.ratio,.45,2.4),CW*2.1);x=0;y=HEAD;hs[0]=hs[1]=HEAD+h+G;}
    else{const wide=it.ratio>1.5&&hash(it.id)>.4;w=wide?CW*1.4:CW;h=w/clamp(it.ratio,.45,2.4);let c=1;for(let q=0;q<4;q++)if(hs[q]<hs[c])c=q;if(i===1)c=2;x=c*(CW+G)-(c===3?CW*.0:0);y=hs[c];hs[c]+=h+G;if(wide&&c<3)hs[c+1]=Math.max(hs[c+1],y+h+G)}
    m.set(it.id,{x:ox+x+(o?o[0]:0),y:oy+y+(o?o[1]:0),w,h,cl:ki});ih=Math.max(ih,y+h)});
   heads.push({k,x:ox,y:oy,w:IW,n:list.length});colH[b]=oy+ih+GY;if(!first)first={x:ox,y:oy,w:IW,h:ih}});
  return{pl:m,heads,first}},[items,pos]);
 const pl=lay.pl;
 const bb=useMemo(()=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pl.forEach(p=>{x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x+p.w);y1=Math.max(y1,p.y+p.h)});if(x0>x1)return{x0:0,y0:0,x1:1,y1:1};return{x0,y0:y0-HEAD,x1,y1}},[pl]);
'''+s[j:]
# fit + initial camera
i=s.index(" const fit=useCallback");j=s.index(" const zoomAt=")
s=s[:i]+r''' const fit=useCallback(()=>{const W=size.w,H=size.h;const pw=bb.x1-bb.x0+160,ph=bb.y1-bb.y0+160;const k=clamp(Math.min(W/pw,H/ph),.15,1);setV({k,x:(W-(bb.x1-bb.x0)*k)/2-bb.x0*k,y:(H-(bb.y1-bb.y0)*k)/2-bb.y0*k})},[bb,size]);
 // Deliberate first camera (not fit-to-content): about 65% zoom, starting a little inside the first island so its lead image and the next island are both visible.
 const initCam=useCallback(()=>{const f=lay.first;const k=size.w<700?.5:.65;const fx=f?f.x:0,fy=f?f.y:0;return{k,x:Math.round(60-fx*k),y:Math.round(40-fy*k)}},[lay,size.w]);
 useEffect(()=>{if(!fitted.current&&items.length>=8&&size.w>100){fitted.current=true;let c=null as null|{x:number;y:number;k:number};try{c=JSON.parse(localStorage.getItem(CK)||'null')}catch{}setV(c&&isFinite(c.x+c.y+c.k)?c:initCam())}},[items.length,size.w,initCam]);
 useEffect(()=>{const t=setTimeout(()=>{if(fitted.current)try{localStorage.setItem(CK,JSON.stringify(v))}catch{}},400);return()=>clearTimeout(t)},[v]);
'''+s[j:]
rep("reset:()=>setV({x:40,y:24,k:1})","reset:()=>setV(initCam())")
# minimap
i=s.index(" // minimap");j=s.index(" const lod=")
s=s[:i]+r''' // minimap: a local window over the loaded references UNION the current viewport, so the view can leave the loaded content and the map re-centres. It draws no frame for a world edge.
 const mmWin=()=>{const vx0=-v.x/v.k,vy0=-v.y/v.k,vx1=vx0+size.w/v.k,vy1=vy0+size.h/v.k;const x0=Math.min(bb.x0,vx0),y0=Math.min(bb.y0,vy0),x1=Math.max(bb.x1,vx1),y1=Math.max(bb.y1,vy1);const px=(x1-x0)*.06,py=(y1-y0)*.06;return{x0:x0-px,y0:y0-py,x1:x1+px,y1:y1+py,vx0,vy0,vx1,vy1}};
 useEffect(()=>{const c=mini.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;const W=c.width,H=c.height;ctx.clearRect(0,0,W,H);const w=mmWin();const ww=w.x1-w.x0,wh=w.y1-w.y0,s=Math.min(W/ww,H/wh);const ox=(W-ww*s)/2,oy=(H-wh*s)/2;
  ctx.fillStyle='#37332E';ctx.globalAlpha=.55;pl.forEach(p=>ctx.fillRect(ox+(p.x-w.x0)*s,oy+(p.y-w.y0)*s,Math.max(1.5,p.w*s),Math.max(1.5,p.h*s)));ctx.globalAlpha=1;
  ctx.strokeStyle='#F04E18';ctx.lineWidth=1.5;ctx.strokeRect(ox+(w.vx0-w.x0)*s,oy+(w.vy0-w.y0)*s,Math.max(3,(w.vx1-w.vx0)*s),Math.max(3,(w.vy1-w.vy0)*s))},[pl,v,size,bb,mm,mmBig]);
 const mmDrag=useRef(false);
 const jump=(e:React.PointerEvent<HTMLCanvasElement>)=>{const c=e.currentTarget,r=c.getBoundingClientRect();const W=c.width,H=c.height;const w=mmWin();const ww=w.x1-w.x0,wh=w.y1-w.y0,s=Math.min(W/ww,H/wh);const ox=(W-ww*s)/2,oy=(H-wh*s)/2;const mx=(e.clientX-r.left)*(W/r.width),my=(e.clientY-r.top)*(H/r.height);const wx=(mx-ox)/s+w.x0,wy=(my-oy)/s+w.y0;setV(o=>({...o,x:size.w/2-wx*o.k,y:size.h/2-wy*o.k}))};
'''+s[j:]
rep("onClick={jump} aria-label=\"Minimap: click to move the view\"","onPointerDown={e=>{mmDrag.current=true;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}jump(e)}} onPointerMove={e=>{if(mmDrag.current)jump(e)}} onPointerUp={()=>{mmDrag.current=false}} onPointerCancel={()=>{mmDrag.current=false}} aria-label=\"Minimap of loaded references: click or drag to move the view\"")
# headings
a=s[s.index("{used.map((c,i)=><div key={c} className=\"gcv-h\""):]
a=a[:a.index("</div>)}")+len("</div>)}")]
s=s.replace(a,"{lay.heads.map(h=><div key={h.k} className=\"gcv-h\" style={{left:h.x,top:h.y,width:h.w}}><span className=\"kicker\">{labelOf(h.k)} · {h.n}</span></div>)}")
# remove used refs
s=s.replace("const clusterOf=(c:CItem)=>c.src==='book'?0:1;\n","")
open(p,'w',encoding='utf8').write(s)
c=open('src/gallery.css',encoding='utf8').read()
c=c.replace(".gcv-hint i{font:italic 400 15px/1.2 'Instrument Serif',serif}",".gcv-hint i{font:400 14px/1.2 'DM Sans',sans-serif;font-style:normal}")
open('src/gallery.css','w',encoding='utf8').write(c)
