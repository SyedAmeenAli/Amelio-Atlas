// Shape & Vector Lab: grid helpers, shape presets, patterns, modules and starter templates. Pure functions, no DOM.
export type G=boolean[][];
export const blank=(w:number,h=w):G=>Array.from({length:h},()=>Array(w).fill(false));
export const dims=(g:G)=>({w:g[0]?.length||0,h:g.length});
export const count=(g:G)=>g.reduce((a,r)=>a+r.filter(Boolean).length,0);
const gen=(n:number,f:(x:number,y:number,c:number)=>boolean):G=>{const g=blank(n),c=(n-1)/2;for(let y=0;y<n;y++)for(let x=0;x<n;x++)g[y][x]=f(x,y,c);return g};
const polar=(x:number,y:number,c:number)=>({r:Math.hypot(x-c,y-c),a:Math.atan2(y-c,x-c)});
/** A star whose boundary runs between an outer radius at each tip and an inner radius in each valley. */
const starG=(n:number,k:number,inner:number)=>gen(n,(x,y,c)=>{const{r,a}=polar(x,y,c);const s=Math.PI*2/k;let t=((a+Math.PI/2+s/2)%s+s)%s-s/2;t=Math.abs(t)/(s/2);const R=(n/2-.3)*(1+(inner-1)*t);return r<=R});
export const PRE:Record<string,(n:number)=>G>={
 Circle:n=>gen(n,(x,y,c)=>Math.hypot(x-c,y-c)<=n/2-.4),
 Ring:n=>gen(n,(x,y,c)=>{const d=Math.hypot(x-c,y-c);return d<=n/2-.4&&d>=n/2-Math.max(2,n/6)-.6}),
 Diamond:n=>gen(n,(x,y,c)=>Math.abs(x-c)+Math.abs(y-c)<=n/2-.3),
 Cross:n=>{const t=Math.max(2,Math.round(n/5)),a=Math.floor((n-t)/2);return gen(n,(x,y)=>(x>=a&&x<a+t)||(y>=a&&y<a+t))},
 Arch:n=>gen(n,(x,y,c)=>{const top=Math.hypot(x-c,y-n/2)<=n/2-.4&&y<n/2;return top||(y>=n/2&&Math.abs(x-c)<=n/2-.4)}),
 // Two circles and the lines from them to the tip, so the dip at the top survives on small grids
 Heart:n=>gen(n,(x,y)=>{const u=Math.abs(x-(n-1)/2)/(n/2),v=(y-(n-1)/2)/(n/2);return (u-.47)**2+(v+.36)**2<=.53**2||(v>=0&&u<=.956*(.9-v))||(v>=-.36&&v<0&&u<=.47)}),
 Star:n=>starG(n,5,.45),
 Checker:n=>gen(n,(x,y)=>(x+y)%2===0),
 Flower:n=>gen(n,(x,y,c)=>{const{r,a}=polar(x,y,c);const R=(n/2-.3)*(.38+.62*Math.pow(Math.abs(Math.cos(2*a)),.7));return r<=R&&r>=n*.1}),
 Chevron:n=>gen(n,(x,y)=>{const t=Math.max(2,Math.round(n/6));const d=Math.abs(x-(n-1)/2);const k=(y-d+n*4)%(t*2);return k<t}),
 Wave:n=>gen(n,(x,y)=>{const t=Math.max(2,Math.round(n/6));const yy=n/2+Math.sin(x/n*Math.PI*3)*n*.2;return Math.abs(y-yy)<=t/2}),
 Tile:n=>{const h=Math.floor(n/2);return gen(n,(x,y)=>{const qx=x<h?x:n-1-x,qy=y<h?y:n-1-y;return Math.hypot(h-.5-qx,h-.5-qy)<=h-.2})},
 Rosette:n=>starG(n,8,.62),
};
export const PRESET_NAMES=Object.keys(PRE);
/** Centres a square preset inside a w x h grid. */
export function place(src:G,w:number,h:number):G{const o=blank(w,h);const sw=src[0].length,sh=src.length;const ox=Math.floor((w-sw)/2),oy=Math.floor((h-sh)/2);src.forEach((r,y)=>r.forEach((v,x)=>{const X=x+ox,Y=y+oy;if(v&&X>=0&&Y>=0&&X<w&&Y<h)o[Y][X]=true}));return o}
export const makePreset=(name:string,w:number,h=w):G=>place(PRE[name](Math.min(w,h)),w,h);
// ---- transforms
export const flipH=(g:G):G=>g.map(r=>[...r].reverse());
export const flipV=(g:G):G=>[...g].reverse().map(r=>[...r]);
export const rot90=(g:G):G=>{const{w,h}=dims(g);const o=blank(h,w);for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[x][h-1-y]=g[y][x];return o};
export const invert=(g:G):G=>g.map(r=>r.map(v=>!v));
export const clone=(g:G):G=>g.map(r=>[...r]);
export function bounds(g:G){let x1=1e9,y1=1e9,x2=-1,y2=-1;g.forEach((r,y)=>r.forEach((v,x)=>{if(v){x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y)}}));return x2<0?null:{x:x1,y:y1,w:x2-x1+1,h:y2-y1+1}}
export const crop=(g:G):G=>{const b=bounds(g);if(!b)return g;return g.slice(b.y,b.y+b.h).map(r=>r.slice(b.x,b.x+b.w))};
/** Nearest-neighbour resample of a whole grid. */
export function resample(g:G,w:number,h:number):G{const{w:sw,h:sh}=dims(g);const o=blank(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[y][x]=g[Math.min(sh-1,Math.floor(y*sh/h))][Math.min(sw-1,Math.floor(x*sw/w))];return o}
/** Resizing: keep the drawing as it is (cropped or padded), or scale it to the new grid. */
export function resizeGrid(g:G,w:number,h:number,mode:'keep'|'scale'|'clear'):G{
 if(mode==='clear')return blank(w,h);if(mode==='scale')return resample(g,w,h);
 const o=blank(w,h);const{w:sw,h:sh}=dims(g);const ox=Math.floor((w-sw)/2),oy=Math.floor((h-sh)/2);g.forEach((r,y)=>r.forEach((v,x)=>{const X=x+ox,Y=y+oy;if(v&&X>=0&&Y>=0&&X<w&&Y<h)o[Y][X]=true}));return o}
/** Trims empty rows and columns, then scales the drawing to fill the grid (keeping proportions, with `pad` empty cells around it). */
export function fitToGrid(g:G,pad=0):G{const{w,h}=dims(g);const c=crop(g);if(!bounds(g))return g;const aw=Math.max(1,w-2*pad),ah=Math.max(1,h-2*pad);const k=Math.min(aw/c[0].length,ah/c.length);const nw=Math.max(1,Math.round(c[0].length*k)),nh=Math.max(1,Math.round(c.length*k));return place(resample(c,nw,nh),w,h)}
export function flood(g:G,x:number,y:number,v:boolean):G{const{w,h}=dims(g);if(!g[y]||g[y][x]===undefined||g[y][x]===v)return g;const o=clone(g),from=g[y][x];const st:[number,number][]=[[x,y]];while(st.length){const[a,b]=st.pop()!;if(a<0||b<0||a>=w||b>=h||o[b][a]!==from)continue;o[b][a]=v;st.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}return o}
// ---- symmetry
export type Sym='none'|'v'|'h'|'both'|'rad4'|'rad8';
export const SYMS:[Sym,string,boolean][]=[['none','No symmetry',false],['v','Vertical axis (left / right)',false],['h','Horizontal axis (top / bottom)',false],['both','Both axes (four-way)',false],['rad4','Radial ×4 (square grids)',true],['rad8','Radial ×8 with mirror (square grids)',true]];
export function symPoints(x:number,y:number,w:number,h:number,s:Sym):[number,number][]{
 const mx=w-1,my=h-1;const p:[number,number][]=[[x,y]];
 if(s==='v'||s==='both')p.push([mx-x,y]);if(s==='h'||s==='both')p.push([x,my-y]);if(s==='both')p.push([mx-x,my-y]);
 if((s==='rad4'||s==='rad8')&&w===h){const m=w-1;p.push([m-y,x],[m-x,m-y],[y,m-x]);if(s==='rad8')p.push([m-x,y],[x,m-y],[y,x],[m-y,m-x])}
 return p.filter((q,i)=>p.findIndex(o=>o[0]===q[0]&&o[1]===q[1])===i)}
/** Cells on the straight line between two cells, so quick strokes leave no gaps. */
export function line(x0:number,y0:number,x1:number,y1:number):[number,number][]{const o:[number,number][]=[];let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy;for(;;){o.push([x0,y0]);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}return o}
// ---- patterns
export type PatMode='repeat'|'mirror'|'rotate'|'alt'|'halfdrop'|'offset';
export type PatOpt={mode:PatMode;cols:number;rows:number;gx:number;gy:number};
export const PAT_DEF:PatOpt={mode:'repeat',cols:2,rows:2,gx:0,gy:0};
export const PAT_MODES:[PatMode,string,string][]=[['repeat','Repeat','The tile again and again.'],['mirror','Mirror repeat','Each neighbour is a mirror image, so seams line up.'],['rotate','Rotational repeat','Tiles turn 90° around each corner (square tiles only).'],['alt','Alternating tile','Every other tile is inverted.'],['halfdrop','Half-drop','Alternate columns slide down by half a tile.'],['offset','Offset repeat','Alternate rows slide across by half a tile.']];
export function makePattern(tile:G,o:PatOpt):G{
 const{w:tw,h:th}=dims(tile);if(!tw||!th)return tile;const cols=Math.max(1,o.cols),rows=Math.max(1,o.rows);const W=cols*(tw+o.gx)-o.gx,H=rows*(th+o.gy)-o.gy;const out=blank(W,H);
 const sq=tw===th;
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  let t=tile;
  if(o.mode==='mirror'){if(c%2)t=flipH(t);if(r%2)t=flipV(t)}
  else if(o.mode==='rotate'&&sq){const k=(c%2)+(r%2)*2;const rot=[0,1,3,2][k];for(let i=0;i<rot;i++)t=rot90(t)}
  else if(o.mode==='alt'&&(c+r)%2)t=invert(t);
  const ox=c*(tw+o.gx)+(o.mode==='offset'&&r%2?Math.floor(tw/2):0),oy=r*(th+o.gy)+(o.mode==='halfdrop'&&c%2?Math.floor(th/2):0);
  t.forEach((row,y)=>row.forEach((v,x)=>{if(!v)return;const X=(ox+x)%W,Y=(oy+y)%H;out[Y][X]=true}))}
 return out}
// ---- modules for the Modular System
export type Mod={id:string;name:string;make:(s:number)=>G};
const q=(s:number,f:(x:number,y:number,s:number)=>boolean):G=>gen(s,(x,y)=>f(x,y,s));
export const MODULES:Mod[]=[
 {id:'square',name:'Block',make:s=>q(s,()=>true)},
 {id:'quarter',name:'Quarter circle',make:s=>q(s,(x,y,s)=>Math.hypot(x+.5,y+.5)<=s-.2)},
 {id:'half',name:'Half circle',make:s=>q(s,(x,y,s)=>Math.hypot(x-(s-1)/2,y+.5)<=s/2+.2)},
 {id:'tri',name:'Triangle',make:s=>q(s,(x,y)=>x>=y)},
 {id:'diamond',name:'Diamond',make:s=>q(s,(x,y,s)=>Math.abs(x-(s-1)/2)+Math.abs(y-(s-1)/2)<=s/2-.2)},
 {id:'arch',name:'Arch',make:s=>q(s,(x,y,s)=>y>=s/2?Math.abs(x-(s-1)/2)<=s/2-.2:Math.hypot(x-(s-1)/2,y-s/2)<=s/2-.2)},
 {id:'leaf',name:'Leaf',make:s=>q(s,(x,y,s)=>Math.hypot(x+.5,y+.5)<=s-.2&&Math.hypot(x-s+.5,y-s+.5)<=s-.2)},
 {id:'ringq',name:'Quarter ring',make:s=>q(s,(x,y,s)=>{const d=Math.hypot(x+.5,y+.5);return d<=s-.2&&d>=s*.5})},
 {id:'stripe',name:'Stripe',make:s=>q(s,(_,y,s)=>y>=Math.floor(s/3)&&y<Math.ceil(s*2/3))},
];
export function xform(g:G,rot:number,mirror:boolean):G{let o=g;for(let i=0;i<((rot%4)+4)%4;i++)o=rot90(o);return mirror?flipH(o):o}
/** Stamps a small grid onto a bigger one at (x,y). `replace` clears the covered area first. */
export function stamp(dst:G,src:G,x:number,y:number,replace:boolean):G{const o=clone(dst);const{w,h}=dims(dst);src.forEach((r,j)=>r.forEach((v,i)=>{const X=x+i,Y=y+j;if(X<0||Y<0||X>=w||Y>=h)return;if(replace)o[Y][X]=v;else if(v)o[Y][X]=true}));return o}
// ---- starter templates (real editable data)
export type Tpl={id:string;name:string;cat:string;desc:string;mode:'grid'|'vector'|'3d';info:string;n:number;sym:Sym;build:(n:number)=>G;vector?:string;surf?:'smooth'|'blocks';mat?:string};
const rows=(a:string[]):G=>a.map(r=>[...r].map(c=>c==='X'));
const LETTER_A=rows(['......XXXX......','.....XXXXXX.....','.....XXXXXX.....','....XXX..XXX....','....XXX..XXX....','...XXX....XXX...','...XXX....XXX...','..XXX......XXX..','..XXXXXXXXXXXX..','..XXXXXXXXXXXX..','.XXX........XXX.','.XXX........XXX.','XXX..........XXX','XXX..........XXX','XXX..........XXX','XXX..........XXX']);
const mirrorQ=(f:(n:number)=>G):((n:number)=>G)=>n=>{const g=f(n);const h=Math.ceil(n/2);const o=blank(n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x<h?x:n-1-x,Y=y<h?y:n-1-y;o[y][x]=g[Y][X]}return o};
export const TEMPLATES:Tpl[]=[
 {id:'flower',name:'Geometric flower',cat:'Geometric Forms',desc:'Four-petal flower with a hollow centre.',mode:'grid',info:'Grid 16 × 16',n:16,sym:'both',build:n=>PRE.Flower(n)},
 {id:'rosette',name:'Eight-point rosette',cat:'Islamic Geometric Patterns',desc:'An eight-pointed star, the root of many Islamic geometric patterns.',mode:'grid',info:'Grid 24 × 24',n:24,sym:'rad8',build:n=>PRE.Rosette(n)},
 {id:'tile',name:'Quarter-circle tile',cat:'Modular Symbols',desc:'Four quarter-circle modules meeting at the centre.',mode:'grid',info:'Grid 16 × 16',n:16,sym:'both',build:n=>PRE.Tile(n)},
 {id:'letter-a',name:'Letter A',cat:'Letterforms',desc:'A blocky capital A, ready to extrude.',mode:'grid',info:'Grid 16 × 16',n:16,sym:'none',build:n=>place(LETTER_A,n,n)},
 {id:'heart',name:'Heart',cat:'Icon Shapes',desc:'A simple heart icon.',mode:'grid',info:'Grid 24 × 24',n:24,sym:'v',build:n=>PRE.Heart(n)},
 {id:'arch',name:'Arch',cat:'Simple Architectural Forms',desc:'A doorway arch you can turn into a building block.',mode:'grid',info:'Grid 16 × 16',n:16,sym:'v',build:n=>PRE.Arch(n)},
 {id:'chevron',name:'Chevron tile',cat:'Repeating Patterns',desc:'A repeating chevron, good for pattern work.',mode:'grid',info:'Grid 16 × 16',n:16,sym:'none',build:n=>PRE.Chevron(n)},
 {id:'checker',name:'Checkerboard',cat:'Repeating Patterns',desc:'The simplest tile: alternate cells.',mode:'grid',info:'Grid 8 × 8',n:8,sym:'none',build:n=>PRE.Checker(n)},
 {id:'diamond',name:'Diamond mirror',cat:'Symmetrical Forms',desc:'A diamond with a cut-out cross, drawn with four-way symmetry.',mode:'grid',info:'Grid 16 × 16',n:16,sym:'both',build:mirrorQ(n=>{const d=PRE.Diamond(n);const c=PRE.Cross(n);return d.map((r,y)=>r.map((v,x)=>v&&!(c[y][x]&&Math.abs(x-(n-1)/2)<n/5&&Math.abs(y-(n-1)/2)<n/5)))})},
 {id:'ring3d',name:'Ring emblem',cat:'3D Emblems',desc:'A ring standing as a clay object.',mode:'3d',info:'3D · Clay',n:16,sym:'rad4',build:n=>PRE.Ring(n),mat:'Matte Clay'},
 {id:'star3d',name:'Star emblem',cat:'3D Emblems',desc:'A five-point star in polished gold.',mode:'3d',info:'3D · Gold',n:24,sym:'none',build:n=>PRE.Star(n),mat:'Polished Gold'},
 {id:'voxel',name:'Block cross',cat:'Block/Voxel Forms',desc:'A cross built from one box per cell.',mode:'3d',info:'3D · Blocks',n:12,sym:'both',build:n=>PRE.Cross(n),surf:'blocks',mat:'Gloss Plastic'},
 {id:'wave',name:'Wave band',cat:'Organic Grid Forms',desc:'A soft wave drawn on a grid.',mode:'grid',info:'Grid 32 × 32',n:32,sym:'none',build:n=>PRE.Wave(n)},
 {id:'vheart',name:'Vector heart',cat:'Icon Shapes',desc:'A smooth Bézier heart you can edit node by node.',mode:'vector',info:'Vector · 1 path',n:16,sym:'none',build:n=>blank(n),vector:'M200 352C80 264 32 192 32 128 32 72 72 36 120 36c32 0 60 16 80 48 20-32 48-48 80-48 48 0 88 36 88 92 0 64-48 136-168 224z'},
 {id:'vleaf',name:'Vector leaf',cat:'Abstract Geometry',desc:'A leaf outline made of two curves.',mode:'vector',info:'Vector · 1 path',n:16,sym:'none',build:n=>blank(n),vector:'M48 352C48 160 160 48 352 48 352 240 240 352 48 352z'},
 {id:'vstar',name:'Vector star',cat:'Abstract Geometry',desc:'A five-point star made of straight segments.',mode:'vector',info:'Vector · 1 path',n:16,sym:'none',build:n=>blank(n),vector:'M200 24L252 136L376 152L284 236L308 360L200 300L92 360L116 236L24 152L148 136z'},
];
export const TPL_CATS=['Geometric Forms','Islamic Geometric Patterns','Modular Symbols','Letterforms','Icon Shapes','Repeating Patterns','Symmetrical Forms','Abstract Geometry','3D Emblems','Block/Voxel Forms','Organic Grid Forms','Simple Architectural Forms'];
