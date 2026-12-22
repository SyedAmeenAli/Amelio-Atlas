// Dimensional drawings: turns an interface part into a technical sheet (plan view, layers, corner and shadow details, size table, formulas, checks).
// The sheet style follows the idea of the MIT-licensed skill github.com/enesozturk/dimensional-drawing. This code is original.
export type Shadow={y:number;bl:number;sp:number;op:number};
export type Mode='FILL'|'HUG'|'FIXED';
export type Part={id:string;label:string;kind:'text'|'icon'|'box'|'media';x:number;y:number;w:number;h:number;r?:number;m:Mode};
/** Rows run top to bottom. The parts of one row run left to right. All positions are px from the part's own top-left corner. */
export type Geo={name:string;w:number;h:number;wm:Mode;hm:Mode;r:number;b:number;sh:Shadow|null;tap:boolean;rows:Part[][];more?:number};
export type Show='codes'|'px'|'both';export type Theme='paper'|'white'|'blueprint';
export type Look={show:Show;theme:Theme;labels?:Record<string,string>;notes?:string;date?:string};
const n1=(v:number)=>String(Math.round(v*10)/10);

// ---------- ready-made parts ----------
export type Field=[key:string,label:string,min:number,max:number];
export type Preset={id:string;name:string;what:string;fields:Field[];def:Record<string,number>;geo:(p:Record<string,number>)=>Geo};
type It={l:string;k:Part['kind'];w:number|'fill';h:number;r?:number;m?:Mode};
/** Lays out rows of items like a column of flex rows. */
function lay(name:string,o:{w:number|'hug';px:number;py:number;pb?:number;gap:number|number[];r:number;b?:number;sh?:Shadow|null;tap?:boolean;h?:number},rows:{items:It[];gap?:number}[]):Geo{
 const need=(r:{items:It[];gap?:number})=>r.items.reduce((n,i)=>n+(i.w==='fill'?0:i.w),0)+(r.items.length-1)*(r.gap||0);
 const w=o.w==='hug'?2*o.px+Math.max(...rows.map(need)):o.w;let y=o.py;const out:Part[][]=[];
 rows.forEach((r,ri)=>{const hh=Math.max(...r.items.map(i=>i.h)),fills=r.items.filter(i=>i.w==='fill').length,free=Math.max(0,w-2*o.px-need(r));let x=o.px;
  out.push(r.items.map((i,ii)=>{const iw=i.w==='fill'?free/fills:i.w;const p:Part={id:ri+'.'+ii,label:i.l,kind:i.k,x,y:y+(hh-i.h)/2,w:iw,h:i.h,r:i.r===undefined?undefined:Math.min(i.r,i.h/2),m:i.m||(i.w==='fill'?'FILL':i.k==='text'?'HUG':'FIXED')};x+=iw+(r.gap||0);return p}));
  y+=hh+(ri<rows.length-1?(Array.isArray(o.gap)?o.gap[ri]:o.gap):0)});
 const h=o.h??y+(o.pb??o.py);
 if(o.h!==undefined){const d=(o.h-(y+o.py))/2;out.forEach(r=>r.forEach(p=>{p.y+=d}))}
 return{name,w,h,wm:o.w==='hug'?'HUG':'FILL',hm:o.h===undefined?'HUG':'FIXED',r:Math.min(o.r,h/2),b:o.b||0,sh:o.sh&&(o.sh.op>0)?o.sh:null,tap:!!o.tap,rows:out}}
const shF:Field[]=[['sy','Shadow distance',0,60],['sb','Shadow blur',0,120],['so','Shadow strength %',0,60]];
const sh=(p:Record<string,number>):Shadow=>({y:p.sy,bl:p.sb,sp:0,op:p.so/100});
const F={px:['px','Side padding',0,64] as Field,py:['py','Top and bottom padding',0,64] as Field,g:['g','Gap',0,48] as Field,r:['r','Corner radius',0,60] as Field,b:['b','Border',0,8] as Field,i:['i','Icon size',8,64] as Field,t:['t','Text line height',12,48] as Field,w:['w','Width',80,1200] as Field};
export const PRESETS:Preset[]=[
 {id:'button',name:'Button',what:'Icon and label',fields:[F.px,F.py,F.g,F.i,F.t,['tw','Label width',20,240],F.r,F.b],def:{px:20,py:12,g:8,i:20,t:24,tw:88,r:12,b:0},
  geo:p=>lay('Button',{w:'hug',px:p.px,py:p.py,gap:0,r:p.r,b:p.b,tap:true},[{gap:p.g,items:[{l:'ICON',k:'icon',w:p.i,h:p.i},{l:'LABEL SLOT',k:'text',w:p.tw,h:p.t}]}])},
 {id:'card',name:'Card',what:'Picture, title, text and action',fields:[F.w,F.px,F.g,['mh','Picture height',40,400],['t1','Title line height',16,60],['t2','Text height',16,160],['bh','Button height',24,72],F.r,['r2','Inner radius',0,48],F.b,...shF],def:{w:320,px:16,g:12,mh:168,t1:28,t2:48,bh:44,r:24,r2:8,b:1,sy:12,sb:32,so:16},
  geo:p=>lay('Card',{w:p.w,px:p.px,py:p.px,gap:p.g,r:p.r,b:p.b,sh:sh(p)},[{items:[{l:'MEDIA SLOT',k:'media',w:'fill',h:p.mh,r:p.r2}]},{items:[{l:'TITLE SLOT',k:'text',w:'fill',h:p.t1}]},{items:[{l:'TEXT SLOT',k:'text',w:'fill',h:p.t2}]},{items:[{l:'ACTION',k:'box',w:'fill',h:p.bh,r:p.r2}]}])},
 {id:'dialog',name:'Dialog',what:'Title, message and two actions',fields:[F.w,F.px,F.g,['t1','Title line height',16,60],['t2','Message height',16,200],F.i,['bh','Button height',24,72],['bw','Button width',40,240],['bg','Gap between buttons',0,40],F.r,['r2','Button radius',0,40],F.b,...shF],def:{w:440,px:24,g:16,t1:28,t2:48,i:24,bh:44,bw:112,bg:12,r:28,r2:12,b:0,sy:24,sb:64,so:24},
  geo:p=>lay('Dialog',{w:p.w,px:p.px,py:p.px,gap:p.g,r:p.r,b:p.b,sh:sh(p)},[{gap:p.g,items:[{l:'TITLE SLOT',k:'text',w:'fill',h:p.t1},{l:'CLOSE',k:'icon',w:p.i,h:p.i}]},{items:[{l:'MESSAGE SLOT',k:'text',w:'fill',h:p.t2}]},{gap:p.bg,items:[{l:'FREE SPACE',k:'text',w:'fill',h:p.bh},{l:'SECONDARY',k:'box',w:p.bw,h:p.bh,r:p.r2},{l:'PRIMARY',k:'box',w:p.bw,h:p.bh,r:p.r2}]}])},
 {id:'field',name:'Text field',what:'Leading icon, value and clear button',fields:[F.w,F.px,F.py,F.g,F.i,F.t,F.r,F.b],def:{w:320,px:14,py:12,g:10,i:20,t:24,r:12,b:1},
  geo:p=>lay('Text field',{w:p.w,px:p.px,py:p.py,gap:0,r:p.r,b:p.b,tap:true},[{gap:p.g,items:[{l:'ICON',k:'icon',w:p.i,h:p.i},{l:'VALUE SLOT',k:'text',w:'fill',h:p.t},{l:'CLEAR',k:'icon',w:p.i,h:p.i}]}])},
 {id:'nav',name:'Navigation bar',what:'Logo, links and one action',fields:[F.w,['h','Bar height',40,120],F.px,F.g,['lw','Logo width',24,240],['lh','Logo height',12,60],['kw','Links width',40,480],['bw','Button width',40,200],['bh','Button height',24,64],F.r,['r2','Button radius',0,32],F.b],def:{w:960,h:76,px:24,g:32,lw:112,lh:24,kw:320,bw:120,bh:44,r:0,r2:10,b:1},
  geo:p=>lay('Navigation bar',{w:p.w,px:p.px,py:0,h:Math.max(p.h,p.bh,p.lh),gap:0,r:p.r,b:p.b},[{gap:p.g,items:[{l:'LOGO SLOT',k:'media',w:p.lw,h:p.lh},{l:'LINKS SLOT',k:'text',w:p.kw,h:24},{l:'FREE SPACE',k:'text',w:'fill',h:24},{l:'ACTION',k:'box',w:p.bw,h:p.bh,r:p.r2}]}])},
 {id:'row',name:'List row',what:'Avatar, two lines and detail',fields:[F.w,F.px,F.py,F.g,['i','Avatar size',16,96],['t','Text height (two lines)',16,80],['mw','Detail width',12,160],F.r,F.b],def:{w:360,px:16,py:12,g:12,i:44,t:42,mw:48,r:0,b:0},
  geo:p=>lay('List row',{w:p.w,px:p.px,py:p.py,gap:0,r:p.r,b:p.b,tap:true},[{gap:p.g,items:[{l:'AVATAR',k:'media',w:p.i,h:p.i,r:999},{l:'NAME + DETAIL',k:'text',w:'fill',h:p.t},{l:'META',k:'text',w:p.mw,h:20}]}])},
 {id:'toggle',name:'Toggle',what:'Track and knob',fields:[['w','Track width',28,120],['k','Knob size',10,60],['px','Gap around the knob',0,12],F.b],def:{w:52,k:28,px:2,b:0},
  geo:p=>({...lay('Toggle',{w:p.w,px:p.px,py:p.px,gap:0,r:999,b:p.b,tap:true},[{gap:0,items:[{l:'KNOB',k:'box',w:p.k,h:p.k,r:999},{l:'TRAVEL',k:'text',w:'fill',h:p.k}]}]),wm:'FIXED',hm:'FIXED'})},
 {id:'tabs',name:'Tab bar',what:'Four equal tabs for a phone',fields:[F.w,F.py,F.px,F.g,F.i,['t','Label line height',12,28],F.b],def:{w:390,py:10,px:12,g:4,i:24,t:16,b:1},
  geo:p=>lay('Tab bar',{w:p.w,px:p.px,py:p.py,gap:p.g,r:0,b:p.b,tap:true},[{gap:0,items:[1,2,3,4].map(n=>({l:'ICON '+n,k:'media' as const,w:'fill' as const,h:p.i}))},{gap:0,items:[1,2,3,4].map(n=>({l:'LABEL '+n,k:'text' as const,w:'fill' as const,h:p.t}))}])},
 {id:'toast',name:'Toast',what:'Short message with an undo',fields:[F.w,F.px,F.py,F.g,F.i,F.t,['bw','Action width',24,160],['bh','Action height',20,60],F.r,['r2','Action radius',0,30],...shF],def:{w:400,px:16,py:12,g:12,i:20,t:24,bw:64,bh:32,r:16,r2:8,sy:8,sb:24,so:20},
  geo:p=>lay('Toast',{w:p.w,px:p.px,py:p.py,gap:0,r:p.r,sh:sh(p)},[{gap:p.g,items:[{l:'ICON',k:'icon',w:p.i,h:p.i},{l:'MESSAGE SLOT',k:'text',w:'fill',h:p.t},{l:'UNDO',k:'box',w:p.bw,h:p.bh,r:p.r2}]}])},
 {id:'chip',name:'Chip',what:'Label with a remove icon',fields:[F.px,F.py,F.g,F.i,F.t,['tw','Label width',16,200],F.b],def:{px:12,py:6,g:6,i:16,t:20,tw:56,b:1},
  geo:p=>lay('Chip',{w:'hug',px:p.px,py:p.py,gap:0,r:999,b:p.b,tap:true},[{gap:p.g,items:[{l:'LABEL SLOT',k:'text',w:p.tw,h:p.t},{l:'REMOVE',k:'icon',w:p.i,h:p.i}]}])}];

// ---------- measuring real HTML ----------
/** Reads sizes from a rendered element. Text becomes a “slot”: only its box is kept, never its words. */
export function measure(root:Element,name:string,wide=0):Geo{
 const win=root.ownerDocument.defaultView!;const cs=(e:Element)=>win.getComputedStyle(e);const N=(v:string)=>parseFloat(v)||0;const B=root.getBoundingClientRect(),c0=cs(root);
 const clear=(c:string)=>c==='transparent'||/,\s*0\)$/.test(c);const seen=(e:Element)=>{const r=e.getBoundingClientRect(),c=cs(e);return r.width>1&&r.height>1&&c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>.02&&!/^(SCRIPT|STYLE|BR|TEMPLATE)$/.test(e.tagName)&&!(c.position==='absolute'&&r.width<=2)};
 const painted=(e:Element)=>{const c=cs(e);return !clear(c.backgroundColor)||c.backgroundImage!=='none'||N(c.borderTopWidth)>0&&!clear(c.borderTopColor)&&N(c.borderLeftWidth)>0||c.boxShadow!=='none'};
 const rad=(e:Element,r:DOMRect)=>{const v=cs(e).borderTopLeftRadius.split(' ')[0];return Math.min(v.endsWith('%')?N(v)/100*r.width:N(v),r.width/2,r.height/2)};
 const words=(e:Element)=>[...e.childNodes].some(n=>n.nodeType===3&&!!n.textContent!.trim());
 const flat:{e:Element;b:DOMRect;k:Part['kind'];l:string}[]=[];const REP=/^(IMG|SVG|VIDEO|CANVAS|PICTURE|IFRAME)$/i,CTL=/^(INPUT|TEXTAREA|SELECT|PROGRESS|METER)$/;
 const walk=(e:Element)=>{for(const k of [...e.children]){if(!seen(k))continue;const b=k.getBoundingClientRect();const T=k.tagName.toUpperCase();
   if(REP.test(T)){const ic=Math.max(b.width,b.height)<=48;flat.push({e:k,b,k:ic?'icon':'media',l:ic?'ICON':'MEDIA SLOT'});continue}
   if(CTL.test(T)){const t=(k as HTMLInputElement).type;flat.push({e:k,b,k:'box',l:t==='checkbox'||t==='radio'?'CONTROL':'FIELD'});continue}
   if(painted(k)){const act=/^(BUTTON|A)$/.test(T)||k.getAttribute('role')==='button';flat.push({e:k,b,k:'box',l:act?'ACTION':b.width<=64&&Math.abs(b.width-b.height)<2?'AVATAR':words(k)?'TAG':'PANEL'});continue}
   if(words(k)||!k.children.length){if(!k.textContent!.trim())continue;flat.push({e:k,b,k:'text',l:/^H[1-6]$/.test(T)||N(cs(k).fontWeight)>=600?'TITLE SLOT':T==='A'?'LINK SLOT':'TEXT SLOT'});continue}
   walk(k)}};
 walk(root);if(!flat.length&&root.textContent!.trim()){const rg=root.ownerDocument.createRange();rg.selectNodeContents(root);flat.push({e:root,b:rg.getBoundingClientRect(),k:'text',l:'LABEL SLOT'})}
 // rows = parts that share a height band; inside a row, parts stacked over each other become one slot
 const rows:(typeof flat)[]=[];for(const f of [...flat].sort((a,b)=>b.b.height-a.b.height)){const r=rows.find(q=>{const t=Math.min(...q.map(x=>x.b.top)),u=Math.max(...q.map(x=>x.b.bottom));return Math.min(u,f.b.bottom)-Math.max(t,f.b.top)>f.b.height*.5});if(r)r.push(f);else rows.push([f])}
 const cx=[N(c0.paddingLeft)+N(c0.borderLeftWidth),N(c0.paddingRight)+N(c0.borderRightWidth)],inner=B.width-cx[0]-cx[1];
 const out=rows.map(r=>{const m:{b:[number,number,number,number];f:typeof flat}[]=[];for(const f of [...r].sort((a,b)=>a.b.left-b.b.left)){const q=m.find(x=>Math.min(x.b[2],f.b.right)-Math.max(x.b[0],f.b.left)>1);if(q){q.b=[Math.min(q.b[0],f.b.left),Math.min(q.b[1],f.b.top),Math.max(q.b[2],f.b.right),Math.max(q.b[3],f.b.bottom)];q.f.push(f)}else m.push({b:[f.b.left,f.b.top,f.b.right,f.b.bottom],f:[f]})}
  return m.map(({b,f}):Omit<Part,'id'>=>{const one=f.length===1,w=b[2]-b[0];return{label:one?f[0].l:[...new Set(f.sort((p,q)=>p.b.top-q.b.top).map(z=>z.l.replace(' SLOT','')))].join(' + '),kind:one?f[0].k:'text',x:b[0]-B.left,y:b[1]-B.top,w,h:b[3]-b[1],r:one&&f[0].k!=='text'?rad(f[0].e,f[0].b):undefined,m:w>inner*.92?'FILL':f[0].k==='text'?'HUG':'FIXED'}})}).sort((a,b)=>a[0].y-b[0].y);
 const max=9;const cut=out.slice(0,max);let s:Shadow|null=null;for(const m of c0.boxShadow.matchAll(/(rgba?\([^)]+\)|color\([^)]+\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px\s+(-?[\d.]+)px(\s+inset)?/g)){if(m[6])continue;const a=m[1].match(/[,/]\s*([\d.]+)\)$/);const op=/^rgba|\//.test(m[1])&&a?+a[1]:1;if(op>.01&&(!s||+m[4]>s.bl))s={y:+m[3],bl:+m[4],sp:+m[5],op}}
 return{name,w:B.width,h:B.height,wm:wide&&B.width>=wide-1?'FILL':'HUG',hm:'HUG',r:rad(root,B),b:N(c0.borderTopWidth),sh:s,tap:/^(BUTTON|A|INPUT)$/.test(root.tagName)||root.getAttribute('role')==='button',rows:cut.map((r,i)=>r.map((p,j)=>({...p,id:i+'.'+j}))),more:out.length>max?out.slice(max).flat().length:undefined}}
/** From a page body to the element worth drawing: skips empty wrappers. */
export function mainElement(body:Element):Element|null{
 const win=body.ownerDocument.defaultView!;let e:Element=body;for(let i=0;i<12;i++){const k=[...e.children].filter(x=>{const r=x.getBoundingClientRect();return r.width>1&&r.height>1&&!/^(SCRIPT|STYLE)$/.test(x.tagName)});if(e!==body){const c=win.getComputedStyle(e);if(!/,\s*0\)$|transparent/.test(c.backgroundColor)||c.backgroundImage!=='none'||c.boxShadow!=='none'||parseFloat(c.borderTopWidth)>0||parseFloat(c.paddingLeft)>0)return e}
  if(k.length!==1)return k.length?e:e===body?null:e;if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent!.trim()))return e;e=k[0]}return e}

// ---------- codes, formulas and checks ----------
export type Code={c:string;v:number;use:string[]};
export type Seg={c:string;a:number;b:number;free?:boolean};
export type Model={codes:Code[];v:Seg[];h:{y:number;segs:Seg[]}[];formulas:string[];checks:{ok:boolean;t:string}[];part:Record<string,{w:string;h:string;r?:string}>;corner:{p:Part;d:number;want:number}|null};
export function model(g:Geo,labels:Record<string,string>={}):Model{
 const codes:Code[]=[];const cnt:Record<string,number>={};const L=(p:Part)=>labels[p.id]||p.label;
 const code=(cat:string,v:number,use:string)=>{const q=Math.round(v*10)/10;let k=codes.find(x=>x.c.replace(/\d+$/,'')===cat&&x.v===q);if(!k){cnt[cat]=(cnt[cat]||0)+1;k={c:cat+cnt[cat],v:q,use:[]};codes.push(k)}if(use&&!k.use.includes(use))k.use.push(use);return k.c};
 const W=code('W',g.w,'Overall width'),H=code('H',g.h,'Overall height');const R0=g.r>0?code('R',g.r,'Outer corner'):'';if(g.b)code('B',g.b,'Border');
 const part:Model['part']={};const v:Seg[]=[],hs:Model['h']=[];let y=0;
 g.rows.forEach((r,i)=>{const t=Math.min(...r.map(p=>p.y)),b=Math.max(...r.map(p=>p.y+p.h));if(t-y>.4)v.push({c:code('S',t-y,i?'Gap between rows':'Top padding'),a:y,b:t});
  const tall=r.reduce((a,p)=>p.h>a.h?p:a);v.push({c:code(tall.kind==='icon'?'I':'H',b-t,L(tall)),a:Math.max(t,y),b});y=Math.max(y,b)});
 if(g.h-y>.4)v.push({c:code('S',g.h-y,'Bottom padding'),a:y,b:g.h});
 const keys=new Set<string>();g.rows.forEach(r=>{let x=0;const segs:Seg[]=[];r.forEach((p,j)=>{const k=p.kind==='icon'&&Math.abs(p.w-p.h)<1?'I':'W';
   if(p.x-x>.4)segs.push({c:code('S',p.x-x,j?'Gap between parts':'Left padding'),a:x,b:p.x});const free=p.m==='FILL';const c=free?'FILL':p.kind==='text'?'HUG':code(k,p.w,L(p));segs.push({c,a:p.x,b:p.x+p.w,free:free||p.kind==='text'});
   part[p.id]={w:c,h:code(k==='I'?'I':'H',p.h,L(p)),r:p.r?code('R',p.r,L(p)+' corner'):undefined};x=Math.max(x,p.x+p.w)});
  if(g.w-x>.4){const last=r[r.length-1];const pad=Math.abs(g.w-x-r[0].x)<1.1;segs.push({c:pad||last.m==='FILL'||r.length>1?code('S',g.w-x,'Right padding'):'FREE',a:x,b:g.w,free:!pad&&last.m!=='FILL'&&r.length<2})}
  const key=segs.map(s=>s.c).join();if(!keys.has(key)&&hs.length<3){keys.add(key);hs.push({y:Math.max(...r.map(p=>p.y+p.h)),segs})}});
 // formulas
 const sum=(s:Seg[])=>{const o:[string,number][]=[];s.forEach(q=>{const e=o.find(z=>z[0]===q.c);if(e)e[1]++;else o.push([q.c,1])});return o.map(([c,n])=>n>1?`${n}·${c}`:c).join(' + ')};
 const formulas:string[]=[];if(v.length>1)formulas.push(`${H} = ${sum(v)} = ${n1(g.h)}`);const score=(s:Seg[])=>s.length-(s.some(q=>q.c==='FREE')?50:0);const best=hs.reduce<Seg[]|null>((a,b)=>!a||score(b.segs)>score(a)?b.segs:a,null);
 if(best){const fr=best.filter(s=>s.free),fx=best.filter(s=>!s.free);if(g.wm==='HUG')formulas.push(`${W} = ${sum(best)} = ${n1(g.w)}`);else if(fr.length&&fx.length)formulas.push(`${fr.length>1?'free space':fr[0].c} = ${W} − (${sum(fx)}) = ${n1(g.w-fx.reduce((a,s)=>a+s.b-s.a,0))}`)}
 const pill=g.r>0&&g.r>=g.h/2-.6;if(pill)formulas.push(`${R0} = ${H} ÷ 2 (fully round)`);
 let corner:Model['corner']=null;for(const p of g.r>0?g.rows.flat():[]){if(!p.r||p.kind==='text')continue;const dx=Math.min(p.x,g.w-p.x-p.w),dy=Math.min(p.y,g.h-p.y-p.h),d=Math.max(dx,dy);if(d>=0&&d<=20&&Math.abs(dx-dy)<9&&(!corner||d<corner.d))corner={p,d,want:Math.max(0,g.r-d)}}
 if(corner&&!pill)formulas.push(`${part[corner.p.id].r} should be ${R0||'0'} − ${code('S',corner.d,'')} = ${n1(corner.want)}`);
 g.rows.flat().forEach(p=>{if(p.r&&p.r>=Math.min(p.w,p.h)/2-.6){const t=`${part[p.id].r} = ${part[p.id].h} ÷ 2 (${L(p).toLowerCase()} is round)`;if(!formulas.includes(t))formulas.push(t)}});
 // checks
 const checks:Model['checks']=[];const over=Math.max(...g.rows.flat().map(p=>p.x+p.w))-g.w;if(over>.6)checks.push({ok:false,t:`Parts are ${n1(over)} px too wide for the space`});if(g.tap){const s=Math.min(g.w,g.h);checks.push(s>=43.9?{ok:true,t:'Touch size: at least 44 px'}:{ok:false,t:`Touch size: ${n1(s)} px. Add ${n1(Math.ceil((44-s)/2))} px of tap area each side`})}
 if(corner&&!pill){const ok=Math.abs(corner.p.r!-corner.want)<=1;checks.push({ok,t:ok?'Inner corner follows the outer one':`Inner corner is ${n1(corner.p.r!)}, try ${n1(corner.want)}`})}
 const sp=codes.filter(c=>c.c[0]==='S'&&c.v),odd=sp.filter(c=>c.v%4&&c.v!==2&&c.v!==6);if(sp.length)checks.push(odd.length?{ok:false,t:`Off the 4 px step: ${odd.slice(0,4).map(c=>`${c.c} (${n1(c.v)})`).join(', ')}`}:{ok:true,t:'Spacing follows steady steps (2, 4, 6, 8, 12…)'});
 if(sp.length>4)checks.push({ok:false,t:`${sp.length} different spacings. Three or four are easier to keep`});
 return{codes:codes.filter(c=>c.use.length||c.v),v,h:hs,formulas,checks,part,corner}}

// ---------- the sheet ----------
export const SHEET={w:1700,h:1060};export const FONT='IBM Plex Mono';
const THEME:Record<Theme,[string,string,string]>={paper:['#FBF7F0','#171513','#EFE8DC'],white:['#FFFFFF','#111111','#F2F2F2'],blueprint:['#173A8F','#FFFFFF','#2A4DA3']};
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]!));
const clip=(s:string,n:number)=>s.length>n?s.slice(0,Math.max(1,n-1))+'…':s;
const uses=(c:Code)=>{let u=[...new Set(c.use)];const side=['Top padding','Bottom padding','Left padding','Right padding'];if(side.every(x=>u.includes(x)))u=['Padding on all sides',...u.filter(x=>!side.includes(x))];return u.join(', ').toLowerCase()};
/** Rounded rectangle as points, so it can be tilted for the layer view. */
const ring=(x:number,y:number,w:number,h:number,r:number)=>{r=Math.max(0,Math.min(r,w/2,h/2));const o:[number,number][]=[];([[x+w-r,y+r,-90],[x+w-r,y+h-r,0],[x+r,y+h-r,90],[x+r,y+r,180]] as const).forEach(([cx,cy,a])=>{for(let i=0;i<=(r?6:0);i++){const t=(a+i*15)*Math.PI/180;o.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}});return o};
const poly=(p:[number,number][])=>'M'+p.map(q=>q[0].toFixed(2)+' '+q[1].toFixed(2)).join('L')+'Z';
const box=(x:number,y:number,w:number,h:number,r=0)=>{r=Math.max(0,Math.min(r,w/2,h/2));const f=(n:number)=>n.toFixed(2);return r?`M${f(x+r)} ${f(y)}H${f(x+w-r)}A${f(r)} ${f(r)} 0 0 1 ${f(x+w)} ${f(y+r)}V${f(y+h-r)}A${f(r)} ${f(r)} 0 0 1 ${f(x+w-r)} ${f(y+h)}H${f(x+r)}A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y+h-r)}V${f(y+r)}A${f(r)} ${f(r)} 0 0 1 ${f(x+r)} ${f(y)}Z`:`M${f(x)} ${f(y)}H${f(x+w)}V${f(y+h)}H${f(x)}Z`};
export function sheet(g:Geo,look:Look,opt:{animate?:boolean;fontCss?:string}={}):string{
 const M=model(g,look.labels),[bg,ink,soft]=THEME[look.theme];const L=(p:Part)=>(look.labels?.[p.id]||p.label).toUpperCase();let step=0;const o:string[]=[];
 const val=(c:string)=>M.codes.find(x=>x.c===c)?.v;const lab=(c:string,px:number,tight=false)=>{const v=val(c);if(v===undefined)return look.show==='codes'?c:`${c} ${n1(px)}`;return look.show==='codes'||tight&&look.show==='both'?c:look.show==='px'?n1(v):`${c} ${n1(v)}`};
 const at=()=>opt.animate?` style="--n:${step}"`:'';const cls=(c:string)=>opt.animate?` class="${c}"`:'';
 const line=(d:string,w=.7,x='')=>o.push(`<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" ${opt.animate&&!x.includes('dash')?'pathLength="1" ':''}${x}${cls(x.includes('dash')?'t':'l')}${at()}/>`);
 const shape=(d:string,w=1.6,fill=bg,x='')=>o.push(`<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" ${opt.animate&&!x.includes('dash')?'pathLength="1" ':''}${x}${cls(x.includes('dash')?'t':'l')}${at()}/>`);
 const text=(x:number,y:number,s:string,a='start',size=11,bold=false,knock=false)=>{const w=s.length*size*.6;if(knock){const x0=a==='middle'?x-w/2:a==='end'?x-w:x;o.push(`<rect x="${(x0-3).toFixed(1)}" y="${(y-size*.84).toFixed(1)}" width="${(w+6).toFixed(1)}" height="${(size*1.08).toFixed(1)}" fill="${bg}"${cls('t')}${at()}/>`)}
  o.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" font-weight="${bold?700:400}" text-anchor="${a}" fill="${ink}"${cls('t')}${at()}>${esc(s)}</text>`)};
 const tip=(x:number,y:number,dx:number,dy:number)=>o.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${(x-dx*7+dy*2.3).toFixed(1)} ${(y-dy*7+dx*2.3).toFixed(1)}L${(x-dx*7-dy*2.3).toFixed(1)} ${(y-dy*7-dx*2.3).toFixed(1)}Z" fill="${ink}"${cls('t')}${at()}/>`);
 const dot=(x:number,y:number)=>o.push(`<rect x="${(x-1.6).toFixed(1)}" y="${(y-1.6).toFixed(1)}" width="3.2" height="3.2" fill="${ink}"${cls('t')}${at()}/>`);
 /** A chain of dimensions. Labels that would touch move to the next free level. */
 const chain=(segs:{a:number;b:number;s:string}[],p:number,dir:'h'|'v')=>{const lv=[-1e9,-1e9,-1e9];segs.forEach(q=>{const len=q.b-q.a,mid=(q.a+q.b)/2;const P=(u:number,w:number):[number,number]=>dir==='h'?[u,w]:[w,u];const a=P(q.a,p),b=P(q.b,p);
   line(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`);[q.a,q.b].forEach(u=>{const s=P(u,p-4),e=P(u,p+4);line(`M${s[0].toFixed(1)} ${s[1].toFixed(1)}L${e[0].toFixed(1)} ${e[1].toFixed(1)}`,.55)});
   if(len>=20){if(dir==='h'){tip(q.a,p,-1,0);tip(q.b,p,1,0)}else{tip(p,q.a,0,-1);tip(p,q.b,0,1)}}else{dot(...a);dot(...b)}
   const tw=dir==='h'?q.s.length*6.6+8:13;if(dir==='h'&&len>tw+22){text(mid,p+3.8,q.s,'middle',11,false,true);return}
   let k=lv.findIndex(e=>mid-tw/2>e);if(k<0)k=2;lv[k]=mid+tw/2;if(dir==='h'){const ty=p+17+k*13;if(k)line(`M${mid.toFixed(1)} ${p+4}V${ty-9}`,.45);text(mid,ty,q.s,'middle')}else{const tx=p+10+k*62;if(k)line(`M${p+4} ${mid.toFixed(1)}H${tx-3}`,.45);text(tx,mid+3.8,q.s)}})};
 const head=(x:number,y:number,n:string,t:string)=>{text(x,y,n,'start',11,true);text(x+26,y,t,'start',11,true);line(`M${x} ${y+7}H${x+26+t.length*6.6}`,.7)};
 // frame, notes and title
 line(box(20,20,SHEET.w-40,SHEET.h-40),1.6);line(`M1190 20V${SHEET.h-20}`,.7);
 text(48,62,clip((look.labels?.name||g.name).toUpperCase(),34),'start',26,true);text(48,84,`${g.wm} × ${g.hm} · units px · all sizes at 1x`);
 const notes=(look.notes||'').split('\n').flatMap(l=>{const w=l.split(' ');const r:string[]=[];let c='';w.forEach(q=>{if((c+' '+q).trim().length>70){r.push(c);c=q}else c=(c+' '+q).trim()});if(c)r.push(c);return r}).slice(0,3);notes.forEach((t,i)=>text(1164,56+i*15,t,'end'));
 // 1 plan view
 step=1;const k=Math.min(800/g.w,(360-14*Math.max(0,M.h.length-1))/g.h,6),pw=g.w*k,ph=g.h*k,px=605-pw/2-20,py=190+Math.max(0,(330-ph)/2);head(48,124,'1','PLAN VIEW');text(150,124,`${n1(k)}:1`);
 shape(box(px,py,pw,ph,g.r*k));if(g.b&&g.b*k>1.5)line(box(px+g.b*k,py+g.b*k,pw-2*g.b*k,ph-2*g.b*k,Math.max(0,g.r-g.b)*k),.6);
 step=2;let num=0;const key:[number,string][]=[];
 g.rows.flat().forEach(p=>{const x=px+p.x*k,y=py+p.y*k,w=p.w*k,h=p.h*k;if(p.kind==='text')shape(box(x,y,w,h),.8,'none','stroke-dasharray="4 3" ');else shape(box(x,y,w,h,(p.r||0)*k),1.1,soft);if(p.kind==='media'&&w>30&&h>30&&(p.r||0)*k<w/2-2)line(`M${x.toFixed(1)} ${y.toFixed(1)}L${(x+w).toFixed(1)} ${(y+h).toFixed(1)}M${(x+w).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y+h).toFixed(1)}`,.45);
  const full=`${L(p)} · ${p.m}${M.part[p.id].r?' · '+M.part[p.id].r:''}`,name=L(p);const fit=(s:string)=>s.length*6.6+10<w&&h>=13;const s=fit(full)?full:fit(name)?name:'';
  if(s)text(x+w/2,y+h/2+4,s,'middle',11,false,p.kind==='media');else{num++;key.push([num,full]);if(w>=11&&h>=11)text(x+w/2,y+h/2+4,String(num),'middle',11,true);else{line(`M${(x+w/2).toFixed(1)} ${y.toFixed(1)}V${(py-9).toFixed(1)}`,.45);text(x+w/2,py-12,String(num),'middle',11,true,true)}}});
 step=3;const ext=(x1:number,y1:number,x2:number,y2:number)=>line(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`,.55);
 const ty=py-34;ext(px,py-5,px,ty-6);ext(px+pw,py-5,px+pw,ty-6);const one=(a:number,b:number,c:string,p:number)=>{line(`M${a.toFixed(1)} ${p.toFixed(1)}H${b.toFixed(1)}`);tip(a,p,-1,0);tip(b,p,1,0);text((a+b)/2,p-6,c,'middle',11,true,true)};one(px,px+pw,`${lab('W1',g.w)} · ${g.wm}`,ty);
 const lx=px-34;ext(px-5,py,lx-6,py);ext(px-5,py+ph,lx-6,py+ph);line(`M${lx.toFixed(1)} ${py.toFixed(1)}V${(py+ph).toFixed(1)}`);tip(lx,py,0,-1);tip(lx,py+ph,0,1);text(lx-8,py+ph/2+4,lab('H1',g.h),'end',11,true,true);
 step=4;if(M.v.length>1)chain(M.v.map(s=>({a:py+s.a*k,b:py+s.b*k,s:lab(s.c,s.b-s.a)})),px+pw+26,'v');
 let cy=py+ph+30;M.h.forEach(r=>{chain(r.segs.map(s=>({a:px+s.a*k,b:px+s.b*k,s:lab(s.c,s.b-s.a,(s.b-s.a)*k<48)})),cy,'h');cy+=46});
 if(g.r>0){const q=g.r*k*.293;const a=px+q,b=py+q;line(`M${a.toFixed(1)} ${b.toFixed(1)}L${(px-22).toFixed(1)} ${(py-22).toFixed(1)}H${(px-30).toFixed(1)}`,.6);tip(a,b,.707,.707);text(px-34,py-18,lab(M.codes.find(c=>c.c[0]==='R')!.c,g.r),'end',11,true,true)}
 if(key.length){const s=key.map(([n,t])=>`${n} ${t}`);let row='',yy=678-14*Math.min(2,Math.ceil(s.join('    ').length/165)-1);const rows:string[]=[];s.forEach(t=>{if((row+'    '+t).length>165){rows.push(row);row=t}else row=row?row+'    '+t:t});rows.push(row);rows.slice(0,3).forEach(t=>{text(48,yy,t);yy+=14})}
 // 2 layers
 step=5;line('M20 696H1190',.7);head(48,724,'2','LAYERS');const lk=Math.min(300/(g.w*.9+g.h*.45),(g.sh?88:112)/(g.w*.2+g.h*.5),4);const T=(p:[number,number][],z:number):[number,number][]=>p.map(([x,y])=>[60+(x*.9+y*.45)*lk,z+(y*.5-x*.2)*lk]);
 const lay:[string,(z:number)=>void][]=[];const pts=ring(0,0,g.w,g.h,g.r);if(g.sh)lay.push(['SHADOW · Y BL SP E',z=>{const s=g.sh!;shape(poly(T(ring(-s.sp,s.y-s.sp,g.w+2*s.sp,g.h+2*s.sp,g.r+s.sp),z)),.8,soft,'stroke-dasharray="4 3" ')}]);
 lay.push([`SURFACE${g.r?' · '+M.codes.find(c=>c.c[0]==='R')!.c:''}`,z=>shape(poly(T(pts,z)),1.3)]);if(g.b)lay.push(['BORDER · B1',z=>{shape(poly(T(pts,z)),1.3,'none');const b=Math.max(g.b,2/lk);line(poly(T(ring(b,b,g.w-2*b,g.h-2*b,g.r-b),z)),.7)}]);
 lay.push(['CONTENT',z=>{shape(poly(T(pts,z)),.5,'none','stroke-dasharray="2 3" ');g.rows.flat().forEach(p=>shape(poly(T(ring(p.x,p.y,p.w,p.h,p.r||0),z)),.9,p.kind==='text'?bg:soft))}]);
 const top=g.w*.2*lk,span=(g.w*.2+g.h*.5)*lk;const gap=Math.min(64,(256-span)/Math.max(1,lay.length-1));lay.forEach(([n,f],i)=>{const z=1010-g.h*.5*lk-i*gap;f(z);const ex=60+(g.w*.9+g.h*.45)*lk,ey=z+(g.h*.5-g.w*.2)*lk-g.h*.12*lk;line(`M${(ex-g.h*.1*lk).toFixed(1)} ${ey.toFixed(1)}H404`,.55);text(410,ey+4,`${i+1} ${n}`)});void top;
 // 3 corner detail
 step=6;line('M590 696V1040',.7);head(614,724,'3','CORNER DETAIL');
 {const c=M.corner,d=c?.d??0,reach=Math.max(g.r,(c?d+(c.p.r||0):0),12)*1.35;const z=Math.min(200/reach,14),x0=656,y0=774,e=230;const R0=g.r*z;
  if(!g.r&&!c){text(614,770,'Square corners. No radius to draw.')}else{
   line(`M${x0} ${y0+e}V${y0+R0}A${R0} ${R0} 0 0 1 ${x0+R0} ${y0}H${x0+e}`,1.6);if(R0){line(`M${x0+R0} ${y0+R0}L${(x0+R0*.293).toFixed(1)} ${(y0+R0*.293).toFixed(1)}`,.6);tip(x0+R0*.293,y0+R0*.293,-.707,-.707);dot(x0+R0,y0+R0);text(Math.min(x0+R0+8,x0+e-60),y0+R0+4,lab(M.codes.find(q=>q.c[0]==='R')!.c,g.r),'start',11,true,true)}
   if(c){const a=x0+d*z,b=y0+d*z,r=(c.p.r||0)*z,w=c.want*z;line(`M${a} ${y0+e}V${b+r}A${r} ${r} 0 0 1 ${a+r} ${b}H${x0+e}`,1.2);if(Math.abs(w-r)>z)line(`M${a} ${y0+e}V${b+w}A${w} ${w} 0 0 1 ${a+w} ${b}H${x0+e}`,.8,'stroke-dasharray="4 3" ');
    const yy=y0+e-14;line(`M${x0} ${yy}H${a}`);if(d*z>20){tip(x0,yy,-1,0);tip(a,yy,1,0)}else if(d)[x0,a].forEach(q=>dot(q,yy));const sc=M.codes.find(q=>q.c[0]==='S'&&Math.abs(q.v-d)<.06);if(d)text((x0+a)/2,yy-7,sc?lab(sc.c,d):n1(d),'middle',11,false,true);
    text(614,1022,Math.abs(w-r)>z?`Dashed: ${n1(c.want)} px follows the outer corner`:'Inner corner follows the outer one')}}}
 // 4 shadow
 step=7;line('M900 696V1040',.7);head(924,724,'4','SHADOW');
 if(!g.sh)text(924,770,'No shadow on this part.');else{const s=g.sh,ew=g.w+2*(s.bl+Math.max(0,s.sp)),eh=g.h+2*s.bl+Math.abs(s.y);const z=Math.min(214/ew,190/eh),X=1044-g.w*z/2,Y=770+s.bl*z;for(let i=3;i>=0;i--){const q=s.sp+s.bl*i/3;line(box(X-q*z,Y+(s.y-q)*z,(g.w+2*q)*z,(g.h+2*q)*z,(g.r+q)*z),.6,'stroke-dasharray="3 3" ')}shape(box(X,Y,g.w*z,g.h*z,g.r*z),1.4);
  text(924,1000,`Y ${n1(s.y)}   BL ${n1(s.bl)}   SP ${n1(s.sp)}   E ${Math.round(s.op*100)}%`,'start',11,true);text(924,1018,'Dashed: how far the blur spreads')}
 // tables
 step=8;const tx=1214;let yy=62;const rowsMax=27,cs=M.codes.filter(c=>c.use.length),big=cs.length<=15,fs=big?13:11,rh=big?22:18;text(tx,yy,'CODE','start',11,true);text(tx+62,yy,'PX','start',11,true);text(tx+128,yy,'USED FOR','start',11,true);line(`M${tx} ${yy+8}H1656`,1);yy+=25;
 cs.slice(0,rowsMax).forEach(c=>{text(tx,yy,c.c,'start',fs,true);text(tx+62,yy,n1(c.v),'start',fs);text(tx+128,yy,clip(uses(c),big?39:46),'start',fs);yy+=rh});if(cs.length>rowsMax){text(tx,yy,`+ ${cs.length-rowsMax} more in the size list`);yy+=18}
 if(g.sh){text(tx,yy,'E','start',fs,true);text(tx+62,yy,Math.round(g.sh.op*100)+'%','start',fs);text(tx+128,yy,`shadow Y ${n1(g.sh.y)}, BL ${n1(g.sh.bl)}, SP ${n1(g.sh.sp)}`,'start',fs);yy+=rh}
 const foot=930;const put=(t:string,l:string[])=>{if(!l.length||yy+50>foot)return;yy+=16;text(tx,yy,t,'start',11,true);line(`M${tx} ${yy+7}H1656`,.7);yy+=24;l.forEach(q=>{if(yy>foot-6)return;text(tx,yy,clip(q,big?56:66),'start',fs);yy+=rh-1})};
 put('FORMULAS',M.formulas);put('CHECKS',M.checks.map(c=>(c.ok?'OK   ':'FIX  ')+c.t));if(g.more)put('NOTE',[`${g.more} more parts are not drawn, to keep the sheet readable.`]);
 line('M1190 952H1680',.7);line('M1190 996H1680M1430 952V1040',.7);[['NAME',clip((look.labels?.name||g.name),30),1214,970],['SCALE',`${n1(k)}:1 plan`,1454,970],['SIZE',`${n1(g.w)} × ${n1(g.h)} px`,1214,1014],['DATE',look.date||'[TBD]',1454,1014]].forEach(([a,b,x,y])=>{text(+x,+y,String(a),'start',9);text(+x,+y+15,String(b),'start',12,true)});
 const anim=opt.animate?'.l{stroke-dasharray:1;stroke-dashoffset:1;animation:d 1.1s cubic-bezier(.5,0,.2,1) calc(var(--n)*.38s) forwards}.t{opacity:0;animation:o .4s linear calc(var(--n)*.38s + .55s) forwards}.l:not([fill=none]){fill-opacity:0;animation:d 1.1s cubic-bezier(.5,0,.2,1) calc(var(--n)*.38s) forwards,f .4s linear calc(var(--n)*.38s + .5s) forwards}@keyframes d{to{stroke-dashoffset:0}}@keyframes o{to{opacity:1}}@keyframes f{to{fill-opacity:1}}@media(prefers-reduced-motion:reduce){.l,.t{animation-duration:1ms!important;animation-delay:0s!important}}':'';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SHEET.w} ${SHEET.h}" width="${SHEET.w}" height="${SHEET.h}" font-family="'${FONT}',monospace"><title>${esc(look.labels?.name||g.name)}, dimensional drawing</title><style>${opt.fontCss||''}${anim}</style><rect width="${SHEET.w}" height="${SHEET.h}" fill="${bg}"/>${o.join('')}</svg>`}

/** Small outline used on cards and in My Projects. */
export function mini(g:Geo):string{const k=Math.min(200/g.w,120/g.h),X=(240-g.w*k)/2,Y=(160-g.h*k)/2;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><path d="${box(X,Y,g.w*k,g.h*k,g.r*k)}" fill="#FBF7F0" stroke="#171513" stroke-width="1.6"/>${g.rows.flat().map(p=>`<path d="${box(X+p.x*k,Y+p.y*k,p.w*k,p.h*k,(p.r||0)*k)}" fill="${p.kind==='text'?'none':'#EAE1D6'}" stroke="#171513" stroke-width=".8"${p.kind==='text'?' stroke-dasharray="3 2"':''}/>`).join('')}<path d="M${X} ${Y-12}H${X+g.w*k}M${X} ${Y-16}v8M${X+g.w*k} ${Y-16}v8" stroke="#F04E18" stroke-width="1.2"/></svg>`}

/** The same facts as plain words, for a developer or a coding agent. */
export function spec(g:Geo,look:Look):string{const M=model(g,look.labels);const name=look.labels?.name||g.name;const L=(p:Part)=>look.labels?.[p.id]||p.label;
 return `Build this interface part exactly: ${name}

Size: ${g.wm==='FILL'?'fills its container':g.wm==='HUG'?'hugs its content':'fixed'} (${n1(g.w)} px wide here), ${n1(g.h)} px high
Corner radius: ${n1(g.r)} px
Border: ${g.b?n1(g.b)+' px':'none'}
Shadow: ${g.sh?`0 ${n1(g.sh.y)}px ${n1(g.sh.bl)}px ${n1(g.sh.sp)}px at ${Math.round(g.sh.op*100)}% strength`:'none'}

Parts, top to bottom:
${g.rows.map((r,i)=>`${i+1}. ${r.map(p=>`${L(p)} (${p.m==='FILL'?'fills the free width':p.m==='HUG'?'as wide as its text':n1(p.w)+' px wide'}, ${n1(p.h)} px high${p.r?`, radius ${n1(p.r)}`:''})`).join(' | ')}`).join('\n')}${g.more?`\n(${g.more} more parts were left out.)`:''}

Sizes:
${M.codes.filter(c=>c.use.length).map(c=>`${c.c} = ${n1(c.v)} px: ${uses(c)}`).join('\n')}

Rules:
${M.formulas.map(f=>'- '+f).join('\n')||'- none'}
${M.checks.some(c=>!c.ok)?`\nFix while building:\n${M.checks.filter(c=>!c.ok).map(c=>'- '+c.t).join('\n')}\n`:''}${look.notes?`\nNotes: ${look.notes}\n`:''}
Use my project's existing colours, fonts and components. This describes size and structure only. Ask me about anything marked [TBD].`}
/** CSS variables with the same codes as the sheet. */
export const cssVars=(g:Geo,look:Look)=>`/* ${(look.labels?.name||g.name).replace(/\*\//g,'')} */\n:root{\n${model(g,look.labels).codes.filter(c=>c.use.length).map(c=>`  --${c.c.toLowerCase()}: ${n1(c.v)}px; /* ${uses(c).replace(/\*\//g,'')} */`).join('\n')}${g.sh?`\n  --shadow: 0 ${n1(g.sh.y)}px ${n1(g.sh.bl)}px ${n1(g.sh.sp)}px rgb(0 0 0 / ${Math.round(g.sh.op*100)}%);`:''}\n}\n`;
