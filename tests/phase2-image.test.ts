import {describe,expect,it} from 'vitest';
import {Edit,Frame,IL,editKey,frameOf,makeHistory,remap,remapLayer,remapSel,remapShape,remapStroke,sameFrame,FSel} from '../src/lib/imageLayers';
import {Stroke,halfCell,halfDots,previewOf} from '../src/lib/paintLayers';
import type {Shp} from '../src/lib/shapes';
import {blankDoc,cloneShape,docSvg,followSrc,loadShape,mkShape,rectNodes,screenSrc,skey,vid} from '../src/lib/shapeProjects';
import {PDoc,cloneDoc,idsOk,loadDoc,maxId,pkey} from '../src/lib/posterProjects';
import {nid} from '../src/lib/posterTemplates';
import {importProject} from '../src/lib/importProject';
import {idbSet} from '../src/lib/io';

const F=(x=0,y=0,w=1,h=1,rot=0,flipH=false):Frame=>({rot,flipH,cr:{x,y,w,h}});
const near=(a:number[],b:number[])=>a.forEach((v,i)=>expect(v).toBeCloseTo(b[i],6));
const stroke=(o:Partial<Stroke>={}):Stroke=>({m:'paint',pts:[[.5,.5]],size:.1,hard:100,op:1,col:'#000',...o});
const file=(name:string,o:unknown)=>{const t=JSON.stringify(o);return{name,size:t.length,text:async()=>t}};
const uniq=(a:unknown[])=>new Set(a).size===a.length;

describe('drawing stays on the photo when the frame changes',()=>{
 it('moves points and sizes into a tighter crop',()=>{const m=remap(F(),F(.25,0,.5,1),1200,800);near(m.p([.5,.5]),[.5,.5]);near(m.p([.25,.2]),[0,.2]);const s=remapStroke(stroke({pts:[[.3,.4]],off:[.1,.2]}),m);near(s.pts[0],[.1,.4]);expect(s.size).toBeCloseTo(.2);near(s.off!,[.2,.2])});
 it('gives the original back after any change and its reverse, including points outside the crop',()=>{const a=F(),b=F(.4,.3,.2,.5,90,true),there=remap(a,b,1200,800),back=remap(b,a,1200,800);for(const p of [[0,0],[1,1],[.13,.87]] as [number,number][])near(back.p(there.p(p)),p);expect(there.k*back.k).toBeCloseTo(1);expect(back.rot(there.rot(30))).toBeCloseTo(30)});
 it('follows a quarter turn and a mirror',()=>{near(remap(F(),F(0,0,1,1,90),1200,800).p([0,0]),[1,0]);near(remap(F(),F(0,0,1,1,0,true),1200,800).p([.2,.3]),[.8,.3])});
 it('reads the frame of projects saved without an explicit crop',()=>{const s={rot:0,flipH:false,aspect:'1:1',zoom:1,px:0,py:0,cr:null};const f=frameOf(s,1200,800);near([f.cr.x,f.cr.y,f.cr.w,f.cr.h],[1/6,0,2/3,1]);expect(sameFrame(f,frameOf({...s,aspect:'orig',cr:f.cr},1200,800))).toBe(true)});
 it('moves shapes, picture layers and masks',()=>{const m=remap(F(),F(.5,0,.5,1),1000,1000);const s=remapShape({id:'a',k:'rect',x0:.5,y0:0,x1:.75,y1:1,fill:'',stroke:'',sw:4,op:1,rad:0} as unknown as Shp,m);near([s.x0,s.x1,s.sw],[0,.5,8]);
  const l=remapLayer({id:'l',kind:'img',x:.75,y:.5,w:.2,rot:10,flip:false,mask:{t:'rect',a:[.5,0],b:[1,1],f:.01,inv:false}} as unknown as IL,m);near([l.x,l.y,l.w],[.5,.5,.4]);near(l.mask!.a!,[0,0]);expect(l.mask!.f).toBeCloseTo(.02)});
 it('keeps the frame a colour range was picked in, through several crops and inside groups',()=>{const a=F(),b=F(.2,0,.8,1),c=F(.5,0,.5,1);const g=remapSel(remapSel({t:'group',f:0,inv:false,parts:[{op:'add',s:{t:'wand',seed:[.3,.3],tol:20,f:0,inv:false}}]},remap(a,b,100,100)),remap(b,c,100,100));const w=g.parts![0].s as FSel;expect(w.fr).toEqual(a);expect(w.seed).toEqual([.3,.3])})});

describe('halftone',()=>{
 it('has the same number of dots across at every export size',()=>{const n=(W:number)=>W/halfCell(W,3000,2000);expect(previewOf(3000,2000).W).toBe(1000);for(const W of [320,640,2000,3000])expect(n(W)).toBeCloseTo(n(1000))});
 it('puts no dot on transparent areas and does not darken their edge',()=>{const W=40,H=20,d=new Uint8ClampedArray(W*H*4);for(let y=0;y<H;y++)for(let x=20;x<W;x++){const i=(y*W+x)*4;d[i]=d[i+1]=d[i+2]=128;d[i+3]=255}const dots=halfDots(d,W,H,8,1);expect(dots.length).toBeGreaterThan(0);expect(dots.every(([x])=>x>16)).toBe(true);expect(uniq(dots.map(q=>q[2].toFixed(4)).slice(0,1))).toBe(true);expect(new Set(dots.map(q=>q[2].toFixed(4))).size).toBe(1)});
 it('works with cells smaller than a pixel',()=>{const d=new Uint8ClampedArray(4*4*4).fill(255);for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=0;expect(halfDots(d,4,4,.8,1).length).toBe(25)})});

describe('one undo history',()=>{
 const e=(o:Partial<Edit<Record<string,unknown>>>={}):Edit<Record<string,unknown>>=>({s:{b:0},strokes:[],shapes:[],layers:[],adjMask:null,lmask:{},...o});
 const put=(h:ReturnType<typeof makeHistory<Edit<Record<string,unknown>>>>,n:Edit<Record<string,unknown>>,ges:number,held=false,t=ges*5000)=>h.record(n,editKey(h.now()!,n,true),ges,held,t);
 it('steps back and forward in the order things were made',()=>{const h=makeHistory<Edit<Record<string,unknown>>>();const sh={id:'q'} as unknown as Shp;const a=e(),b={...a,strokes:[stroke()]},c={...b,shapes:[sh]},d={...c,strokes:[...c.strokes,stroke({col:'#f00'})]};h.reset(a);put(h,b,1);put(h,c,2);put(h,d,3);
  expect([h.undo(),h.undo(),h.undo(),h.undo()]).toEqual([c,b,a,null]);expect([h.redo(),h.redo(),h.redo(),h.redo()]).toEqual([b,c,d,null])});
 it('makes one step of a drag, however long it takes, and two of two drags',()=>{const h=makeHistory<Edit<Record<string,unknown>>>();const a=e();h.reset(a);for(let i=1;i<9;i++)put(h,{...a,s:{b:i}},1,true,i*2000);const last=h.now()!;put(h,{...a,s:{b:50}},2,true,17000);expect(h.undo()).toBe(last);expect(h.undo()).toBe(a);expect(h.canUndo()).toBe(false)});
 it('drops the redo steps after a new edit, and ignores a frame that was only written differently',()=>{const h=makeHistory<Edit<Record<string,unknown>>>();const a=e();h.reset(a);put(h,{...a,strokes:[stroke()]},1);h.undo();put(h,{...a,s:{b:1}},2);expect(h.canRedo()).toBe(false);const n=h.now()!;expect(editKey(n,{...n,s:{...n.s,cr:{x:0,y:0,w:1,h:1}}},true)).toBe('');expect(editKey(n,{...n,s:{...n.s,cr:{x:.5,y:0,w:.5,h:1}}},false)).toBe('cr')});
 it('keeps a limited number of steps',()=>{const h=makeHistory<number>(3);h.reset(0);for(let i=1;i<9;i++)h.record(i,'k'+i,i,false,i*5000);expect([h.undo(),h.undo(),h.undo(),h.undo()]).toEqual([7,6,5,null])})});

describe('Shape exports what is on screen',()=>{
 const sq=()=>mkShape('Box',rectNodes(20,20,50,50),true,'#123456');const filled=()=>{const d=blankDoc(8);d.g[1][1]=true;return d};
 it('drawing makes that artwork the source',()=>{const a={...filled(),mode:'vector' as const},b=followSrc(a,{...a,vec:[sq()]});expect(b.src).toBe('vector');expect(docSvg(b)).toContain('#123456');const g=b.g.map(r=>[...r]);g[2][2]=true;const c=followSrc({...b,mode:'grid'},{...b,mode:'grid',g});expect(c.src).toBe('grid')});
 it('leaves a source chosen by hand alone',()=>{const a={...filled(),mode:'3d' as const,vec:[sq()]};expect(followSrc(a,{...a,src:'vector'}).src).toBe('vector');expect(screenSrc({...a,src:'vector'})).toBe('vector')});
 it('exports the vector of older projects still marked as grid',()=>{const d={...filled(),mode:'vector' as const,vec:[sq()]};expect(d.src).toBe('grid');expect(docSvg(d)).toContain('#123456');expect(screenSrc({...d,vec:[]})).toBe('grid')})});

describe('imported layers get their own ids',()=>{
 const obj=(id?:number)=>({id,k:'rect',name:'R',x:1,y:1,w:9,h:9,fill:'#000',stroke:'none',sty:'s1'});const doc=(...ids:(number|undefined)[])=>({w:100,h:100,fmt:'custom',presetId:'custom',styles:[{id:'s1'}],pages:[{id:1,bg:{c1:'#fff',c2:'#fff',grad:false,ang:0},objs:ids.map(obj)}]} as unknown as PDoc);
 const ids=(d:PDoc)=>d.pages.flatMap(p=>[p.id,...p.objs.map(o=>o.id)]);
 it('poster: fresh, unique, later layers do not collide, style links survive',()=>{const start=nid(),c=cloneDoc(doc(start+1,start+2,start+3));const all=[...ids(c),nid(),nid()];expect(uniq(all)).toBe(true);expect(c.pages[0].objs.every(o=>o.sty==='s1')).toBe(true)});
 it('poster: repairs missing and shared ids on opening, and leaves good files alone',async()=>{expect(maxId(doc(undefined,7))).toBe(7);expect(idsOk(doc(7,7))).toBe(false);await idbSet(pkey('bad'),doc(7,7,undefined));const d=(await loadDoc('bad'))!;expect(d.pages[0].objs).toHaveLength(3);expect(uniq(d.pages[0].objs.map(o=>o.id))).toBe(true);expect(Number.isFinite(nid())).toBe(true);await idbSet(pkey('good'),doc(8,9));expect((await loadDoc('good'))!.pages[0].objs.map(o=>o.id)).toEqual([8,9])});
 it('shape: fresh, unique, and repaired on opening',async()=>{const v=vid(),mk=(id:number)=>({...mkShape('B',rectNodes(0,0,9,9),true,'#000'),id});const d={...blankDoc(8),vec:[mk(v+1),mk(v+2)],mods:[{id:'m'+(v+3),name:'M',g:[[true]]}]};const c=cloneShape(d);expect(uniq([...c.vec.map(s=>s.id),vid(),vid()])).toBe(true);await idbSet(skey('dup'),{...d,vec:[mk(5),mk(5)]});const l=(await loadShape('dup'))!;expect(l.vec).toHaveLength(2);expect(uniq([...l.vec.map(s=>s.id),vid()])).toBe(true)});
 it('My Projects import: both kinds',async()=>{const p=await importProject(file('p.json',{...doc(3,3),title:'P'}));const d=(await loadDoc(p.open.split('/').pop()!))!;expect(uniq(d.pages[0].objs.map(o=>o.id))).toBe(true);const sh=mkShape('B',rectNodes(0,0,9,9),true,'#000');const s=await importProject(file('s.json',{...blankDoc(8),vec:[{...sh,id:4},{...sh,id:4}]}));const e=(await loadShape(s.open.split('/').pop()!))!;expect(e.vec).toHaveLength(2);expect(uniq(e.vec.map(q=>q.id))).toBe(true)})});
