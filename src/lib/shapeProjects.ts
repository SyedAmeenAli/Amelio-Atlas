// Shape & Vector Lab projects: document model, persistence, SVG builders, vector primitives and grid-to-vector conversion.
import {idbGet,idbSet,idbDel,idbUpdate} from './io';
import {Nd,node,pathD} from './pathTool';
import {outlines} from './shapeOutline';
import {G,blank,Sym,PatOpt,PAT_DEF,TEMPLATES,Tpl,dims,count} from './shapePresets';
export type Mode='grid'|'vector'|'3d';
export type VS={id:number;name:string;nodes?:Nd[];closed:boolean;d?:string;tx:number;ty:number;fill:string;stroke:string;sw:number;op:number;hide?:boolean;lock?:boolean};
export type O3={surf:'smooth'|'blocks';bevel:number;bseg:number;soft:number;twist:number;taper:number;rough:number;metal:number;clear:number;trans:number;bump:number;op3:number;
 az:number;el:number;inten:number;fill:number;rim:number;env:number;lcol:string;shadow:boolean;shOp:number;shSoft:number;ground:'grid'|'shadow'|'none';bgc:string;auto:boolean;ortho:boolean};
export const D3:O3={surf:'smooth',bevel:.2,bseg:4,soft:.15,twist:0,taper:1,rough:.95,metal:0,clear:0,trans:0,bump:.3,op3:1,az:35,el:45,inten:2.6,fill:.6,rim:.5,env:.35,lcol:'#fff1e0',shadow:true,shOp:.3,shSoft:3,ground:'shadow',bgc:'#E9DFD0',auto:false,ortho:false};
export type Mod={id:string;name:string;g:G};
export type SDoc={v:2;g:G;color:string;mcol?:string;bg:string;sym:Sym;mode:Mode;src:'grid'|'vector';vec:VS[];depth:number;o3:O3;mat:string;wire:boolean;vlayer:number;
 txt:{t:string;font:string;thr:number;pad:number;invert:boolean;gap:number};pat:PatOpt;mods:Mod[];desc?:string;title?:string;palette:string[]};
export type SMeta={id:string;title:string;mode:Mode;src:'grid'|'vector';info:string;updated:number;created:number;archived?:boolean};
const IDX='shape-index',LEGACY='shape-project';
export const skey=(id:string)=>id==='legacy'?LEGACY:'shape-proj:'+id;
export const newId=()=>'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
let uid=1;export const vid=()=>uid++;export const bumpVid=(n:number)=>{uid=Math.max(uid,n+1)};
export const TXT_DEF={t:'A',font:'bricolage-grotesque',thr:.43,pad:1,invert:false,gap:0};
export const blankDoc=(n=16,w=n,h=n):SDoc=>({v:2,g:blank(w,h),color:'#191817',bg:'#F3EEE5',sym:'none',mode:'grid',src:'grid',vec:[],depth:4,o3:{...D3},mat:'Matte Clay',wire:false,vlayer:0,txt:{...TXT_DEF},pat:{...PAT_DEF},mods:[],palette:['#191817','#B94E35','#F04E18','#F3EEE5','#D4AF37']});
export const MATS:{name:string;col:string;rough:number;metal:number;clear:number;trans:number;bump:number;wire?:boolean}[]=[
 {name:'Matte Clay',col:'#F2E6D9',rough:.95,metal:0,clear:0,trans:0,bump:.3},
 {name:'Gloss Plastic',col:'#E4572E',rough:.25,metal:0,clear:1,trans:0,bump:0},
 {name:'Brushed Metal',col:'#BFC3C8',rough:.4,metal:1,clear:0,trans:0,bump:.1},
 {name:'Polished Gold',col:'#D4AF37',rough:.18,metal:1,clear:0,trans:0,bump:0},
 {name:'Silver',col:'#D9DCE0',rough:.12,metal:1,clear:0,trans:0,bump:0},
 {name:'Frosted Glass',col:'#EAF2F5',rough:.35,metal:0,clear:0,trans:1,bump:0},
 {name:'Clear Glass',col:'#F4FAFC',rough:.03,metal:0,clear:0,trans:1,bump:0},
 {name:'Ceramic',col:'#F4F1EA',rough:.2,metal:0,clear:1,trans:0,bump:0},
 {name:'Painted Metal',col:'#B94E35',rough:.45,metal:.6,clear:.3,trans:0,bump:.05},
 {name:'Stone',col:'#8F8A82',rough:.9,metal:0,clear:0,trans:0,bump:1},
 {name:'Concrete',col:'#A9A7A2',rough:1,metal:0,clear:0,trans:0,bump:.7},
 {name:'Rubber',col:'#2B2B2B',rough:.85,metal:0,clear:0,trans:0,bump:.2},
 {name:'Paper',col:'#F4EFE6',rough:1,metal:0,clear:0,trans:0,bump:.15},
 {name:'Wireframe',col:'#191817',rough:.6,metal:0,clear:0,trans:0,bump:0,wire:true}];
export const LIGHTS:[string,Partial<O3>][]=[
 ['Warm Studio',{az:35,el:45,inten:2.6,fill:.6,rim:.5,env:.35,lcol:'#fff1e0',bgc:'#E9DFD0'}],
 ['Softbox',{az:20,el:60,inten:1.2,fill:1.6,rim:.2,env:1,lcol:'#ffffff',bgc:'#EEE9E1'}],
 ['Neutral Studio',{az:30,el:50,inten:2,fill:1,rim:.3,env:.7,lcol:'#ffffff',bgc:'#E7E4DF'}],
 ['Cool Studio',{az:40,el:45,inten:2,fill:1,rim:.5,env:.7,lcol:'#d6e4ff',bgc:'#E1E6EC'}],
 ['Dramatic Side Light',{az:100,el:25,inten:3.6,fill:.15,rim:.2,env:.25,lcol:'#ffffff',bgc:'#2A2724'}],
 ['Top Light',{az:0,el:85,inten:2.6,fill:.8,rim:.1,env:.5,lcol:'#ffffff',bgc:'#ECE6DC'}],
 ['Rim Light',{az:200,el:30,inten:.8,fill:.4,rim:2.4,env:.4,lcol:'#ffffff',bgc:'#26231F'}],
 ['Minimal Ambient',{az:35,el:70,inten:.4,fill:2,rim:0,env:1.2,lcol:'#ffffff',bgc:'#F1ECE4'}]];
// ---------- persistence
const rd=async()=>(await idbGet<SMeta[]>(IDX))||[];
const upd=(f:(a:SMeta[])=>SMeta[])=>idbUpdate<SMeta[]>(IDX,a=>f(a||[]));
export const kindOf=(d:SDoc)=>d.mode==='3d'?'3D':d.src==='vector'||d.mode==='vector'?'Vector':'Grid';
export function infoOf(d:SDoc){const{w,h}=dims(d.g);return d.mode==='3d'?`3D · ${MATS.find(m=>m.name===d.mat)?.name||'Custom'}`:d.src==='vector'||d.mode==='vector'?`Vector · ${d.vec.length} object${d.vec.length===1?'':'s'}`:`Grid · ${w} × ${h}`}
function valid(d:any):d is SDoc{return d&&d.v===2&&Array.isArray(d.g)&&d.g.length>0&&Array.isArray(d.g[0])&&Array.isArray(d.vec)&&d.o3}
/** Reads a saved project. The first-generation format {n,g,color,depth,o3} is migrated, never flattened. */
export async function loadShape(id:string):Promise<SDoc|null>{
 const d=await idbGet<any>(skey(id));if(!d)return null;
 if(valid(d)){const ids=[...d.vec.map((v:VS)=>v.id),...(d.mods||[]).map(m=>+String(m.id).replace(/^m/,''))].filter(Number.isFinite);bumpVid(Math.max(0,...ids));if(new Set(d.vec.map(v=>v.id)).size<d.vec.length||d.vec.some(v=>!Number.isFinite(v.id)))d.vec=d.vec.map(v=>({...v,id:vid()}));/* an earlier import could leave shapes sharing an id */return{...blankDoc(),...d,o3:{...D3,...d.o3},txt:{...TXT_DEF,...d.txt},pat:{...PAT_DEF,...d.pat}}}
 return id==='legacy'?fromFirst(d):null}
/** Turns the first-generation format into today's. */
export function fromFirst(d:any):SDoc|null{if(valid(d))return d;if(!Array.isArray(d?.g))return null;const b=blankDoc(d.n||d.g.length);return{...b,title:'Earlier saved shape',g:d.g,color:d.color||b.color,depth:d.depth||3,o3:{...D3,...(d.o3||{})},mode:'grid'}}
export async function listShapes(withArchived=false):Promise<SMeta[]>{
 const a=await rd();
 if(!a.some(p=>p.id==='legacy')){const l=await idbGet<any>(LEGACY);if(l&&Array.isArray(l.g)){const n=l.n||l.g.length;a.push({id:'legacy',title:'Earlier saved shape',mode:'grid',src:'grid',info:`Grid · ${n} × ${n}`,updated:0,created:0})}}
 return a.filter(p=>withArchived||!p.archived).sort((x,y)=>y.updated-x.updated)}
export async function saveShape(id:string,d:SDoc,title:string){
 if(id==='legacy'){id=await migrateLegacy(d,title)}
 await idbSet(skey(id),{...d,title});const now=Date.now();
 await upd(a=>{const i=a.findIndex(x=>x.id===id);const m:SMeta={id,title,mode:d.mode,src:d.src,info:infoOf(d),updated:now,created:i>=0?a[i].created:now,archived:i>=0?a[i].archived:false};
  if(i>=0)a[i]=m;else a.push(m);return a});return id}
async function migrateLegacy(d:SDoc,title:string){const id=newId();await idbSet(skey(id),{...d,title});return id}
export async function createShape(title:string,d:SDoc){return saveShape(newId(),d,title)}
export async function renameShape(id:string,title:string){if((await rd()).some(x=>x.id===id))await upd(a=>a.map(x=>x.id===id?{...x,title}:x));else if(id==='legacy'){const d=await loadShape('legacy');if(d)await createShape(title,d)}const d=await idbGet<any>(skey(id));if(d&&id!=='legacy')await idbSet(skey(id),{...d,title})}
export const archiveShape=(id:string,flag:boolean)=>upd(a=>a.map(x=>x.id===id?{...x,archived:flag}:x));
export async function deleteShape(id:string){await idbDel(skey(id));await upd(a=>a.filter(x=>x.id!==id))}
export const cloneShape=(d:SDoc):SDoc=>({...d,g:d.g.map(r=>[...r]),vec:d.vec.map(v=>({...v,id:vid(),nodes:v.nodes?.map(n=>({...n}))})),o3:{...d.o3},mods:(d.mods||[]).map(m=>({...m,id:'m'+vid(),g:m.g.map(r=>[...r])}))});
export async function duplicateShape(id:string){const d=await loadShape(id);if(!d)return null;const m=(await listShapes(true)).find(x=>x.id===id);return createShape((m?.title||'Shape')+' copy',cloneShape(d))}
// ---------- vector primitives (nodes in absolute 400 x 400 artboard units)
export const ART=400;
const K=0.5522847498;
export const rectNodes=(x:number,y:number,w:number,h:number):Nd[]=>[node(x,y),node(x+w,y),node(x+w,y+h),node(x,y+h)];
export function ellipseNodes(cx:number,cy:number,rx:number,ry:number):Nd[]{const mk=(x:number,y:number,ix:number,iy:number,ox:number,oy:number):Nd=>({x,y,ix,iy,ox,oy,smooth:true});
 return[mk(cx,cy-ry,-rx*K,0,rx*K,0),mk(cx+rx,cy,0,-ry*K,0,ry*K),mk(cx,cy+ry,rx*K,0,-rx*K,0),mk(cx-rx,cy,0,ry*K,0,-ry*K)]}
export function polyNodes(cx:number,cy:number,r:number,n:number,star:boolean,inner=.45):Nd[]{const o:Nd[]=[];const k=star?n*2:n;for(let i=0;i<k;i++){const a=-Math.PI/2+i*Math.PI*2/k;const rr=star&&i%2?r*inner:r;o.push(node(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr))}return o}
export const mkShape=(name:string,nodes:Nd[],closed=true,fill='#191817',extra:Partial<VS>={}):VS=>({id:vid(),name,nodes,closed,tx:0,ty:0,fill,stroke:'none',sw:0,op:1,...extra});
export const shapeD=(s:VS)=>s.d??pathD(s.nodes||[],s.closed);
export const translateNodes=(n:Nd[],dx:number,dy:number):Nd[]=>n.map(q=>({...q,x:q.x+dx,y:q.y+dy}));
export const scaleNodes=(n:Nd[],cx:number,cy:number,k:number):Nd[]=>n.map(q=>({...q,x:cx+(q.x-cx)*k,y:cy+(q.y-cy)*k,ix:q.ix*k,iy:q.iy*k,ox:q.ox*k,oy:q.oy*k}));
/** Plain SVG path data (M/L/Z) to a compound path shape. */
export const dShape=(name:string,d:string,fill='#191817'):VS=>({id:vid(),name,closed:true,d,tx:0,ty:0,fill,stroke:'none',sw:0,op:1});
// ---------- SVG builders
const esc=(s:string)=>s.replace(/[<>&"]/g,'');
export function gridPaths(g:G,cell=1):string{let r='';g.forEach((row,y)=>{let x=0;while(x<row.length){if(row[x]){let e=x;while(e<row.length&&row[e])e++;r+=`M${x*cell} ${y*cell}h${(e-x)*cell}v${cell}h${-(e-x)*cell}z`;x=e}else x++}});return r}
export function gridSvg(g:G,color:string,cell=20,bg?:string){const{w,h}=dims(g);return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w*cell} ${h*cell}" width="${w*cell}" height="${h*cell}">${bg?`<rect width="100%" height="100%" fill="${esc(bg)}"/>`:''}<path fill="${esc(color)}" d="${gridPaths(g,cell)}"/></svg>`}
export function vecSvg(vec:VS[],o:{bg?:string;box?:[number,number,number,number];size?:number}={}){const b=o.box||[0,0,ART,ART];const sz=o.size||b[2];
 const body=vec.filter(s=>!s.hide).map(s=>`<path d="${shapeD(s)}" transform="translate(${+s.tx.toFixed(2)} ${+s.ty.toFixed(2)})" fill="${esc(s.fill)}" fill-rule="evenodd"${s.stroke!=='none'&&s.sw>0?` stroke="${esc(s.stroke)}" stroke-width="${s.sw}" stroke-linejoin="round"`:''}${s.op<1?` opacity="${s.op}"`:''}/>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.join(' ')}" width="${sz}" height="${sz*b[3]/b[2]}">${o.bg?`<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" fill="${esc(o.bg)}"/>`:''}${body}</svg>`}
/** Which artwork is on screen, and so which one a flat export must contain. 3D shows the chosen source. */
export const screenSrc=(d:SDoc):'grid'|'vector'=>d.mode==='vector'&&d.vec.length?'vector':d.mode==='grid'&&count(d.g)?'grid':d.src;
/** Drawing in a mode makes that artwork the project's source. */
export function followSrc(prev:SDoc,d:SDoc):SDoc{if(d.src!==prev.src&&d.vec===prev.vec&&d.g===prev.g)return d;
 const src=d.mode==='vector'&&d.vec!==prev.vec&&d.vec.length?'vector':d.mode==='grid'&&d.g!==prev.g&&count(d.g)?'grid':d.src;return src===d.src?d:{...d,src}}
/** One SVG for the artwork on screen. */
export const docSvg=(d:SDoc,o:{bg?:string;cell?:number}={})=>screenSrc(d)==='vector'?vecSvg(d.vec,{bg:o.bg}):gridSvg(d.g,d.color,o.cell||20,o.bg);
/** A small preview. 3D projects show the shape with a stacked depth effect so they read differently from flat ones. */
export function thumbSvg(d:SDoc,px=160):string{
 const bg=d.mode==='3d'?d.o3.bgc:d.bg;
 if(screenSrc(d)==='vector'&&d.vec.length)return vecSvg(d.vec,{bg,size:px});
 const{w,h}=dims(d.g);const cell=Math.max(1,Math.floor(px/Math.max(w,h)));const W=w*cell,H=h*cell;
 if(d.mode==='3d'){const p=gridPaths(d.g,cell);const layers=Array.from({length:8},(_,i)=>`<path transform="translate(${i*cell*.12} ${-i*cell*.12})" fill="${i===7?esc(d.mcol||MATS.find(m=>m.name===d.mat)?.col||d.color):'#00000022'}" d="${p}"/>`).join('');return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-cell} ${-cell} ${W+2*cell} ${H+2*cell}" width="${px}" height="${px*(H+2*cell)/(W+2*cell)}"><rect x="${-cell}" y="${-cell}" width="100%" height="100%" fill="${esc(bg)}"/>${layers}</svg>`}
 return gridSvg(d.g,d.color,cell,bg)}
export const dataUrl=(svg:string)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
// ---------- conversions
/** Traces the filled cells into editable vector shapes. Loops without holes become node paths; loops with holes become one compound path. */
export function gridToVector(g:G,fill:string):VS[]{
 const{w,h}=dims(g);const s=ART*.9/Math.max(w,h);const ox=(ART-w*s)/2,oy=(ART-h*s)/2;const P=(p:[number,number])=>[p[0]*s+ox,p[1]*s+oy] as [number,number];
 const out:VS[]=[];const loops=outlines(g);let i=1;
 for(const l of loops){
  if(!l.holes.length)out.push(mkShape('Outline '+i++,l.outer.map(p=>{const q=P(p);return node(q[0],q[1])}),true,fill));
  else{const d=[l.outer,...l.holes].map(lp=>'M'+lp.map(p=>P(p).map(v=>+v.toFixed(2)).join(' ')).join('L')+'Z').join('');out.push(dShape('Outline '+i++,d,fill))}}
 return out}
/** Draws the vector shapes into an n-cell grid and reads back which cells are mostly covered. */
export async function vectorToGrid(vec:VS[],w:number,h:number,thr=.5):Promise<G|null>{
 const svg=vecSvg(vec.map(s=>({...s,fill:s.fill==='none'?'none':'#000',stroke:'none',sw:0})),{size:ART});
 const img=new Image();await new Promise((r,j)=>{img.onload=()=>r(0);img.onerror=j;img.src=dataUrl(svg)});
 const S=8,c=document.createElement('canvas');const side=Math.max(w,h);c.width=w*S;c.height=h*S;const x=c.getContext('2d')!;
 const k=Math.min(w*S,h*S)/ART;x.drawImage(img,(w*S-ART*k)/2,(h*S-ART*k)/2,ART*k,ART*k);const px=x.getImageData(0,0,w*S,h*S).data;void side;
 const g=blank(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=0;for(let b=0;b<S;b++)for(let e=0;e<S;e++)a+=px[((j*S+b)*w*S+i*S+e)*4+3];g[j][i]=a/(S*S*255)>=thr}
 return count(g)?g:null}
// ---------- templates and import
export function docFromTemplate(t:Tpl):SDoc{
 const d=blankDoc(t.n);d.g=t.build(t.n);d.sym=t.sym;d.title=t.name;d.desc=t.desc;
 if(t.vector){d.mode='vector';d.src='vector';d.vec=[dShape(t.name,t.vector)];}
 else if(t.mode==='3d'){d.mode='3d';d.src='grid';if(t.surf)d.o3.surf=t.surf;if(t.mat)applyMat(d,t.mat)}
 return d}
export function applyMat(d:SDoc,name:string){const m=MATS.find(x=>x.name===name);if(!m)return;d.mat=name;d.wire=!!m.wire;d.o3={...d.o3,rough:m.rough,metal:m.metal,clear:m.clear,trans:m.trans,bump:m.bump};d.mcol=m.col}
export {TEMPLATES};
/** SVG text to vector shapes (curves are flattened to line segments). Used for the Logo lab hand-off and for SVG import. */
export async function svgToVec(svgText:string):Promise<{vec:VS[];warnings:string[]}|null>{
 const{svgToShapes}=await import('./vectorPdf');const r=await svgToShapes(svgText);if(!r.shapes.length)return null;
 const[x0,y0,x1,y1]=r.box;const k=ART*.9/Math.max(x1-x0,y1-y0);const ox=(ART-(x1-x0)*k)/2-x0*k,oy=(ART-(y1-y0)*k)/2-y0*k;
 const vec=r.shapes.map((s,i)=>dShape('Shape '+(i+1),s.loops.map(l=>'M'+l.map(p=>`${+(p[0]*k+ox).toFixed(2)} ${+(p[1]*k+oy).toFixed(2)}`).join('L')+'Z').join(''),s.fill||'#191817'));
 return{vec,warnings:r.warnings}}
