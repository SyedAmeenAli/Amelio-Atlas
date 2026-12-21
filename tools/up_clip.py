def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:80],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
sub('src/lib/imageLayers.ts',[
("pos:'below'|'above';mask:Sel|null;","pos:'below'|'above';clip?:boolean;mask:Sel|null;"),
("export function corners(","""// Clipping: draw layer l only where `target` already has pixels (its alpha), blending inside that shape.
export function drawClipped(target:HTMLCanvasElement,l:IL,img:HTMLImageElement|null,selFn:(s:Sel,W:number,H:number)=>HTMLCanvasElement,adjFn:(g:CanvasRenderingContext2D,base:HTMLCanvasElement,adj:any,op:number,mask:Sel|null,selFn:(s:Sel,W:number,H:number)=>HTMLCanvasElement)=>void){
 const W=target.width,H=target.height,x=target.getContext('2d')!;
 if(l.kind==='adj'){if(l.adj){x.save();x.globalCompositeOperation='source-atop';adjFn(x,target,l.adj,l.op,l.mask,selFn);x.restore()}return}
 const tl=mk(W,H),tg=tl.getContext('2d')!;drawLayer(tg,{...l,bl:'source-over',op:100,clip:false},img,W,H,selFn);
 tg.globalCompositeOperation='destination-in';tg.drawImage(target,0,0);
 x.save();x.globalCompositeOperation=l.bl as GlobalCompositeOperation;x.globalAlpha=l.op/100;x.drawImage(tl,0,0);x.restore()}
export function corners("""),
])
S='src/pages/ImageStudio.tsx'
sub(S,[
("const dl=(l:IL)=>{if(l.kind==='adj'){if(l.pos==='above'&&l.adj)drawAdj(g,t,l.adj,l.op,l.mask,selFn);return}drawLayer(g,l,limgs.current.get(l.id)||null,W,H,selFn)};vl.filter(l=>l.pos==='below').forEach(dl);g.drawImage(c,0,0);vl.filter(l=>l.pos==='above').forEach(dl);",
 "const dl=(l:IL)=>{if(l.kind==='adj'){if(l.pos==='above'&&l.adj)drawAdj(g,t,l.adj,l.op,l.mask,selFn);return}drawLayer(g,l,limgs.current.get(l.id)||null,W,H,selFn)};const im=(l:IL)=>limgs.current.get(l.id)||null;const run=(list:IL[])=>{let i=0;while(i<list.length){const l=list[i];if(l.clip){drawClipped(t,l,im(l),selFn,drawAdj);i++;continue}let j=i+1;const cl:IL[]=[];while(j<list.length&&list[j].clip){cl.push(list[j]);j++}if(!cl.length||l.kind==='adj'){dl(l);i++;continue}const T=document.createElement('canvas');T.width=W;T.height=H;drawLayer(T.getContext('2d')!,{...l,bl:'source-over',op:100},im(l),W,H,selFn);cl.forEach(q=>drawClipped(T,q,im(q),selFn,drawAdj));g.save();g.globalCompositeOperation=l.bl as GlobalCompositeOperation;g.globalAlpha=l.op/100;g.drawImage(T,0,0);g.restore();i=j}};run(vl.filter(l=>l.pos==='below'));g.drawImage(c,0,0);run(vl.filter(l=>l.pos==='above'));"),
("{l.pos==='below'?'behind':'above'}{l.mask?","{l.clip?'clipped · ':''}{l.pos==='below'?'behind':'above'}{l.mask?"),
("""      <div className="row">{ls.kind!=='adj'&&<label className="chip"><input type="checkbox" checked={ls.lock}""","""      <label className="chip" style={{justifySelf:'start'}}><input type="checkbox" aria-label="Clip to the layer below" checked={!!ls.clip} onChange={e=>upL({clip:e.target.checked})}/> Clip to the layer below</label><div className="hint">Shows this layer only where the layer beneath it has pixels (a clipping group). With nothing clippable beneath in its stack, it clips to the photo and anything behind it.</div>
      <div className="row">{ls.kind!=='adj'&&<label className="chip"><input type="checkbox" checked={ls.lock}"""),
])
