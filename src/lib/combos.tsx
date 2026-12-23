// Colour Combinations: 348 sets of two, three or four colours, chosen by Sanzo Wada in the 1930s. The list of colours is open data (MIT, see public/licences/colour-combinations.txt); the pictures here are our own.
import {createElement as h} from 'react';
import raw from '../data/combos.json';
import {at,c,g,many,N,p,r,upto} from './draw';
import {drawLook,fit,Fmt,FMTS,Look,lookOf,Words} from './looks';
import {hex2rgb,lum,ratio} from './colour';
export type Col={i:number;name:string;hex:string;cmyk:number[];lab:[number,number,number];ch:number;fam:string};
export type Set_={n:number;cols:Col[]};
/** Lightness, red to green and yellow to blue: close to how different two colours look to people. */
export function lab(hex:string):[number,number,number]{const[R,G,B]=hex2rgb(hex).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});const f=(t:number)=>t>.008856?Math.cbrt(t):7.787*t+16/116;const x=f((.4124*R+.3576*G+.1805*B)/.95047),y=f(.2126*R+.7152*G+.0722*B),z=f((.0193*R+.1192*G+.9505*B)/1.08883);return[116*y-16,500*(x-y),200*(y-z)]}
const family=([L,a,b]:[number,number,number])=>{const C=Math.hypot(a,b),H=(Math.atan2(b,a)*180/Math.PI+360)%360;if(C<9)return L>88?'white':L<30?'black':'grey';if(L<22&&C<16)return'black';if(L>86&&C<22)return'cream white '+(H>108&&H<300?'pale':'beige');if(H>=25&&H<95&&L<58&&C<56)return'brown';if(H>=338||H<20)return L>58?'pink':'red';if(H<46)return L>66?'pink orange':'red';if(H<74)return'orange';if(H<108)return'yellow';if(H<182)return'green';if(H<222)return'blue green teal';if(H<292)return'blue';return'purple violet'};
export const COLS:Col[]=(raw.c as [string,string,number[]][]).map(([name,hex,cmyk],i)=>{const l=lab(hex);return{i,name,hex,cmyk,lab:l,ch:Math.hypot(l[1],l[2]),fam:family(l)}});
export const SETS:Set_[]=(raw.s as number[][]).map((s,i)=>({n:i+1,cols:s.map(k=>COLS[k])}));
export const setOf=(id?:string|number)=>/^\d+$/.test(String(id))?SETS[Number(id)-1]:undefined;
export const setsWith=(cols:number[],from=SETS)=>from.filter(s=>cols.every(k=>s.cols.some(x=>x.i===k)));
export const names=(s:Set_)=>s.cols.map(x=>x.name).join(', ');
const avg=(a:number[])=>a.reduce((x,y)=>x+y,0)/a.length;
export const MOODS:{id:string;t:string;is:(s:Set_)=>boolean}[]=[{id:'soft',t:'Soft',is:s=>Math.max(...s.cols.map(x=>x.ch))<40},{id:'bright',t:'Bright',is:s=>avg(s.cols.map(x=>x.ch))>50},{id:'light',t:'Light',is:s=>avg(s.cols.map(x=>x.lab[0]))>72},{id:'dark',t:'Dark',is:s=>avg(s.cols.map(x=>x.lab[0]))<48},{id:'text',t:'Good for text',is:s=>pairs(s)[0].r>=4.5}];
/** Every two colours of a set, the easiest to read first. */
export const pairs=(s:Set_)=>s.cols.flatMap((a,i)=>s.cols.slice(i+1).map(b=>{const[bg,fg]=lum(a.hex)>lum(b.hex)?[a,b]:[b,a];return{bg,fg,r:ratio(a.hex,b.hex)}})).sort((x,y)=>y.r-x.r);
export const verdict=(x:number)=>x>=4.5?'Good for all text':x>=3?'Big text and icons only':'Not for text';
/** The colours in the list that look most like the one given. */
export const nearest=(hex:string,k=3)=>{const q=lab(hex);return COLS.map(x=>({x,d:Math.hypot(x.lab[0]-q[0],x.lab[1]-q[1],x.lab[2]-q[2])})).sort((a,b)=>a.d-b.d).slice(0,k).map(o=>o.x)};
export const hexIn=(q:string)=>{const m=q.trim().match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i);if(!m||(!q.includes('#')&&!/\d/.test(q))||/^\d{1,3}$/.test(q.trim()))return null;const s=m[1];return'#'+(s.length===3?[...s].map(x=>x+x).join(''):s).toUpperCase()};
/** Sets for a search in plain words, a number or a colour code. */
export function findSets(q:string,from=SETS):Set_[]{const w=q.trim().toLowerCase().replace(/’/g,"'");if(!w)return from;if(/^\d{1,3}$/.test(w))return from.filter(s=>s.n===Number(w));const hx=hexIn(w);if(hx){const k=nearest(hx).map(x=>x.i);return k.flatMap((i,j)=>setsWith([i],from).filter(s=>!k.slice(0,j).some(o=>s.cols.some(x=>x.i===o))))}
 const ws=w.split(/[\s,]+/).filter(x=>x&&x!=='and').map(x=>x==='gray'?'grey':x);return from.filter(s=>{const each=s.cols.map(x=>(x.name+' '+x.fam).toLowerCase().replace(/’/g,"'").replace(/gray/g,'grey'));return ws.every(x=>each.some(e=>e.split(/[\s/]+/).some(y=>y.startsWith(x))))})}
const mix=(a:string,b:string,t:number)=>{const x=hex2rgb(a),y=hex2rgb(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('').toUpperCase()};
const DARK='#1B1916',LIGHT='#FFFFFF';
/** Near black or white; true black for the few middle colours where neither is clear enough. */
const plain=(on:string)=>{const x=best(on,[DARK,LIGHT]);return ratio(on,x)>=4.5?x:'#000000'};
const best=(on:string,from:string[])=>[...from].sort((a,b)=>ratio(on,b)-ratio(on,a))[0];
/** Gives every colour a job. `turn` moves the background on to the next colour. `extra` is true when none of the colours can be read on the background, so plain black or white is used for the words. */
export function jobs(s:Set_,turn=0){const L=[...s.cols].sort((a,b)=>lum(b.hex)-lum(a.hex));const bg=L[turn%L.length];const rest=L.filter(x=>x!==bg);const i0=[...rest].sort((a,b)=>ratio(b.hex,bg.hex)-ratio(a.hex,bg.hex))[0];const extra=ratio(i0.hex,bg.hex)<4.5;const ink=extra?plain(bg.hex):i0.hex;
 const free=rest.filter(x=>extra||x!==i0);const pull=(x:Col)=>x.ch/40+Math.min(3,ratio(x.hex,bg.hex));const a=[...(free.length?free:rest)].sort((x,y)=>pull(y)-pull(x))[0];const left=rest.filter(x=>x!==a);const b=left.find(x=>x!==i0)||left[0]||a;const d=left.find(x=>x!==b);
 const onSet=best(a.hex,s.cols.map(x=>x.hex));return{bg,a,b,d,ink,extra,on:ratio(a.hex,onSet)>=4.5?onSet:plain(a.hex),P:[bg,a,...(b!==a?[b]:[]),...(d?[d]:[])].map(x=>x.hex)}}
export type Pic='hills'|'waves'|'leaves'|'circles';
export const PICS:{id:Pic;t:string;base:string}[]=[{id:'hills',t:'Hills',base:'midcentury'},{id:'waves',t:'Waves',base:'riso'},{id:'leaves',t:'Leaves',base:'handmade'},{id:'circles',t:'Circles',base:'bauhaus'}];
export const picFor=(n:number)=>PICS[(n*7+(n>>2))%4].id;
/** Four pictures drawn only with the colours of the set. P[0] is the background. */
function art(pic:Pic,P:string[],n:number):N{const k=P.length,q=(i:number)=>P[((i%k)+k)%k];
 if(pic==='hills'){const o=k===2?[0,1,1,0,1]:k===3?[2,0,1,0,2]:[2,1,3,0,1];const sx=[28,68,50,74,34][n%5],f=n%2?'':'translate(100 0) scale(-1 1)';return g(r(0,0,100,100,q(o[0])),c(sx,32,16+n%3*2,q(o[1])),at(f,p('M0 60C16 44 30 46 44 58C60 70 78 50 100 52V100H0Z',q(o[2])),p('M0 78C22 62 40 66 56 76C72 86 86 74 100 70V100H0Z',q(o[3])),p('M0 94C20 82 44 84 62 90C80 96 92 90 100 86V100H0Z',q(o[4]))))}
 if(pic==='waves'){const R=[20,25,17][n%3];return g(r(0,0,100,100,q(1)),many(upto(Math.ceil(100/(R/2))+3),y=>many(upto(Math.ceil(50/R)+2),x=>g(...upto(4).map(i=>c(x*R*2+(y%2?R:0)-R/2,y*R/2+R*.6,R*(1-i*.25),q(i+(k===3?(y>>1)%3:0))))))))}
 if(pic==='leaves'){const a=n%2?-1:1;const leaf='M0 0C-15-10-15-30 0-44C15-30 15-10 0 0Z';return g(r(0,0,100,100,q(1)),k>2?c(50,50,37,q(2)):null,at(`translate(50 0) scale(${a} 1)`,p('M4 104C-3 74 4 48-2 10','none',q(0),1.8),many([[1,86,58,.9],[0,72,-60,.95],[1,56,50,.85],[0,42,-52,.78],[-1,28,38,.62],[-2,16,-6,.5]],([x,y,d,z],i)=>at(`translate(${x} ${y}) rotate(${d}) scale(${z})`,p(leaf,q(k===2?0:k===3?(i%2?0:1):(i%2?0:3))),p('M0-4V-34','none',q(k===2?1:k===3?2:1),1)))),k>3?c(50+a*27,20,7,q(3)):null)}
 return g(r(0,0,100,100,q(0)),many(upto(16),i=>{const x=i%4*25,y=(i>>2)*25,z=(i*7+n*5+(i>>2)*3)%4,b=(i+(i>>2)+n)%k,e=(b+1+(i*5+n)%Math.max(1,k-1))%k;return g(r(x,y,25.06,25.06,q(b)),at(`rotate(${z*90} ${x+12.5} ${y+12.5})`,p(`M${x-.06} ${y-.06}H${x+25}V${y}A25 25 0 0 1 ${x} ${y+25}H${x-.06}Z`,q(e))),(i+n)%5===0?c(x+12.5,y+12.5,5,q(e+1)):null)}))}
export type Kind='sets'|Fmt;
export const KINDS:{id:Kind;t:string;w:number;h:number}[]=[{id:'sets',t:'Colours',w:600,h:450},...FMTS];
/** The set as a style, so every drawing from Choose a Look can wear it. */
export function asLook(s:Set_,f:Fmt,pic:Pic=picFor(s.n),turn=0):Look{const j=jobs(s,turn);const L=lookOf(PICS.find(x=>x.id===pic)!.base)!;const pack=(j.d||(j.b!==j.a?j.b:null))?.hex||mix(j.bg.hex,j.a.hex,.35);
 return{...L,id:`c${s.n}${pic}${turn}`,cs:undefined,lay:'top',bw:0,sh:0,bg:j.bg.hex,ink:j.ink,a:j.a.hex,b:j.b.hex,on:j.on,s:f==='pack'?pack:mix(j.bg.hex,j.ink,.08),art:art(pic,j.P,s.n)}}
const SHAPE:Record<number,number[][][]>={2:[[[0,0,.64,1],[.64,0,.36,1]],[[0,0,1,.64],[0,.64,1,.36]]],3:[[[0,0,.56,1],[.56,0,.44,.6],[.56,.6,.44,.4]],[[0,0,1,.55],[0,.55,.62,.45],[.62,.55,.38,.45]]],4:[[[0,0,.5,1],[.5,0,.5,.54],[.5,.54,.27,.46],[.77,.54,.23,.46]],[[0,0,.62,.58],[.62,0,.38,.58],[0,.58,.36,.42],[.36,.58,.64,.42]]]};
const blocks=(s:Set_,w:number,hh:number,turn=0)=>{const k=s.cols.length;return many(SHAPE[k][s.n%2],([x,y,a,b],i)=>r(Math.floor(x*w),Math.floor(y*hh),Math.ceil(a*w)+1,Math.ceil(b*hh)+1,s.cols[(i+turn)%k].hex))};
/** The set as plain blocks; `big` adds a paper strip with the names and codes, for keeping or printing. */
export function drawSet(s:Set_,big=false,turn=0):N{if(!big)return blocks(s,600,450,turn);const k=s.cols.length,w=544/k;
 return g(r(0,0,600,450,'#FBF7F0'),blocks(s,600,340,turn),r(0,340,602,112,'#FBF7F0'),many(s.cols,(x,i)=>{const f=fit(x.name,w-12,36,15,'Archivo',700,0,1.15,2);const X=28+i*w;return g(r(X,358,18,18,x.hex,0,'#00000022',1),many(f.lines,(l,j)=>h('text',{x:X,y:393+j*f.size*1.15,fontSize:f.size,fontWeight:700,fill:'#171513',fontFamily:"'Archivo',sans-serif"},l)),h('text',{x:X+25,y:371.5,fontSize:12.5,fontWeight:500,fill:'#5A5349',fontFamily:"'Archivo',sans-serif"},x.hex))}),h('text',{x:572,y:438,fontSize:11,fill:'#5A5349',textAnchor:'end',fontFamily:"'Archivo',sans-serif"},`Set ${s.n}, after Sanzo Wada`))}
export const drawKind=(s:Set_,f:Kind,W:Words,o:{pic?:Pic;turn?:number;big?:boolean}={}):N=>f==='sets'?drawSet(s,o.big,o.turn):drawLook(asLook(s,f,o.pic,o.turn),f,W);
/** Light, middle, dark: the order Colour Theory reads a palette in (page, card, words). */
export const forPalette=(s:Set_)=>{const L=[...s.cols].sort((a,b)=>lum(b.hex)-lum(a.hex)).map(x=>x.hex);return L.length===4?[L[0],L[1],L[3],L[2]]:L};
export const asCss=(s:Set_)=>`/* Colour set ${s.n}, after Sanzo Wada */\n:root{\n${s.cols.map(x=>`  --${x.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}: ${x.hex};`).join('\n')}\n}`;
