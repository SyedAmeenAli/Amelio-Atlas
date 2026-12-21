// Poster Studio catalogue: every entry builds a real editable document (separate text, shape and image layers), never a flat picture.
import {PALS,PRESETS,FormatId} from './posterData';
import {Page,Pal,TEMPLATES,mk,mkPage,nid,BODY,SERIF,MONO} from './posterTemplates';
import type {PDoc} from './posterProjects';
import {FAMILIES,buildFamily} from './posterFamilies';
export type Entry={id:string;name:string;cat:string;fmt:FormatId;pages:number;desc:string;pal:string;build:(W:number,H:number,P:Pal)=>Page[]};
const geo=(W:number,H:number)=>({u:Math.min(W,H)/1080,m:Math.round(W*.07),iw:W-2*Math.round(W*.07)});
const BO='bodoni-moda',PF='playfair-display',AN='anton';
const fresh:Entry[]=[
{id:'music',name:'Night shift',cat:'Music',fmt:'poster',pages:1,pal:'Sunset cinema',desc:'A dark gig poster with a large record shape and a stacked line-up.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);return[mkPage({c1:P.ink},[
 mk('ellipse',{name:'Record',x:W*.3,y:H*.38,w:W*.95,h:W*.95,fill:P.acc,op:.92}),mk('ellipse',{name:'Record ring',x:W*.3+W*.95*.3,y:H*.38+W*.95*.3,w:W*.95*.4,h:W*.95*.4,fill:P.ink}),mk('ellipse',{name:'Record centre',x:W*.3+W*.95*.46,y:H*.38+W*.95*.46,w:W*.95*.08,h:W*.95*.08,fill:P.alt}),
 mk('text',{name:'Title',t:'NIGHT\nSHIFT',x:m,y:m,w:iw,fs:Math.min(250*u,iw/3.4),fw:800,lh:.86,ls:-6*u,up:true,fill:P.bg}),
 mk('text',{name:'Dates',t:'3 NIGHTS · LIVE',x:m,y:H*.44,w:iw*.5,fs:26*u,font:MONO,fw:700,ls:3*u,fill:P.alt}),
 mk('text',{name:'Line-up',t:'Mira Okoye\nThe Parallel\nSol Arden',x:m,y:H-m-230*u,w:iw*.6,fs:44*u,fw:700,lh:1.15,fill:P.bg}),
 mk('text',{name:'Venue',t:'Fri 21 Nov · Warehouse 9 · 8 PM',x:m,y:H-m-30*u,w:iw,fs:24*u,font:MONO,fw:700,fill:P.bg})])]}},
{id:'fashion',name:'Autumn / Winter',cat:'Fashion',fmt:'poster',pages:1,pal:'Mono archive',desc:'A tall photograph, a serif title and thin rules, in an editorial fashion layout.',build:(W,H,P)=>{const{u,m}=geo(W,H);const iw=W*.47;return[mkPage({c1:P.bg},[
 mk('image',{name:'Photo',x:W-m-iw,y:m,w:iw,h:H-2*m,src:'./samples/u_I_door_1.jpg'}),
 mk('text',{name:'Season',t:'Autumn\nWinter',x:m,y:m,w:W-2*m-iw-m*.6,fs:Math.min(150*u,W*.13),font:BO,fw:700,lh:.95,ls:-2*u,fill:P.ink}),
 mk('rect',{name:'Rule',x:m,y:H*.56,w:(W-2*m-iw)*.6,h:3*u,fill:P.ink}),
 mk('text',{name:'Caption',t:'The new collection in wool, linen and ink. Cut slowly, worn for years.',x:m,y:H*.56+30*u,w:(W-2*m-iw)*.8,fs:30*u,font:BODY,fw:400,lh:1.4,fill:P.ink}),
 mk('text',{name:'Issue',t:'No. 24 — 2027',x:m,y:H-m-24*u,w:W*.35,fs:22*u,font:MONO,fw:700,ls:2*u,fill:P.ink})])]}},
{id:'menu',name:"Tonight's menu",cat:'Food / Restaurant',fmt:'social',pages:1,pal:'Indian editorial',desc:'A warm menu card with a plate shape, serif title and a booking button.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);return[mkPage({c1:P.bg},[
 mk('ellipse',{name:'Plate',x:W*.52,y:-W*.2,w:W*.8,h:W*.8,fill:P.acc}),mk('ellipse',{name:'Plate inner',x:W*.52+W*.1,y:-W*.2+W*.1,w:W*.6,h:W*.6,fill:P.alt}),
 mk('text',{name:'Title',t:"Tonight's\nmenu",x:m,y:H*.3,w:iw,fs:Math.min(170*u,iw/4.6),font:PF,fw:800,lh:.95,fill:P.ink}),
 mk('text',{name:'Dishes',t:'Charred leeks, hazelnut  9\nSlow lamb, fennel  21\nBurnt honey tart  8',x:m,y:H*.3+Math.min(170*u,iw/4.6)*2.2,w:iw,fs:36*u,font:BODY,fw:500,lh:1.65,fill:P.ink}),
 mk('rect',{name:'Pill',x:m,y:H-m-84*u,w:320*u,h:84*u,r:42*u,fill:P.ink}),mk('text',{name:'Pill label',t:'Book a table',x:m,y:H-m-84*u+22*u,w:320*u,fs:32*u,fw:700,al:'center',fill:P.bg})])]}},
{id:'launch',name:'Meet Orbit',cat:'Product launch',fmt:'social',pages:1,pal:'Swiss cobalt',desc:'A dark product announcement with a bold accent circle and feature pills.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);const pw=210*u;const pill=(i:number,t:string)=>[mk('rect',{name:'Pill '+t,x:m+i*(pw+16*u),y:H-m-70*u,w:pw,h:70*u,r:35*u,fill:'none',stroke:P.bg,sw:2*u}),mk('text',{name:'Pill '+t+' label',t,x:m+i*(pw+16*u),y:H-m-70*u+18*u,w:pw,fs:28*u,fw:700,al:'center',fill:P.bg})];return[mkPage({c1:P.ink},[
 mk('ellipse',{name:'Orbit',x:W*.38,y:-W*.12,w:W*.8,h:W*.8,fill:P.acc}),
 mk('text',{name:'Label',t:'AVAILABLE 12.03',x:m,y:m,w:iw,fs:24*u,font:MONO,fw:700,ls:3*u,fill:P.bg}),
 mk('text',{name:'Title',t:'Meet\nOrbit.',x:m,y:H*.36,w:iw,fs:Math.min(240*u,iw/3.4),fw:800,lh:.9,ls:-6*u,fill:P.bg}),
 mk('text',{name:'Line',t:'The calmer way to keep every project moving.',x:m,y:H*.36+Math.min(240*u,iw/3.4)*1.9,w:iw*.7,fs:34*u,font:BODY,fw:400,lh:1.3,fill:P.alt}),
 ...pill(0,'Fast'),...pill(1,'Quiet'),...pill(2,'Yours')])]}},
{id:'minimal',name:'Less, but better',cat:'Minimal',fmt:'poster',pages:1,pal:'Mono archive',desc:'Generous white space, one small shape and a quiet line of type.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);return[mkPage({c1:P.bg},[
 mk('rect',{name:'Top rule',x:m,y:m,w:iw,h:2*u,fill:P.ink}),mk('text',{name:'Label',t:'AMELIO — STUDIO NOTES',x:m,y:m+18*u,w:iw,fs:20*u,font:MONO,fw:700,ls:3*u,fill:P.ink}),
 mk('ellipse',{name:'Dot',x:W*.62,y:H*.22,w:W*.22,h:W*.22,fill:P.acc}),
 mk('text',{name:'Statement',t:'Less,\nbut better.',x:m,y:H-m-Math.min(170*u,iw/4)*2.2,w:iw,fs:Math.min(170*u,iw/4),fw:800,lh:1,ls:-4*u,fill:P.ink})])]}},
{id:'festival',name:'Festival of Light',cat:'Cultural',fmt:'poster',pages:1,pal:'Botanical',desc:'Concentric circles build a glowing centre above a serif title.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);const c=W/2,cy=H*.34;const ring=(i:number,k:number,f:string)=>mk('ellipse',{name:'Ring '+(i+1),x:c-W*k/2,y:cy-W*k/2,w:W*k,h:W*k,fill:f});return[mkPage({c1:P.bg},[
 ring(0,.84,P.ink),ring(1,.64,P.acc),ring(2,.44,P.alt),ring(3,.22,P.bg),
 mk('text',{name:'Title',t:'Festival of\nLight 2027',x:m,y:H*.62,w:iw,fs:Math.min(130*u,iw/6.5),font:PF,fw:800,lh:1,al:'center',fill:P.ink}),
 mk('text',{name:'Details',t:'12 — 16 NOVEMBER · RIVERFRONT PARK',x:m,y:H-m-26*u,w:iw,fs:22*u,font:MONO,fw:700,ls:2*u,al:'center',fill:P.ink})])]}},
{id:'portfolio',name:'Selected work',cat:'Portfolio / personal brand',fmt:'social',pages:1,pal:'Digital lavender',desc:'A name, a role and a short list, with a star accent.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);const row=(i:number,a:string,b:string)=>[mk('rect',{name:'Row rule '+(i+1),x:m,y:H*.62+i*92*u,w:iw,h:2*u,fill:P.ink}),mk('text',{name:'Row '+(i+1),t:a,x:m,y:H*.62+i*92*u+20*u,w:iw*.6,fs:34*u,fw:700,fill:P.ink}),mk('text',{name:'Year '+(i+1),t:b,x:m,y:H*.62+i*92*u+26*u,w:iw,fs:24*u,font:MONO,fw:700,al:'right',fill:P.ink})];return[mkPage({c1:P.bg},[
 mk('poly',{name:'Star',x:W*.64,y:m,w:W*.26,h:W*.26,n:8,star:true,fill:P.acc}),
 mk('text',{name:'Name',t:'Aisha\nRahman',x:m,y:H*.18,w:iw,fs:Math.min(190*u,iw/4.2),fw:800,lh:.92,ls:-5*u,fill:P.ink}),
 mk('text',{name:'Role',t:'Brand and motion designer',x:m,y:H*.5,w:iw,fs:32*u,font:BODY,fw:500,fill:P.ink}),
 ...row(0,'Harbour Café identity','2026'),...row(1,'Northline rail wayfinding','2025'),...row(2,'Paper & Pulse posters','2024')])]}},
{id:'offer',name:'Weekend offer',cat:'Brand announcement',fmt:'social',pages:1,pal:'Acid modernism',desc:'A burst shape, a huge number and a clear call to action.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);return[mkPage({c1:P.ink},[
 mk('poly',{name:'Burst',x:W*.2,y:H*.1,w:W*.8,h:W*.8,n:14,star:true,fill:P.acc}),
 mk('text',{name:'Number',t:'50%',x:W*.2,y:H*.3,w:W*.8,fs:Math.min(330*u,W*.26),fw:800,lh:.9,ls:-8*u,al:'center',fill:P.ink}),
 mk('text',{name:'Off',t:'OFF EVERYTHING',x:W*.2,y:H*.3+Math.min(330*u,W*.26)*.95,w:W*.8,fs:44*u,fw:800,ls:2*u,al:'center',fill:P.ink}),
 mk('text',{name:'Until',t:'Until Sunday midnight',x:m,y:H-m-34*u,w:iw,fs:26*u,font:MONO,fw:700,fill:P.bg}),
 mk('text',{name:'Tag',t:'WEEKEND SALE',x:m,y:m,w:iw,fs:30*u,font:MONO,fw:700,ls:3*u,fill:P.acc})])]}},
{id:'flyer',name:'Open day flyer',cat:'Event',fmt:'flyer',pages:1,pal:'AMELIO ivory',desc:'A header band, three info columns and contact details for print.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);const colw=(iw-2*24*u)/3;const col=(i:number,h:string,b:string)=>[mk('text',{name:'Info '+(i+1)+' title',t:h,x:m+i*(colw+24*u),y:H*.42,w:colw,fs:22*u,font:MONO,fw:700,ls:2*u,fill:P.acc}),mk('text',{name:'Info '+(i+1),t:b,x:m+i*(colw+24*u),y:H*.42+44*u,w:colw,fs:30*u,font:BODY,fw:500,lh:1.3,fill:P.ink})];return[mkPage({c1:P.bg},[
 mk('rect',{name:'Header band',x:0,y:0,w:W,h:H*.34,fill:P.acc}),mk('text',{name:'Title',t:'Open day',x:m,y:H*.07,w:iw,fs:Math.min(190*u,iw/4.5),fw:800,lh:.95,ls:-4*u,fill:P.bg}),
 ...col(0,'WHEN','Saturday\n14 June\n10:00 — 16:00'),...col(1,'WHERE','Studio 4\n12 Mill Lane\nFree entry'),...col(2,'WHAT','Tours, talks and a print workshop for all ages'),
 mk('rect',{name:'Footer rule',x:m,y:H-m-90*u,w:iw,h:3*u,fill:P.ink}),mk('text',{name:'Contact',t:'hello@example.org · example.org/openday',x:m,y:H-m-60*u,w:iw,fs:26*u,font:MONO,fw:700,fill:P.ink})])]}},
{id:'launch-carousel',name:'Launch story (4 slides)',cat:'Social carousel',fmt:'carousel',pages:4,pal:'Swiss cobalt',desc:'Cover, one big number, three points and a call to action as one consistent set.',build:(W,H,P)=>{const{u,m,iw}=geo(W,H);const foot=(n:number,ink:string)=>mk('text',{name:'Page no.',t:`0${n} / 04`,x:m,y:H-m-26*u,w:iw,fs:22*u,font:MONO,fw:700,ls:2*u,fill:ink});return[
 mkPage({c1:P.ink},[mk('ellipse',{name:'Orbit',x:W*.4,y:H*.38,w:W*.9,h:W*.9,fill:P.acc}),mk('text',{name:'Title',t:'How we\nshipped\nOrbit',x:m,y:m,w:iw,fs:Math.min(170*u,iw/5),fw:800,lh:.92,ls:-4*u,fill:P.bg}),mk('text',{name:'Swipe',t:'SWIPE →',x:m,y:H-m-60*u,w:iw,fs:28*u,font:MONO,fw:700,ls:3*u,fill:P.bg}),foot(1,P.bg)]),
 mkPage({c1:P.bg},[mk('text',{name:'Number',t:'12',x:m-6*u,y:m,w:iw,fs:Math.min(520*u,iw*.8),fw:800,lh:.9,ls:-12*u,fill:P.acc}),mk('text',{name:'Caption',t:'weeks from first sketch to launch day.',x:m,y:H*.6,w:iw*.8,fs:52*u,fw:700,lh:1.1,fill:P.ink}),foot(2,P.ink)]),
 mkPage({c1:P.alt},[mk('text',{name:'Heading',t:'Three things that worked',x:m,y:m,w:iw,fs:Math.min(100*u,iw/8),fw:800,lh:1,ls:-2*u,fill:P.ink}),mk('text',{name:'List',t:'1  Weekly demos\n2  One owner per decision\n3  A real deadline',x:m,y:H*.34,w:iw,fs:50*u,font:BODY,fw:600,lh:1.6,fill:P.ink}),foot(3,P.ink)]),
 mkPage({c1:P.acc},[mk('text',{name:'CTA',t:'Want the\nfull story?',x:m,y:H*.26,w:iw,fs:Math.min(140*u,iw/6),fw:800,lh:.98,ls:-3*u,fill:P.bg}),mk('rect',{name:'Pill',x:m,y:H*.7,w:340*u,h:90*u,r:45*u,fill:P.ink}),mk('text',{name:'Pill label',t:'Read it now',x:m,y:H*.7+24*u,w:340*u,fs:34*u,fw:700,al:'center',fill:P.bg}),foot(4,P.bg)])]}}
];
const baseMeta:Record<string,{cat:string;fmt:FormatId;pal:string}>={bigtype:{cat:'Typography-led',fmt:'poster',pal:'AMELIO ivory'},quote:{cat:'Typography-led',fmt:'social',pal:'Botanical'},event:{cat:'Event',fmt:'poster',pal:'Sunset cinema'},photo:{cat:'Photo-led',fmt:'social',pal:'AMELIO ivory'},split:{cat:'Minimal',fmt:'social',pal:'Swiss cobalt'},swiss:{cat:'Swiss / International',fmt:'poster',pal:'AMELIO ivory'},announce:{cat:'Brand announcement',fmt:'social',pal:'Indian editorial'},carousel:{cat:'Social carousel',fmt:'carousel',pal:'Acid modernism'}};
const famCat:Record<string,string>={swiss:'Swiss / International',bauhaus:'Geometric',constructivist:'Experimental',brutalist:'Brutalist',editorial:'Editorial',luxury:'Minimal',typographic:'Typography-led',event:'Music',cinema:'Cultural',exhibition:'Cultural',risograph:'Experimental',vintage:'Cultural',geometric:'Geometric',hospitality:'Food / Restaurant',product:'Product launch',corporate:'Brand announcement',infographic:'Brand announcement',indian:'Cultural',photo:'Photo-led',collage:'Experimental',fashion:'Fashion',architecture:'Cultural',illustrated:'Experimental',motion:'Experimental',international:'Swiss / International'};
const base:Entry[]=TEMPLATES.map(t=>({id:t.id,name:t.name,desc:t.desc,pages:t.id==='carousel'?5:1,...baseMeta[t.id],build:t.build}));
const fams:Entry[]=FAMILIES.map(f=>({id:'fam-'+f.id,name:f.name,cat:famCat[f.id]||'Editorial',fmt:'poster' as FormatId,pages:1,pal:'AMELIO ivory',desc:f.purpose,build:(W,H)=>buildFamily(f,W,H,true)}));
export const CATALOG:Entry[]=[...fresh,...base,...fams];
export const CATS=['Swiss / International','Editorial','Brutalist','Minimal','Cultural','Event','Music','Fashion','Food / Restaurant','Product launch','Brand announcement','Typography-led','Photo-led','Geometric','Experimental','Social carousel','Portfolio / personal brand'];
export const palOf=(e:Entry)=>PALS[e.pal]||PALS['AMELIO ivory'];
export const presetFor=(id:string)=>PRESETS.find(p=>p.id===id);
/** Default preset for an entry's intended format. */
export const defPreset=(e:Entry)=>({poster:'a3',social:'ig-45',carousel:'ig-45',story:'ig-story',flyer:'a5',banner:'web-hero',custom:'ig-11'} as Record<string,string>)[e.fmt];
// Design families: a campaign set of linked designs sharing one palette. Each member keeps a link flag the user can switch off.
export type CampMember={label:string;preset:string;tpl:string};
export type Camp={id:string;name:string;note:string;pal:string;members:CampMember[]};
export const CAMPS:Camp[]=[
 {id:'event',name:'Event campaign',note:'A poster, an Instagram post and a Story that share one palette.',pal:'Sunset cinema',members:[{label:'Poster',preset:'a3',tpl:'event'},{label:'Instagram post',preset:'ig-45',tpl:'event'},{label:'Story',preset:'ig-story',tpl:'event'}]},
 {id:'launch',name:'Product launch',note:'A launch post, a four-slide carousel and a wide banner.',pal:'Swiss cobalt',members:[{label:'Launch post',preset:'ig-45',tpl:'launch'},{label:'Carousel',preset:'ig-45',tpl:'launch-carousel'},{label:'Banner',preset:'li-land',tpl:'launch'}]},
 {id:'menu',name:'Restaurant offer',note:'A flyer, a square post and a Story for the same menu.',pal:'Indian editorial',members:[{label:'Flyer',preset:'a5',tpl:'menu'},{label:'Square post',preset:'ig-11',tpl:'menu'},{label:'Story',preset:'ig-story',tpl:'menu'}]},
 {id:'brand',name:'Brand announcement',note:'A poster, a post and a LinkedIn banner announcing the same news.',pal:'Digital lavender',members:[{label:'Poster',preset:'a3',tpl:'announce'},{label:'Post',preset:'ig-45',tpl:'announce'},{label:'LinkedIn',preset:'li-land',tpl:'announce'}]}];

/** Builds a new document for a size and an optional catalogue entry. Page count is honoured for carousels and sets. */
export function makeDoc(e:Entry|null,presetId:string,palName:string,pages=0,custom?:{w:number;h:number}):PDoc{
 const pr=PRESETS.find(p=>p.id===presetId);const W=custom?custom.w:pr?pr.w:1080,H=custom?custom.h:pr?pr.h:1080;const P=PALS[palName]||PALS['AMELIO ivory'];
 let pg:Page[]=e?e.build(W,H,P):[mkPage({c1:P.bg},[])];
 if(pages>0){while(pg.length<pages){const l=pg[pg.length-1];pg=[...pg,{...l,id:nid(),bg:{...l.bg},objs:e?l.objs.map(o=>({...o,id:nid()})):[]}]}pg=pg.slice(0,pages)}
 return{presetId:custom||!pr?'custom':pr.id,w:Math.round(W),h:Math.round(H),pages:pg,palName}}
