// Cubic Bézier path helpers for the Logo lab pen tool. Node coordinates are absolute canvas units; handles are offsets from the node.
export type Nd={x:number;y:number;ix:number;iy:number;ox:number;oy:number;smooth:boolean};
export const node=(x:number,y:number):Nd=>({x,y,ix:0,iy:0,ox:0,oy:0,smooth:false});
const f=(n:number)=>+n.toFixed(2);
const straight=(a:Nd,b:Nd)=>!a.ox&&!a.oy&&!b.ix&&!b.iy;
export function pathD(n:Nd[],closed:boolean){
 if(!n.length)return'';let d=`M${f(n[0].x)} ${f(n[0].y)}`;
 const seg=(a:Nd,b:Nd)=>straight(a,b)?`L${f(b.x)} ${f(b.y)}`:`C${f(a.x+a.ox)} ${f(a.y+a.oy)} ${f(b.x+b.ix)} ${f(b.y+b.iy)} ${f(b.x)} ${f(b.y)}`;
 for(let i=1;i<n.length;i++)d+=seg(n[i-1],n[i]);
 if(closed&&n.length>2)d+=seg(n[n.length-1],n[0])+'Z';return d}
export function bez(a:Nd,b:Nd,t:number):[number,number]{
 const p0=[a.x,a.y],p1=[a.x+a.ox,a.y+a.oy],p2=[b.x+b.ix,b.y+b.iy],p3=[b.x,b.y],u=1-t;
 return[0,1].map(k=>u*u*u*p0[k]+3*u*u*t*p1[k]+3*u*t*t*p2[k]+t*t*t*p3[k]) as [number,number]}
const segs=(n:Nd[],closed:boolean):[Nd,Nd,number][]=>{const o:[Nd,Nd,number][]=[];for(let i=1;i<n.length;i++)o.push([n[i-1],n[i],i-1]);if(closed&&n.length>2)o.push([n[n.length-1],n[0],n.length-1]);return o};
export function pathBox(n:Nd[],closed:boolean,dx=0,dy=0){
 if(!n.length)return{cx:300,cy:300,w:0,h:0};let x1=1e9,y1=1e9,x2=-1e9,y2=-1e9;
 const add=(p:[number,number])=>{x1=Math.min(x1,p[0]);x2=Math.max(x2,p[0]);y1=Math.min(y1,p[1]);y2=Math.max(y2,p[1])};
 n.forEach(m=>add([m.x,m.y]));for(const[a,b]of segs(n,closed))for(let i=1;i<24;i++)add(bez(a,b,i/24));
 return{cx:(x1+x2)/2+dx,cy:(y1+y2)/2+dy,w:x2-x1,h:y2-y1}}
// nearest point on the path to (px,py): returns segment start index, t, and distance
export function nearest(n:Nd[],closed:boolean,px:number,py:number){
 let best={seg:-1,t:0,d:1e9};
 for(const[a,b,i]of segs(n,closed))for(let k=0;k<=40;k++){const t=k/40;const p=bez(a,b,t);const d=Math.hypot(p[0]-px,p[1]-py);if(d<best.d)best={seg:i,t,d}}
 return best}
// split a segment at t with de Casteljau, keeping the curve shape
export function insertAt(n:Nd[],seg:number,t:number):Nd[]{
 const a=n[seg],b=n[(seg+1)%n.length];
 const P0=[a.x,a.y],P1=[a.x+a.ox,a.y+a.oy],P2=[b.x+b.ix,b.y+b.iy],P3=[b.x,b.y];
 const L=(p:number[],q:number[])=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
 const A=L(P0,P1),B=L(P1,P2),C=L(P2,P3),D=L(A,B),E=L(B,C),M=L(D,E);
 const flat=straight(a,b);
 const m:Nd={x:M[0],y:M[1],ix:flat?0:D[0]-M[0],iy:flat?0:D[1]-M[1],ox:flat?0:E[0]-M[0],oy:flat?0:E[1]-M[1],smooth:!flat};
 const out=n.map(q=>({...q}));
 if(!flat){out[seg]={...a,ox:A[0]-a.x,oy:A[1]-a.y};const bi=(seg+1)%n.length;out[bi]={...b,ix:C[0]-b.x,iy:C[1]-b.y}}
 out.splice(seg+1,0,m);return out}
