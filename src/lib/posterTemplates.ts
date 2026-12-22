import {PALS} from './posterData';
export type Kind='text'|'rect'|'ellipse'|'image'|'poly';
export type O={id:number;k:Kind;name:string;x:number;y:number;w:number;h:number;rot:number;fill:string;stroke:string;sw:number;op:number;r:number;t:string;font:string;fs:number;fw:number;ls:number;lh:number;al:'left'|'center'|'right';up:boolean;src:string;fit:'cover'|'contain';gray:number;lock:boolean;hide?:boolean;sh?:number;bl?:number;sty?:string;n?:number;star?:boolean;/** the project a placed picture came from */from?:import('./shelf').SrcRef};
export type Bg={c1:string;c2:string;grad:boolean;ang:number};
export type Ref={src:string;op:number;show:boolean;lock:boolean;x:number;y:number;w:number;h:number};
export type Page={id:number;bg:Bg;objs:O[];ref?:Ref;role?:string;name?:string};
export type Pal=typeof PALS[string];
let uid=1;export const nid=()=>uid++;export const bumpUid=(n:number)=>{uid=Math.max(uid,n+1)};
export const mk=(k:Kind,p:Partial<O>={}):O=>({id:nid(),k,name:k,x:0,y:0,w:200,h:200,rot:0,fill:'#191817',stroke:'none',sw:0,op:1,r:0,t:'Text',font:'bricolage-grotesque',fs:48,fw:700,ls:0,lh:1.1,al:'left',up:false,src:'',fit:'cover',gray:0,lock:false,...p});
export const mkPage=(bg:Partial<Bg>,objs:O[]):Page=>({id:nid(),bg:{c1:'#F3EEE5',c2:'#E8DECF',grad:false,ang:90,...bg},objs});
export const HEAD='bricolage-grotesque',BODY='plus-jakarta-sans',SERIF='fraunces',MONO='jetbrains-mono';
export type Tpl={id:string;name:string;desc:string;build:(W:number,H:number,P:Pal)=>Page[]};
const geo=(W:number,H:number)=>({u:Math.min(W,H)/1080,m:Math.round(W*.07),iw:W-2*Math.round(W*.07)});
export const TEMPLATES:Tpl[]=[
{id:'bigtype',name:'Big type',desc:'One loud statement, a rule and a tag line.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);const fs=Math.min(200*u,iw/5.8);return[mkPage({c1:P.bg},[
 mk('text',{name:'Headline',t:'DESIGN\nIS A\nLANGUAGE.',x:m,y:m,w:iw,fs,fw:800,lh:.92,ls:-fs*.02,fill:P.ink,up:true}),
 mk('rect',{name:'Rule',x:m,y:H-m-14*u,w:180*u,h:14*u,fill:P.acc}),
 mk('text',{name:'Tag line',t:'AMELIO ATLAS · EDITION 2.1',x:m,y:H-m-64*u,w:iw,fs:26*u,font:MONO,fw:700,ls:2*u,fill:P.ink})])]}},
{id:'quote',name:'Quote card',desc:'Serif quote on a dark field with an oversized mark.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);return[mkPage({c1:P.ink},[
 mk('text',{name:'Quote mark',t:'“',x:m,y:m*.4,w:300*u,fs:420*u,font:SERIF,fw:800,fill:P.acc,lh:1}),
 mk('text',{name:'Quote',t:'Design is not decoration. It is decisions made on purpose.',x:m,y:H*.34,w:iw,fs:Math.min(86*u,iw/9),font:SERIF,fw:500,lh:1.16,fill:P.bg}),
 mk('text',{name:'Attribution',t:'— A principle from the book',x:m,y:H-m-40*u,w:iw,fs:28*u,font:MONO,fw:700,fill:P.alt,ls:1*u})])]}},
{id:'event',name:'Event',desc:'Date, title and details over an accent field.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);return[mkPage({c1:P.acc},[
 mk('ellipse',{name:'Circle',x:W*.45,y:H*.42,w:W*.8,h:W*.8,fill:P.alt,op:.4}),
 mk('text',{name:'Date',t:'14 NOV',x:m,y:m,w:iw,fs:Math.min(230*u,iw/3.6),fw:800,lh:.9,ls:-4*u,fill:P.bg,up:true}),
 mk('text',{name:'Title',t:'Open studio night: type, colour and print',x:m,y:H*.48,w:iw*.82,fs:Math.min(72*u,iw/10),fw:700,lh:1.05,fill:P.ink}),
 mk('text',{name:'Details',t:'7 PM · Studio 4 · Free entry',x:m,y:H-m-40*u,w:iw,fs:30*u,font:MONO,fw:700,fill:P.ink})])]}},
{id:'photo',name:'Photo + caption',desc:'A picture with a headline and photo credit.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);const ih=H*.6;return[mkPage({c1:P.bg},[
 mk('image',{name:'Photo',x:m,y:m,w:iw,h:ih,src:'./samples/p_shelf.jpg',r:12*u}),
 mk('text',{name:'Headline',t:'Letters you can hold.',x:m,y:m+ih+28*u,w:iw,fs:Math.min(88*u,iw/8),fw:800,lh:1,ls:-2*u,fill:P.ink}),
 mk('text',{name:'Credit',t:'Photo: Bruno Martins, Unsplash Licence',x:m,y:H-m-22*u,w:iw,fs:20*u,font:MONO,fill:P.ink,op:.7})])]}},
{id:'split',name:'Split colour',desc:'Two fields, a circle that bridges them, one line of type.',build:(W,H,P)=>{const{u,m}=geo(W,H);const land=W>H;return[mkPage({c1:P.bg},[
 mk('rect',{name:'Field',x:land?W/2:0,y:land?0:H/2,w:land?W/2:W,h:land?H:H/2,fill:P.ink}),
 mk('ellipse',{name:'Circle',x:W/2-Math.min(W,H)*.22,y:H/2-Math.min(W,H)*.22,w:Math.min(W,H)*.44,h:Math.min(W,H)*.44,fill:P.acc}),
 mk('text',{name:'Left word',t:'FORM',x:m,y:m,w:W/2-m,fs:Math.min(130*u,W/7),fw:800,fill:P.ink,ls:-3*u}),
 mk('text',{name:'Right word',t:'FUNCTION',x:land?W/2+m*.6:m,y:land?H-m-130*u:H-m-130*u,w:land?W/2-m*1.6:W-2*m,fs:Math.min(130*u,W/9),fw:800,fill:P.bg,ls:-3*u,al:land?'left':'right'})])]}},
{id:'swiss',name:'Swiss grid',desc:'Rules, a giant numeral and small ordered text.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);return[mkPage({c1:P.bg},[
 mk('rect',{name:'Top rule',x:m,y:m,w:iw,h:4*u,fill:P.ink}),
 mk('text',{name:'Label',t:'NO. 07  —  GRID SYSTEMS',x:m,y:m+18*u,w:iw,fs:24*u,font:MONO,fw:700,ls:2*u,fill:P.ink}),
 mk('text',{name:'Numeral',t:'07',x:m-8*u,y:H*.2,w:iw,fs:Math.min(520*u,iw/1.2),fw:800,lh:.9,ls:-10*u,fill:P.acc}),
 mk('rect',{name:'Bottom rule',x:m,y:H-m-170*u,w:iw,h:4*u,fill:P.ink}),
 mk('text',{name:'Body',t:'A grid is a set of agreements. Columns, margins and a baseline let many pages feel like one voice.',x:m,y:H-m-146*u,w:iw*.7,fs:30*u,font:BODY,fw:400,lh:1.35,fill:P.ink})])]}},
{id:'announce',name:'Announcement',desc:'A centred statement with a call-to-action pill.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);const pw=300*u;return[mkPage({c1:P.alt},[
 mk('text',{name:'Statement',t:'Something new is coming.',x:m,y:H*.3,w:iw,fs:Math.min(130*u,iw/6),fw:800,lh:1,ls:-3*u,al:'center',fill:P.ink}),
 mk('rect',{name:'Pill',x:W/2-pw/2,y:H*.3+Math.min(130*u,iw/6)*2.4,w:pw,h:84*u,r:42*u,fill:P.ink}),
 mk('text',{name:'Pill label',t:'Learn more',x:W/2-pw/2,y:H*.3+Math.min(130*u,iw/6)*2.4+22*u,w:pw,fs:34*u,fw:700,al:'center',fill:P.bg})])]}},
{id:'carousel',name:'Carousel (5 slides)',desc:'Cover, three points and a call to action, with one consistent system.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);const bgs=[P.bg,P.ink,P.alt,P.ink];const pts=[['Start with a job','Name who it is for and what they must do next.'],['Choose few things','Two typefaces, one accent, one grid.'],['Check the contrast','Read it small, on a phone, in sunlight.']];
 const foot=(n:number,ink:string)=>mk('text',{name:'Page no.',t:`0${n} / 05`,x:m,y:H-m-28*u,w:iw,fs:24*u,font:MONO,fw:700,fill:ink,ls:2*u});
 const pages=[mkPage({c1:P.bg},[mk('text',{name:'Title',t:'3 rules for a clear post',x:m,y:m,w:iw,fs:Math.min(150*u,iw/6.2),fw:800,lh:.96,ls:-4*u,fill:P.ink}),mk('rect',{name:'Accent',x:m,y:H*.62,w:iw*.35,h:16*u,fill:P.acc}),mk('text',{name:'Swipe',t:'SWIPE →',x:m,y:H*.62+50*u,w:iw,fs:30*u,font:MONO,fw:700,fill:P.ink,ls:3*u}),foot(1,P.ink)])];
 pts.forEach((p,i)=>{const dark=bgs[i+1]===P.ink;const ink=dark?P.bg:P.ink;pages.push(mkPage({c1:bgs[i+1]},[mk('text',{name:'Numeral',t:String(i+1),x:m,y:m,w:iw,fs:Math.min(360*u,iw/2),fw:800,lh:.9,ls:-8*u,fill:P.acc}),mk('text',{name:'Heading',t:p[0],x:m,y:H*.46,w:iw,fs:Math.min(92*u,iw/9),fw:800,lh:1,ls:-2*u,fill:ink}),mk('text',{name:'Body',t:p[1],x:m,y:H*.46+130*u,w:iw*.84,fs:38*u,font:BODY,fw:400,lh:1.3,fill:ink}),foot(i+2,ink)]))});
 pages.push(mkPage({c1:P.acc},[mk('text',{name:'CTA',t:'Save this. Try it on your next post.',x:m,y:H*.3,w:iw,fs:Math.min(120*u,iw/7),fw:800,lh:1,ls:-3*u,fill:P.bg}),foot(5,P.bg)]));return pages}},
];
