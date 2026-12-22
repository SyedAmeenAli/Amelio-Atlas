// Vector PDF writer for the SVG that AMELIO's own tools produce (Poster & social, Logo lab).
// Not a general SVG renderer: it handles the elements those tools emit and reports anything else in `warnings`.
// Text is converted to outlines with fontkit, so fonts are not embedded and the text is not selectable.
import {A} from './data';

type M=[number,number,number,number,number,number];
const I:M=[1,0,0,1,0,0];
const mul=(m:M,n:M):M=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const f=(n:number)=>{const s=(Math.round(n*1000)/1000).toString();return s==='-0'?'0':s};
export type VPage={svg:string;wPt:number;hPt:number;trim?:[number,number,number,number];bleed?:[number,number,number,number]};
export type VResult={blob:Blob;warnings:string[];pages:number};

// ---------- colour ----------
let cctx:CanvasRenderingContext2D|null=null;
function parseColour(c:string|null|undefined):{rgb:[number,number,number];a:number}|null{
 if(!c)return null;c=c.trim();if(!c||c==='none'||c==='transparent')return null;
 cctx=cctx||document.createElement('canvas').getContext('2d')!;cctx.fillStyle='#000';cctx.fillStyle=c;const v=cctx.fillStyle as string;
 if(v.startsWith('#')){const n=parseInt(v.slice(1),16);return{rgb:[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255],a:1}}
 const m=v.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(',').map(x=>parseFloat(x));return{rgb:[p[0]/255,p[1]/255,p[2]/255],a:p[3]===undefined?1:p[3]}}

// ---------- transforms ----------
function parseTransform(t:string|null):M{
 let m:M=I;if(!t)return m;const re=/(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
 for(const r of t.matchAll(re)){const a=r[2].split(/[\s,]+/).filter(Boolean).map(Number);let n:M=I;
  if(r[1]==='matrix')n=a as unknown as M;
  else if(r[1]==='translate')n=[1,0,0,1,a[0],a[1]||0];
  else if(r[1]==='scale')n=[a[0],0,0,a[1]??a[0],0,0];
  else if(r[1]==='rotate'){const t0=a[0]*Math.PI/180,c=Math.cos(t0),s=Math.sin(t0);n=[c,s,-s,c,0,0];if(a.length>=3){n=mul(mul([1,0,0,1,a[1],a[2]],n),[1,0,0,1,-a[1],-a[2]])}}
  else if(r[1]==='skewX')n=[1,0,Math.tan(a[0]*Math.PI/180),1,0,0];
  else if(r[1]==='skewY')n=[1,Math.tan(a[0]*Math.PI/180),0,1,0,0];
  m=mul(m,n)}
 return m}

// ---------- paths ----------
type Seg=['M',number,number]|['L',number,number]|['C',number,number,number,number,number,number]|['Z'];
const KAPPA=0.5522847498;
function arcToC(x1:number,y1:number,rx:number,ry:number,phi:number,fa:number,fs:number,x2:number,y2:number,out:Seg[]){
 if(rx===0||ry===0){out.push(['L',x2,y2]);return}
 rx=Math.abs(rx);ry=Math.abs(ry);const p=phi*Math.PI/180,cp=Math.cos(p),sp=Math.sin(p);
 const dx=(x1-x2)/2,dy=(y1-y2)/2,x1p=cp*dx+sp*dy,y1p=-sp*dx+cp*dy;
 const lam=x1p*x1p/(rx*rx)+y1p*y1p/(ry*ry);if(lam>1){const s=Math.sqrt(lam);rx*=s;ry*=s}
 const sign=fa===fs?-1:1;const nm=rx*rx*ry*ry-rx*rx*y1p*y1p-ry*ry*x1p*x1p;const den=rx*rx*y1p*y1p+ry*ry*x1p*x1p;
 const co=sign*Math.sqrt(Math.max(0,nm/den));const cxp=co*rx*y1p/ry,cyp=-co*ry*x1p/rx;
 const cx=cp*cxp-sp*cyp+(x1+x2)/2,cy=sp*cxp+cp*cyp+(y1+y2)/2;
 const ang=(ux:number,uy:number,vx:number,vy:number)=>Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy);
 const th1=ang(1,0,(x1p-cxp)/rx,(y1p-cyp)/ry);let dth=ang((x1p-cxp)/rx,(y1p-cyp)/ry,(-x1p-cxp)/rx,(-y1p-cyp)/ry);
 if(!fs&&dth>0)dth-=2*Math.PI;else if(fs&&dth<0)dth+=2*Math.PI;
 const n=Math.max(1,Math.ceil(Math.abs(dth)/(Math.PI/2)-1e-9));const d=dth/n;const k=4/3*Math.tan(d/4);
 let t=th1;for(let i=0;i<n;i++){const c1=Math.cos(t),s1=Math.sin(t),c2=Math.cos(t+d),s2=Math.sin(t+d);
  const pt=(x:number,y:number):[number,number]=>[cp*rx*x-sp*ry*y+cx,sp*rx*x+cp*ry*y+cy];
  const a=pt(c1-k*s1,s1+k*c1),b=pt(c2+k*s2,s2-k*c2),e=pt(c2,s2);out.push(['C',a[0],a[1],b[0],b[1],e[0],e[1]]);t+=d}}
export function parsePathD(d:string):Seg[]{
 const out:Seg[]=[];const re=/([MmLlHhVvCcSsQqTtAaZz])|(-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g;const tok:(string|number)[]=[];
 for(const r of d.matchAll(re))tok.push(r[1]?r[1]:parseFloat(r[2]));
 let i=0,cx=0,cy=0,sx=0,sy=0,cmd='',lc:[number,number]|null=null,lq:[number,number]|null=null;
 const nx=()=>tok[i++] as number;
 while(i<tok.length){if(typeof tok[i]==='string'){cmd=tok[i++] as string}else if(cmd==='M')cmd='L';else if(cmd==='m')cmd='l';
  const rel=cmd===cmd.toLowerCase();const C=cmd.toUpperCase();
  if(C==='Z'){out.push(['Z']);cx=sx;cy=sy;lc=lq=null;continue}
  if(C==='M'){let x=nx(),y=nx();if(rel){x+=cx;y+=cy}out.push(['M',x,y]);cx=sx=x;cy=sy=y;lc=lq=null}
  else if(C==='L'){let x=nx(),y=nx();if(rel){x+=cx;y+=cy}out.push(['L',x,y]);cx=x;cy=y;lc=lq=null}
  else if(C==='H'){let x=nx();if(rel)x+=cx;out.push(['L',x,cy]);cx=x;lc=lq=null}
  else if(C==='V'){let y=nx();if(rel)y+=cy;out.push(['L',cx,y]);cy=y;lc=lq=null}
  else if(C==='C'){let a=nx(),b=nx(),c=nx(),d2=nx(),x=nx(),y=nx();if(rel){a+=cx;b+=cy;c+=cx;d2+=cy;x+=cx;y+=cy}out.push(['C',a,b,c,d2,x,y]);lc=[c,d2];lq=null;cx=x;cy=y}
  else if(C==='S'){let c=nx(),d2=nx(),x=nx(),y=nx();if(rel){c+=cx;d2+=cy;x+=cx;y+=cy}const a:number=lc?2*cx-lc[0]:cx,b:number=lc?2*cy-lc[1]:cy;out.push(['C',a,b,c,d2,x,y]);lc=[c,d2];lq=null;cx=x;cy=y}
  else if(C==='Q'){let a=nx(),b=nx(),x=nx(),y=nx();if(rel){a+=cx;b+=cy;x+=cx;y+=cy}out.push(['C',cx+2/3*(a-cx),cy+2/3*(b-cy),x+2/3*(a-x),y+2/3*(b-y),x,y]);lq=[a,b];lc=null;cx=x;cy=y}
  else if(C==='T'){let x=nx(),y=nx();if(rel){x+=cx;y+=cy}const a:number=lq?2*cx-lq[0]:cx,b:number=lq?2*cy-lq[1]:cy;out.push(['C',cx+2/3*(a-cx),cy+2/3*(b-cy),x+2/3*(a-x),y+2/3*(b-y),x,y]);lq=[a,b];lc=null;cx=x;cy=y}
  else if(C==='A'){const rx=nx(),ry=nx(),ph=nx(),fa=nx(),fs=nx();let x=nx(),y=nx();if(rel){x+=cx;y+=cy}arcToC(cx,cy,rx,ry,ph,fa,fs,x,y,out);cx=x;cy=y;lc=lq=null}
  else break}
 return out}
const rectSegs=(x:number,y:number,w:number,h:number,rx:number,ry:number):Seg[]=>{
 rx=Math.min(Math.abs(rx),w/2);ry=Math.min(Math.abs(ry),h/2);
 if(!rx||!ry)return[['M',x,y],['L',x+w,y],['L',x+w,y+h],['L',x,y+h],['Z']];
 const kx=rx*KAPPA,ky=ry*KAPPA;
 return[['M',x+rx,y],['L',x+w-rx,y],['C',x+w-rx+kx,y,x+w,y+ry-ky,x+w,y+ry],['L',x+w,y+h-ry],['C',x+w,y+h-ry+ky,x+w-rx+kx,y+h,x+w-rx,y+h],['L',x+rx,y+h],['C',x+rx-kx,y+h,x,y+h-ry+ky,x,y+h-ry],['L',x,y+ry],['C',x,y+ry-ky,x+rx-kx,y,x+rx,y],['Z']]};
const ellipseSegs=(cx:number,cy:number,rx:number,ry:number):Seg[]=>{const kx=rx*KAPPA,ky=ry*KAPPA;
 return[['M',cx+rx,cy],['C',cx+rx,cy+ky,cx+kx,cy+ry,cx,cy+ry],['C',cx-kx,cy+ry,cx-rx,cy+ky,cx-rx,cy],['C',cx-rx,cy-ky,cx-kx,cy-ry,cx,cy-ry],['C',cx+kx,cy-ry,cx+rx,cy-ky,cx+rx,cy],['Z']]};
const segsOps=(s:Seg[])=>s.map(g=>g[0]==='M'?`${f(g[1])} ${f(g[2])} m`:g[0]==='L'?`${f(g[1])} ${f(g[2])} l`:g[0]==='C'?`${f(g[1])} ${f(g[2])} ${f(g[3])} ${f(g[4])} ${f(g[5])} ${f(g[6])} c`:'h').join('\n');
const bbox=(s:Seg[]):[number,number,number,number]=>{let a=1e18,b=1e18,c=-1e18,d=-1e18;const p=(x:number,y:number)=>{if(x<a)a=x;if(y<b)b=y;if(x>c)c=x;if(y>d)d=y};
 for(const g of s){if(g[0]==='M'||g[0]==='L')p(g[1],g[2]);else if(g[0]==='C'){p(g[1],g[2]);p(g[3],g[4]);p(g[5],g[6])}}
 return a>c?[0,0,0,0]:[a,b,c,d]};

// ---------- fonts (outlines) ----------
type FK={unitsPerEm:number;ascent:number;descent:number;layout:(s:string,features?:Record<string,boolean>)=>{glyphs:{path:{commands:{command:string;args:number[]}[]}}[];positions:{xAdvance:number;xOffset:number;yOffset:number}[]};getVariation?:(v:Record<string,number>)=>FK};
const fontCache=new Map<string,Promise<FK|null>>();
async function loadFk(family:string,weight:number):Promise<FK|null>{
 const want=family.toLowerCase();const rec=A.fonts.find(x=>x.name===family)||A.fonts.find(x=>x.name.toLowerCase()===want);if(!rec)return null;
 let file=rec.files[0];if(!rec.variable){const ws=rec.files.map(fl=>({fl,w:+(fl.match(/-(\d+)-normal/)?.[1]||400)}));file=ws.reduce((a,b)=>Math.abs(b.w-weight)<Math.abs(a.w-weight)?b:a).fl}
 const key=file+(rec.variable?'@'+weight:'');
 if(!fontCache.has(key))fontCache.set(key,(async()=>{try{const fk=await import('fontkit');const buf=new Uint8Array(await (await fetch('./fonts/'+file)).arrayBuffer());let font:any=fk.create(buf as any);if(rec.variable&&font.getVariation)font=font.getVariation({wght:Math.min(900,Math.max(100,weight))});return font as FK}catch{return null}})());
 return fontCache.get(key)!}

// ---------- images ----------
type Img={id:number;w:number;h:number;jpg?:Uint8Array;rgb?:Uint8Array;alpha?:Uint8Array};
const canDeflate=typeof CompressionStream!=='undefined';
const deflate=async(u:Uint8Array):Promise<Uint8Array>=>{if(!canDeflate)return u;const cs=new CompressionStream('deflate');const w=cs.writable.getWriter();w.write(u as BufferSource);w.close();return new Uint8Array(await new Response(cs.readable).arrayBuffer())};

// ---------- style ----------
type Style={fill:string;stroke:string;sw:number;op:number;fop:number;sop:number;cap:number;join:number;dash:string;fr:string;fam:string;fs:number;fw:number;ls:number;anchor:string;baseline:string;up:boolean};
const S0:Style={fill:'#000',stroke:'none',sw:1,op:1,fop:1,sop:1,cap:0,join:0,dash:'',fr:'nonzero',fam:'',fs:16,fw:400,ls:0,anchor:'start',baseline:'auto',up:false};
const nm=(v:string|null,d:number)=>{if(v==null||v==='')return d;const n=parseFloat(v);return isNaN(n)?d:n};
function inherit(el:Element,s:Style):Style{
 const g=(n:string)=>{const a=el.getAttribute(n);if(a!=null)return a;const st=el.getAttribute('style');if(st){const m=st.match(new RegExp('(?:^|;)\\s*'+n+'\\s*:\\s*([^;]+)'));if(m)return m[1].trim()}return null};
 const o={...s};let v;
 if((v=g('fill'))!=null)o.fill=v;if((v=g('stroke'))!=null)o.stroke=v;if((v=g('stroke-width'))!=null)o.sw=nm(v,1);
 if((v=g('opacity'))!=null)o.op=s.op*nm(v,1);
 if((v=g('fill-opacity'))!=null)o.fop=nm(v,1);if((v=g('stroke-opacity'))!=null)o.sop=nm(v,1);
 if((v=g('stroke-linecap'))!=null)o.cap=v==='round'?1:v==='square'?2:0;if((v=g('stroke-linejoin'))!=null)o.join=v==='round'?1:v==='bevel'?2:0;
 if((v=g('stroke-dasharray'))!=null)o.dash=v==='none'?'':v;if((v=g('fill-rule'))!=null)o.fr=v;
 if((v=g('font-family'))!=null)o.fam=v.split(',')[0].replace(/['"]/g,'').trim();if((v=g('font-size'))!=null)o.fs=nm(v,16);
 if((v=g('font-weight'))!=null)o.fw=v==='bold'?700:v==='normal'?400:nm(v,400);
 if((v=g('letter-spacing'))!=null)o.ls=nm(v,0);if((v=g('text-anchor'))!=null)o.anchor=v;if((v=g('dominant-baseline'))!=null)o.baseline=v;
 if((v=g('text-transform'))!=null)o.up=v==='uppercase';
 return o}

// ---------- document ----------
class Doc{
 objs:string[]=[];streams:(Uint8Array|null)[]=[];
 add(body:string,stream?:Uint8Array){this.objs.push(body);this.streams.push(stream||null);return this.objs.length}
 reserve(){this.objs.push('');this.streams.push(null);return this.objs.length}
 set(id:number,body:string,stream?:Uint8Array){this.objs[id-1]=body;this.streams[id-1]=stream||null}
 build(root:number,info:number):Blob{const enc=new TextEncoder();const chunks:Uint8Array[]=[];let len=0;const push=(u:Uint8Array)=>{chunks.push(u);len+=u.length};const t=(s:string)=>push(enc.encode(s));
  t('%PDF-1.7\n%\xE2\xE3\xCF\xD3\n');const offs:number[]=[];
  this.objs.forEach((b,i)=>{offs[i]=len;t(`${i+1} 0 obj\n${b}`);const st=this.streams[i];if(st){t('\nstream\n');push(st);t('\nendstream')}t('\nendobj\n')});
  const xr=len;t(`xref\n0 ${this.objs.length+1}\n0000000000 65535 f \n`);offs.forEach(o=>t(String(o).padStart(10,'0')+' 00000 n \n'));
  t(`trailer\n<< /Size ${this.objs.length+1} /Root ${root} 0 R /Info ${info} 0 R >>\nstartxref\n${xr}\n%%EOF\n`);
  return new Blob(chunks as BlobPart[],{type:'application/pdf'})}}

class PageCtx{
 collect?:{segs:Seg[];even:boolean;fill:string|null;stroked:boolean}[];
 ops:string[]=[];gs=new Map<string,string>();gsN=0;pats:string[]=[];xo:string[]=[];
 constructor(public d:Doc,public warnings:string[],public imgs:Map<string,Img>){}
 alpha(a:number){a=Math.max(0,Math.min(1,a));const k=f(a);let n=this.gs.get(k);if(!n){n='G'+this.gsN++;this.gs.set(k,n)}return n}
}

const kids=(e:Element)=>Array.from(e.children);
const findId=(r:Element,id:string)=>{try{return r.ownerDocument.querySelector('[id="'+id.replace(/"/g,'')+'"]')}catch{return null}};
const urlId=(v:string|null)=>{const m=v&&v.match(/url\(\s*['"]?#([^'")\s]+)/);return m?m[1]:null};
const colourOps=(c:{rgb:[number,number,number]},stroke:boolean)=>`${c.rgb.map(f).join(' ')} ${stroke?'RG':'rg'}`;

function gradientFill(pc:PageCtx,root:Element,id:string,bb:[number,number,number,number],ctm:M):string|null{
 const g=findId(root,id);if(!g)return null;const tag=g.localName;if(tag!=='linearGradient'&&tag!=='radialGradient')return null;
 const stops=kids(g).filter(k=>k.localName==='stop').map(k=>{const st=k.getAttribute('style')||'';const sc=k.getAttribute('stop-color')||st.match(/stop-color\s*:\s*([^;]+)/)?.[1]||'#000';const of=k.getAttribute('offset')||'0';return{o:Math.min(1,Math.max(0,of.endsWith('%')?parseFloat(of)/100:parseFloat(of))),c:parseColour(sc)?.rgb||[0,0,0]}});
 if(stops.length<1)return null;if(stops.length===1)stops.push({...stops[0],o:1});
 const units=g.getAttribute('gradientUnits')||'objectBoundingBox';const gt=parseTransform(g.getAttribute('gradientTransform'));
 const bw=bb[2]-bb[0]||1,bh=bb[3]-bb[1]||1;
 const ob:M=units==='objectBoundingBox'?[bw,0,0,bh,bb[0],bb[1]]:I;
 const pm=mul(mul(ctm,ob),gt);
 const pv=(n:string,d:number)=>{const a=g.getAttribute(n);if(a==null)return d;return a.endsWith('%')?parseFloat(a)/100:parseFloat(a)};
 const fs:string[]=[];for(let i=0;i<stops.length-1;i++)fs.push(`<< /FunctionType 2 /Domain [0 1] /C0 [${stops[i].c.map(f).join(' ')}] /C1 [${stops[i+1].c.map(f).join(' ')}] /N 1 >>`);
 const fn=fs.length===1?fs[0]:`<< /FunctionType 3 /Domain [0 1] /Functions [${fs.join(' ')}] /Bounds [${stops.slice(1,-1).map(s=>f(s.o)).join(' ')}] /Encode [${fs.map(()=>'0 1').join(' ')}] >>`;
 const coords=tag==='linearGradient'?`${f(pv('x1',0))} ${f(pv('y1',0))} ${f(pv('x2',1))} ${f(pv('y2',0))}`:`${f(pv('fx',pv('cx',.5)))} ${f(pv('fy',pv('cy',.5)))} 0 ${f(pv('cx',.5))} ${f(pv('cy',.5))} ${f(pv('r',.5))}`;
 const sh=pc.d.add(`<< /ShadingType ${tag==='linearGradient'?2:3} /ColorSpace /DeviceRGB /Coords [${coords}] /Function ${fn} /Extend [true true] >>`);
 const pat=pc.d.add(`<< /Type /Pattern /PatternType 2 /Shading ${sh} 0 R /Matrix [${pm.map(f).join(' ')}] >>`);
 const name='P'+pat;pc.pats.push(`/${name} ${pat} 0 R`);return name}

function paintShape(pc:PageCtx,root:Element,segs:Seg[],st:Style,ctm:M,fillRuleOverride?:string){
 if(!segs.length)return;
 if(pc.collect){const fc=parseColour(st.fill.startsWith('url(')?null:st.fill);const grad=!!urlId(st.fill);const strokeOn=!!parseColour(st.stroke.startsWith('url(')?null:st.stroke)&&st.sw>0;
  if(fc||grad)pc.collect.push({segs:segs.map(g=>transformSeg(g,ctm)),even:(fillRuleOverride||st.fr)==='evenodd',fill:fc?'#'+fc.rgb.map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join(''):null,stroked:strokeOn});
  else if(strokeOn)pc.warnings.push('a shape with only an outline (no fill) was skipped: 3D needs filled areas');return}
const fillC=parseColour(st.fill.startsWith('url(')?null:st.fill);const fid=urlId(st.fill);const strC=parseColour(st.stroke.startsWith('url(')?null:st.stroke);
 const wantFill=!!fillC||!!fid,wantStroke=!!strC&&st.sw>0;if(!wantFill&&!wantStroke)return;
 const ops:string[]=['q'];const bb=bbox(segs);
 const fa=(fillC?fillC.a:1)*st.fop*st.op,sa=(strC?strC.a:1)*st.sop*st.op;
 const gsF=wantFill?pc.alpha(fa):'';const gsS=wantStroke?pc.alpha(sa):'';
 const even=(fillRuleOverride||st.fr)==='evenodd';const path=segsOps(segs);
 if(wantFill){
  if(fid){const pn=gradientFill(pc,root,fid,bb,ctm);if(pn)ops.push(`/${gsF} gs`,'/Pattern cs',`/${pn} scn`);else{pc.warnings.push('gradient '+fid+' not found');return}}
  else ops.push(`/${gsF} gs`,colourOps(fillC!,false))}
 if(wantStroke){ops.push(`/${gsS} gs`,colourOps(strC!,true),`${f(st.sw)} w`,`${st.cap} J`,`${st.join} j`);
  if(st.dash){const d=st.dash.split(/[\s,]+/).map(Number).filter(n=>!isNaN(n));if(d.length)ops.push(`[${d.map(f).join(' ')}] 0 d`)}}
 if(wantFill&&wantStroke&&Math.abs(fa-sa)>1e-3){ops.push(path,even?'f*':'f');ops.push(`/${gsS} gs`,path,'S')}
 else{ops.push(path);ops.push(wantFill&&wantStroke?(even?'B*':'B'):wantFill?(even?'f*':'f'):'S')}
 ops.push('Q');pc.ops.push(ops.join('\n'))}

const transformSeg=(g:Seg,m:M):Seg=>{const p=(x:number,y:number):[number,number]=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
 if(g[0]==='M'||g[0]==='L'){const a=p(g[1],g[2]);return[g[0],a[0],a[1]]}if(g[0]==='C'){const a=p(g[1],g[2]),b=p(g[3],g[4]),c=p(g[5],g[6]);return['C',a[0],a[1],b[0],b[1],c[0],c[1]]}return g};
function shapeSegs(e:Element):Seg[]|null{
 const a=(n:string,d=0)=>nm(e.getAttribute(n),d);
 switch(e.localName){
  case 'rect':{const rx=e.getAttribute('rx'),ry=e.getAttribute('ry');const rxv=rx!=null?nm(rx,0):ry!=null?nm(ry,0):0,ryv=ry!=null?nm(ry,0):rxv;return rectSegs(a('x'),a('y'),a('width'),a('height'),rxv,ryv)}
  case 'circle':return ellipseSegs(a('cx'),a('cy'),a('r'),a('r'));
  case 'ellipse':return ellipseSegs(a('cx'),a('cy'),a('rx'),a('ry'));
  case 'line':return[['M',a('x1'),a('y1')],['L',a('x2'),a('y2')]];
  case 'polygon':case 'polyline':{const p=(e.getAttribute('points')||'').split(/[\s,]+/).filter(Boolean).map(Number);const s:Seg[]=[];for(let i=0;i+1<p.length;i+=2)s.push([i?'L':'M',p[i],p[i+1]] as Seg);if(e.localName==='polygon')s.push(['Z']);return s}
  case 'path':return parsePathD(e.getAttribute('d')||'');
  default:return null}}
function applyClip(pc:PageCtx,root:Element,id:string):string|null{
 const c=findId(root,id);if(!c||c.localName!=='clipPath'){pc.warnings.push('clip path '+id+' not found');return null}
 const out:string[]=[];for(const k of kids(c)){const s=shapeSegs(k);if(s){const m=parseTransform(k.getAttribute('transform'));out.push(segsOps(s.map(g=>transformSeg(g,m))))}}
 return out.length?out.join('\n')+'\nW n':null}

async function loadImage(pc:PageCtx,src:string,gray:number):Promise<Img|null>{
 const key=src+'|'+gray;let im=pc.imgs.get(key);if(im)return im;
 try{const img=new Image();await new Promise((res,rej)=>{img.onload=()=>res(0);img.onerror=rej;img.src=src});
  // a placed logo is an SVG and may be small on paper: draw it large enough to print sharply
  const nw=img.naturalWidth||1,nh=img.naturalHeight||1,k=/^data:image\/svg/.test(src)?Math.max(1,2400/Math.max(nw,nh)):1;const w=Math.round(nw*k),h=Math.round(nh*k);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true})!;if(gray)x.filter=`saturate(${Math.max(0,1-gray)})`;x.drawImage(img,0,0,w,h);
  const px=x.getImageData(0,0,w,h).data;let alpha=false;for(let i=3;i<px.length;i+=4)if(px[i]<255){alpha=true;break}
  im={id:0,w,h};
  if(!alpha){const b:Blob=await new Promise(r=>c.toBlob(b=>r(b!),'image/jpeg',.92));im.jpg=new Uint8Array(await b.arrayBuffer())}
  else{const rgb=new Uint8Array(w*h*3),al=new Uint8Array(w*h);for(let i=0,j=0,k=0;i<px.length;i+=4,j+=3,k++){rgb[j]=px[i];rgb[j+1]=px[i+1];rgb[j+2]=px[i+2];al[k]=px[i+3]}im.rgb=rgb;im.alpha=al}
  pc.imgs.set(key,im);return im}catch{return null}}

async function drawImage(pc:PageCtx,root:Element,e:Element,st:Style,doc:Doc){
 const href=e.getAttribute('href')||e.getAttributeNS('http://www.w3.org/1999/xlink','href')||'';if(!href)return;
 const x=nm(e.getAttribute('x'),0),y=nm(e.getAttribute('y'),0),w=nm(e.getAttribute('width'),0),h=nm(e.getAttribute('height'),0);if(!w||!h)return;
 let gray=0;const fid=urlId(e.getAttribute('filter'));if(fid){const fe=findId(root,fid);const cm=fe&&kids(fe).find(k=>k.localName==='feColorMatrix');if(cm&&cm.getAttribute('type')==='saturate')gray=1-nm(cm.getAttribute('values'),1);else pc.warnings.push('an image filter that is not a saturate filter was ignored')}
 const im=await loadImage(pc,href,gray);if(!im){pc.warnings.push('an image could not be decoded and was left out');return}
 if(!im.id){im.id=doc.reserve();
  const flate=async(u:Uint8Array)=>({d:canDeflate?await deflate(u):u,f:canDeflate?' /Filter /FlateDecode':''});
  if(im.jpg)doc.set(im.id,`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.jpg.length} >>`,im.jpg);
  else{const a=await flate(im.alpha!);const sm=doc.add(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceGray /BitsPerComponent 8${a.f} /Length ${a.d.length} >>`,a.d);const r=await flate(im.rgb!);doc.set(im.id,`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /SMask ${sm} 0 R${r.f} /Length ${r.d.length} >>`,r.d)}}
 const par=(e.getAttribute('preserveAspectRatio')||'xMidYMid meet');const slice=par.includes('slice');const none=par.startsWith('none');
 let dw=w,dh=h,dx=x,dy=y;if(!none){const s=slice?Math.max(w/im.w,h/im.h):Math.min(w/im.w,h/im.h);dw=im.w*s;dh=im.h*s;dx=x+(w-dw)/2;dy=y+(h-dh)/2}
 const name='Im'+im.id;const ref=`/${name} ${im.id} 0 R`;if(!pc.xo.includes(ref))pc.xo.push(ref);
 const ops=['q'];const cid=urlId(e.getAttribute('clip-path'));if(cid){const cp=applyClip(pc,root,cid);if(cp)ops.push(cp)}
 if(slice||none)ops.push(`${f(x)} ${f(y)} ${f(w)} ${f(h)} re W n`);
 ops.push(`/${pc.alpha(st.op)} gs`,`${f(dw)} 0 0 ${f(-dh)} ${f(dx)} ${f(dy+dh)} cm`,`/${name} Do`,'Q');pc.ops.push(ops.join('\n'))}

async function drawText(pc:PageCtx,root:Element,e:Element,st:Style,ctm:M){
 const spans=kids(e).filter(k=>k.localName==='tspan');
 const jobs:{text:string;x:number;y:number;st:Style}[]=[];
 const tx=nm(e.getAttribute('x'),0),ty=nm(e.getAttribute('y'),0);
 if(spans.length){for(const sp of spans){const s2=inherit(sp,st);jobs.push({text:sp.textContent||'',x:nm(sp.getAttribute('x'),tx),y:nm(sp.getAttribute('y'),ty),st:s2})}}
 else jobs.push({text:e.textContent||'',x:tx,y:ty,st});
 for(const j of jobs){let txt=j.text;if(j.st.up)txt=txt.toUpperCase();if(!txt.trim())continue;
  const font=await loadFk(j.st.fam,j.st.fw);if(!font){pc.warnings.push(`font "${j.st.fam}" could not be loaded; its text was left out`);continue}
  const sc=j.st.fs/font.unitsPerEm;const run=font.layout(txt,j.st.ls?{liga:false,clig:false}:undefined);
  let width=0;run.positions.forEach(p=>{width+=p.xAdvance*sc+j.st.ls});
  let pen=j.x;if(j.st.anchor==='middle')pen-=width/2;else if(j.st.anchor==='end')pen-=width;
  let by=j.y;if(j.st.baseline==='central'||j.st.baseline==='middle')by+=(font.ascent+font.descent)/2*sc;
  const segs:Seg[]=[];
  run.glyphs.forEach((g,i)=>{const p=run.positions[i];const ox=pen+p.xOffset*sc,oy=by-p.yOffset*sc;let cx=0,cy=0;
   const P=(x:number,y:number):[number,number]=>[ox+x*sc,oy-y*sc];
   for(const c of g.path.commands){const a=c.args;
    if(c.command==='moveTo'){const p0=P(a[0],a[1]);segs.push(['M',p0[0],p0[1]]);cx=a[0];cy=a[1]}
    else if(c.command==='lineTo'){const p0=P(a[0],a[1]);segs.push(['L',p0[0],p0[1]]);cx=a[0];cy=a[1]}
    else if(c.command==='quadraticCurveTo'){const q1=P(cx+2/3*(a[0]-cx),cy+2/3*(a[1]-cy)),q2=P(a[2]+2/3*(a[0]-a[2]),a[3]+2/3*(a[1]-a[3])),e1=P(a[2],a[3]);segs.push(['C',q1[0],q1[1],q2[0],q2[1],e1[0],e1[1]]);cx=a[2];cy=a[3]}
    else if(c.command==='bezierCurveTo'){const q1=P(a[0],a[1]),q2=P(a[2],a[3]),e1=P(a[4],a[5]);segs.push(['C',q1[0],q1[1],q2[0],q2[1],e1[0],e1[1]]);cx=a[4];cy=a[5]}
    else if(c.command==='closePath')segs.push(['Z'])}
   pen+=p.xAdvance*sc+j.st.ls});
  paintShape(pc,root,segs,{...j.st,stroke:'none'},ctm,'nonzero')}}

const SKIP=['defs','style','clipPath','linearGradient','radialGradient','filter','title','desc','metadata','tspan'];
const UNSUP=['use','mask','pattern','foreignObject','marker','symbol'];
async function walk(pc:PageCtx,root:Element,e:Element,st:Style,ctm:M,doc:Doc){
 const tag=e.localName;if(SKIP.includes(tag))return;
 const s2=inherit(e,st);const tr=parseTransform(e.getAttribute('transform'));const hasTr=tr.some((v,i)=>v!==I[i]);
 const ctm2=hasTr?mul(ctm,tr):ctm;
 const cid=tag!=='image'?urlId(e.getAttribute('clip-path')):null;const wrap=hasTr||!!cid;
 if(wrap){pc.ops.push('q');if(hasTr)pc.ops.push(`${tr.map(f).join(' ')} cm`);if(cid){const cp=applyClip(pc,root,cid);if(cp)pc.ops.push(cp)}}
 if(tag==='g'||tag==='svg'||tag==='a'){for(const k of kids(e))await walk(pc,root,k,s2,ctm2,doc)}
 else if(tag==='image')await drawImage(pc,root,e,s2,doc);
 else if(tag==='text')await drawText(pc,root,e,s2,ctm2);
 else{const segs=shapeSegs(e);if(segs){const noFill=tag==='line'||tag==='polyline';paintShape(pc,root,segs,noFill?{...s2,fill:'none'}:s2,ctm2)}else if(UNSUP.includes(tag))pc.warnings.push(`<${tag}> is not supported and was skipped`)}
 if(wrap)pc.ops.push('Q')}

export async function svgToVectorPdf(pages:VPage[],title='AMELIO design'):Promise<VResult>{
 const doc=new Doc();const warnings:string[]=[];const imgs=new Map<string,Img>();
 const catalog=doc.reserve(),pagesId=doc.reserve(),info=doc.add(`<< /Title (${title.replace(/[()\\]/g,'')}) /Producer (AMELIO ATLAS vector export) >>`);
 const kidIds:number[]=[];
 for(const p of pages){
  const dom=new DOMParser().parseFromString(p.svg,'image/svg+xml');const svg=dom.documentElement;
  if(svg.localName!=='svg'||dom.querySelector('parsererror'))throw new Error('The SVG could not be parsed for PDF export');
  const vb=(svg.getAttribute('viewBox')||`0 0 ${svg.getAttribute('width')||100} ${svg.getAttribute('height')||100}`).split(/[\s,]+/).map(Number);
  const sx=p.wPt/vb[2],sy=p.hPt/vb[3];const base:M=[sx,0,0,-sy,-vb[0]*sx,p.hPt+vb[1]*sy];
  const pc=new PageCtx(doc,warnings,imgs);
  pc.ops.push(`${base.map(f).join(' ')} cm`);
  const root0=inherit(svg,S0);for(const k of kids(svg))await walk(pc,svg,k,root0,base,doc);
  const raw=new TextEncoder().encode(pc.ops.join('\n'));const cd=canDeflate?await deflate(raw):raw;
  const cid=doc.add(`<< /Length ${cd.length}${canDeflate?' /Filter /FlateDecode':''} >>`,cd);
  const ext=[...pc.gs.entries()].map(([a,n])=>`/${n} << /ca ${a} /CA ${a} >>`).join(' ');
  const res=`<< /ExtGState << ${ext} >> /Pattern << ${pc.pats.join(' ')} >> /XObject << ${pc.xo.join(' ')} >> >>`;
  const pid=doc.add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${f(p.wPt)} ${f(p.hPt)}]${p.trim?` /TrimBox [${p.trim.map(f).join(' ')}]`:''}${p.bleed?` /BleedBox [${p.bleed.map(f).join(' ')}]`:''} /Resources ${res} /Contents ${cid} 0 R >>`);
  kidIds.push(pid)}
 doc.set(catalog,`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
 doc.set(pagesId,`<< /Type /Pages /Count ${kidIds.length} /Kids [${kidIds.map(k=>k+' 0 R').join(' ')}] >>`);
 return{blob:doc.build(catalog,info),warnings:[...new Set(warnings)],pages:pages.length}}

/** Flattened filled outlines of an SVG, in the SVG's own units (y down), with text turned into outlines. Used to extrude vector art in 3D. */
export type FlatShape={loops:[number,number][][];even:boolean;fill:string|null};
export async function svgToShapes(svgText:string):Promise<{shapes:FlatShape[];box:[number,number,number,number];warnings:string[]}>{
 const dom=new DOMParser().parseFromString(svgText,'image/svg+xml');const svg=dom.documentElement;
 if(svg.localName!=='svg'||dom.querySelector('parsererror'))throw new Error('That is not valid SVG.');
 const vbA=(svg.getAttribute('viewBox')||'').split(/[\s,]+/).map(Number);
 const warnings:string[]=[];const pc=new PageCtx(new Doc(),warnings,new Map());pc.collect=[];
 const root0=inherit(svg,S0);for(const k of kids(svg))await walk(pc,svg,k,root0,I,pc.d);
 const shapes:FlatShape[]=[];
 let ga=1e18,gb=1e18,gc=-1e18,gd=-1e18;for(const c of pc.collect)for(const g of c.segs)for(let i=1;i+1<g.length;i+=2){const x=g[i] as number,y=g[i+1] as number;if(x<ga)ga=x;if(y<gb)gb=y;if(x>gc)gc=x;if(y>gd)gd=y}
 const diag=Math.max(1e-6,Math.hypot(gc-ga,gd-gb));
 for(const c of pc.collect){const loops:[number,number][][]=[];let cur:[number,number][]=[];let px=0,py=0;
  const end=()=>{if(cur.length>=3)loops.push(cur);cur=[]};
  for(const g of c.segs){
   if(g[0]==='M'){end();cur=[[g[1],g[2]]];px=g[1];py=g[2]}
   else if(g[0]==='L'){cur.push([g[1],g[2]]);px=g[1];py=g[2]}
   else if(g[0]==='C'){const cl=Math.hypot(g[1]-px,g[2]-py)+Math.hypot(g[3]-g[1],g[4]-g[2])+Math.hypot(g[5]-g[3],g[6]-g[4]);const n=Math.max(3,Math.min(16,Math.ceil(cl/diag*70)));for(let i=1;i<=n;i++){const t=i/n,u=1-t;cur.push([u*u*u*px+3*u*u*t*g[1]+3*u*t*t*g[3]+t*t*t*g[5],u*u*u*py+3*u*u*t*g[2]+3*u*t*t*g[4]+t*t*t*g[6]])}px=g[5];py=g[6]}
   else end()}
  end();
  const clean=loops.map(l=>l.filter((p,i)=>i===0||Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1])>1e-6));
  if(clean.some(l=>l.length>=3))shapes.push({loops:clean.filter(l=>l.length>=3),even:c.even,fill:c.fill})}
 if(pc.collect.some(c=>c.stroked))warnings.push('outlines (strokes) are not extruded, only filled areas');
 let a=1e18,b=1e18,c2=-1e18,d=-1e18;for(const sh of shapes)for(const l of sh.loops)for(const[x,y]of l){if(x<a)a=x;if(y<b)b=y;if(x>c2)c2=x;if(y>d)d=y}
 const box:[number,number,number,number]=shapes.length?[a,b,c2,d]:(vbA.length===4&&vbA.every(v=>!isNaN(v))?[vbA[0],vbA[1],vbA[0]+vbA[2],vbA[1]+vbA[3]]:[0,0,100,100]);
 return{shapes,box,warnings:[...new Set(warnings)]}}
