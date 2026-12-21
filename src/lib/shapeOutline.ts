// Pure outline tracing for the Shape lab (no three.js), so it can load with the main bundle.
export type Pt=[number,number];
export type Loop={outer:Pt[];holes:Pt[][]};
export const area=(p:Pt[])=>{let a=0;for(let i=0;i<p.length;i++){const[x1,y1]=p[i],[x2,y2]=p[(i+1)%p.length];a+=x1*y2-x2*y1}return a/2};
export const inside=(pt:Pt,poly:Pt[])=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>pt[1])!==(yj>pt[1])&&pt[0]<(xj-xi)*(pt[1]-yi)/(yj-yi)+xi)c=!c}return c};
/** Boundary loops of the filled cells in grid corner coordinates (x right, y down). Cells that only touch at a corner become separate loops. */
export function outlines(g:boolean[][]):Loop[]{
 const n=g.length,m=g[0]?.length||0;const f=(x:number,y:number)=>y>=0&&y<n&&x>=0&&x<m&&g[y][x];
 type E={a:Pt;b:Pt;used:boolean};const es:E[]=[];const out=new Map<string,E[]>();const key=(p:Pt)=>p[0]+','+p[1];
 const add=(a:Pt,b:Pt)=>{const e={a,b,used:false};es.push(e);const k=key(a);(out.get(k)||out.set(k,[]).get(k)!).push(e)};
 for(let y=0;y<n;y++)for(let x=0;x<m;x++)if(g[y][x]){if(!f(x,y-1))add([x,y],[x+1,y]);if(!f(x+1,y))add([x+1,y],[x+1,y+1]);if(!f(x,y+1))add([x+1,y+1],[x,y+1]);if(!f(x-1,y))add([x,y+1],[x,y])}
 const loops:Pt[][]=[];
 for(const s of es){if(s.used)continue;const pts:Pt[]=[];let e=s;
  while(true){e.used=true;pts.push(e.a);const cand=(out.get(key(e.b))||[]).filter(q=>!q.used);if(!cand.length)break;const dx=e.b[0]-e.a[0],dy=e.b[1]-e.a[1];let best=cand[0],bs=-9;for(const q of cand){const ex=q.b[0]-q.a[0],ey=q.b[1]-q.a[1];const cr=dx*ey-dy*ex;if(cr>bs){bs=cr;best=q}}e=best;if(e===s)break}
  loops.push(pts)}
 const clean=loops.map(l=>l.filter((p,i)=>{const a=l[(i+l.length-1)%l.length],b=l[(i+1)%l.length];return(p[0]-a[0])*(b[1]-p[1])-(p[1]-a[1])*(b[0]-p[0])!==0}));
 const outer=clean.filter(l=>l.length>=3&&area(l)>0),holes=clean.filter(l=>l.length>=3&&area(l)<0);
 const res:Loop[]=outer.map(o=>({outer:o,holes:[]}));
 for(const h of holes){const mid:Pt=[(h[0][0]+h[1][0])/2,(h[0][1]+h[1][1])/2];let best=-1,ba=Infinity;res.forEach((r,i)=>{const a=area(r.outer);if(a<ba&&inside(mid,r.outer)){ba=a;best=i}});if(best>=0)res[best].holes.push(h)}
 return res}
