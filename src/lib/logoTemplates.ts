// Logo templates: each builds plain, editable Trace & Vector objects (shapes, paths, live text) on role layers.
// Nothing here is a picture. Starting a template creates a project whose objects can all be selected and changed.
import {Obj,Role,createProject,mkObj,touch,uid} from './trace';
import {node} from './pathTool';

export type Cat='Monogram'|'Wordmark'|'Lettermark'|'Symbol'|'Emblem'|'Combination'|'Icon system'|'Custom';
export type Tpl={id:string;cat:Cat;name:string;desc:string;w:number;h:number;make:(brand:string,ini:string)=>Obj[]};
export const CATS:Cat[]=['Monogram','Wordmark','Lettermark','Symbol','Emblem','Combination','Icon system','Custom'];

const INK='#171513',ACC='#F04E18',CREAM='#F8F0E7';
const O=(role:Role,k:Obj['k'],p:Partial<Obj>)=>mkObj(role,k,{fill:'none',stroke:'none',sw:0,...p});
const T=(role:Role,t:string,x:number,y:number,fs:number,font:string,p:Partial<Obj>={})=>O(role,'text',{t,x,y,fs,font,fw:700,fill:INK,...p});
// pick a font size that keeps a line of text inside a width (rough average glyph width)
const fit=(t:string,width:number,max:number,k=.58)=>Math.round(Math.min(max,width/Math.max(1,t.length*k)));
const P=(role:Role,pts:[number,number][],p:Partial<Obj>)=>O(role,'path',{nodes:pts.map(([x,y])=>node(x,y)),closed:true,...p});

export const initialsOf=(b:string)=>{const w=b.trim().split(/\s+/).filter(Boolean);return(w.length>1?w[0][0]+w[1][0]:b.trim().slice(0,2)).toUpperCase()||'AB'};

const quatre=(role:Role,cx:number,cy:number,s:number,fill:string)=>{const a=.2*s,b=.42*s,d=.17*s;return[O(role,'ellipse',{x:cx,y:cy-d*2,w:a*2,h:b*1.6,fill}),O(role,'ellipse',{x:cx+d*2,y:cy,w:b*1.6,h:a*2,fill}),O(role,'ellipse',{x:cx,y:cy+d*2,w:a*2,h:b*1.6,fill}),O(role,'ellipse',{x:cx-d*2,y:cy,w:b*1.6,h:a*2,fill})]};
const orbit=(role:Role,cx:number,cy:number,s:number)=>[O(role,'ellipse',{x:cx,y:cy,w:s,h:s,stroke:INK,sw:Math.max(4,s/22)}),O(role,'ellipse',{x:cx,y:cy,w:s*.62,h:s*.62,stroke:INK,sw:Math.max(4,s/22)}),O(role,'ellipse',{x:cx+s*.31,y:cy,w:s*.2,h:s*.2,fill:ACC})];

export const TEMPLATES:Tpl[]=[
 {id:'mono-ring',cat:'Monogram',name:'Ring monogram',desc:'Initials inside a single ring.',w:1000,h:1000,make:(b,i)=>[O('symbol','ellipse',{x:500,y:500,w:700,h:700,stroke:INK,sw:14}),T('symbol',i,500,505,i.length>1?300:420,'archivo-black',{ls:-6})]},
 {id:'mono-interlock',cat:'Monogram',name:'Interlocking rings',desc:'Two overlapping rings, one letter each.',w:1000,h:1000,make:(b,i)=>[O('symbol','ellipse',{x:390,y:500,w:480,h:480,stroke:INK,sw:12}),O('symbol','ellipse',{x:610,y:500,w:480,h:480,stroke:ACC,sw:12}),T('symbol',i[0]||'A',390,505,240,'bodoni-moda',{fw:700}),T('symbol',i[1]||i[0]||'B',610,505,240,'bodoni-moda',{fw:700,fill:ACC})]},
 {id:'mono-geo',cat:'Monogram',name:'Geometric block',desc:'Rounded square with knocked-out initials.',w:1000,h:1000,make:(b,i)=>[O('symbol','rect',{x:500,y:500,w:680,h:680,r:110,fill:INK}),T('symbol',i,500,508,i.length>1?290:400,'archivo-black',{fill:CREAM,ls:-4})]},
 {id:'mono-editorial',cat:'Monogram',name:'Editorial monogram',desc:'Serif initials between fine rules.',w:1000,h:1000,make:(b,i)=>[O('symbol','path',{nodes:[node(220,330),node(780,330)],closed:false,stroke:INK,sw:6}),O('symbol','path',{nodes:[node(220,670),node(780,670)],closed:false,stroke:INK,sw:6}),T('symbol',i,500,505,260,'bodoni-moda',{fw:700,ls:6})]},
 {id:'wm-min',cat:'Wordmark',name:'Minimal wordmark',desc:'Clean grotesque name, lower case.',w:1400,h:600,make:(b)=>{const t=b.toLowerCase();return[T('wordmark',t,700,300,fit(t,1200,260,.56),'bricolage-grotesque',{ls:-4})]}},
 {id:'wm-cond',cat:'Wordmark',name:'Condensed caps',desc:'Tall condensed capitals with a rule.',w:1400,h:600,make:(b)=>{const t=b.toUpperCase();return[T('wordmark',t,700,270,fit(t,1200,300,.42),'bebas-neue',{ls:10,fw:400}),O('wordmark','path',{nodes:[node(200,420),node(1200,420)],closed:false,stroke:ACC,sw:10})]}},
 {id:'wm-serif',cat:'Wordmark',name:'Spaced serif',desc:'Light serif capitals with wide tracking.',w:1400,h:600,make:(b)=>{const t=b.toUpperCase();return[T('wordmark',t,700,300,fit(t,1100,180,.78),'cormorant-garamond',{ls:26,fw:700})]}},
 {id:'lm-circle',cat:'Lettermark',name:'Letter in circle',desc:'One bold letter on a filled circle.',w:1000,h:1000,make:(b,i)=>[O('symbol','ellipse',{x:500,y:500,w:700,h:700,fill:ACC}),T('symbol',i[0]||'A',500,520,470,'abril-fatface',{fw:400,fill:CREAM})]},
 {id:'lm-tri',cat:'Lettermark',name:'Letter and triangle',desc:'A letter resting on a bold triangle.',w:1000,h:1000,make:(b,i)=>[O('symbol','poly',{x:500,y:540,w:640,h:560,n:3,fill:INK}),T('symbol',i[0]||'A',500,590,300,'archivo-black',{fill:CREAM})]},
 {id:'sym-petal',cat:'Symbol',name:'Four petals',desc:'Four ellipses forming a quatrefoil.',w:1000,h:1000,make:()=>quatre('symbol',500,500,1000,INK)},
 {id:'sym-orbit',cat:'Symbol',name:'Orbit',desc:'Concentric rings with an accent dot.',w:1000,h:1000,make:()=>orbit('symbol',500,500,700)},
 {id:'sym-geo',cat:'Symbol',name:'Stacked geometry',desc:'Circle, square and triangle in a column.',w:1000,h:1000,make:()=>[O('symbol','ellipse',{x:500,y:260,w:240,h:240,fill:ACC}),O('symbol','rect',{x:500,y:500,w:240,h:240,fill:INK}),O('symbol','poly',{x:500,y:740,w:260,h:230,n:3,fill:INK})]},
 {id:'emb-badge',cat:'Emblem',name:'Round badge',desc:'Double ring with name, year and star.',w:1000,h:1000,make:(b)=>{const t=b.toUpperCase();return[O('symbol','ellipse',{x:500,y:500,w:860,h:860,stroke:INK,sw:14}),O('symbol','ellipse',{x:500,y:500,w:740,h:740,stroke:INK,sw:4}),O('symbol','star',{x:500,y:330,w:110,h:110,n:5,fill:ACC}),T('wordmark',t,500,520,fit(t,560,150,.62),'alfa-slab-one',{fw:400}),T('tagline','EST. '+new Date().getFullYear(),500,660,48,'dm-sans',{ls:10,fw:500})]}},
 {id:'emb-shield',cat:'Emblem',name:'Shield crest',desc:'Shield outline with a centre letter.',w:1000,h:1000,make:(b,i)=>[P('symbol',[[250,190],[750,190],[750,520],[500,830],[250,520]],{stroke:INK,sw:16,join:'round'} as any),T('symbol',i[0]||'A',500,470,320,'bodoni-moda',{fw:700})]},
 {id:'comb-h',cat:'Combination',name:'Horizontal lockup',desc:'Symbol with the name to its right.',w:1400,h:600,make:(b)=>{const t=b;return[...quatre('symbol',300,300,420,ACC),T('wordmark',t,860,300,fit(t,700,170,.56),'bricolage-grotesque',{ls:-3})]}},
 {id:'comb-v',cat:'Combination',name:'Stacked lockup',desc:'Symbol above the name.',w:1000,h:1000,make:(b)=>[...orbit('symbol',500,360,400),T('wordmark',b.toUpperCase(),500,720,fit(b,820,120,.7),'barlow-condensed',{ls:14}),T('tagline','DESIGN STUDIO',500,820,34,'dm-sans',{ls:14,fw:500})]},
 {id:'icon-app',cat:'Icon system',name:'App icon',desc:'Rounded square tile with a mark.',w:512,h:512,make:(b,i)=>[O('symbol','rect',{x:256,y:256,w:460,h:460,r:104,fill:ACC}),T('symbol',i[0]||'A',256,276,300,'archivo-black',{fill:CREAM})]},
 {id:'icon-set',cat:'Icon system',name:'Icon grid',desc:'Four matching glyphs in tiles.',w:1000,h:1000,make:()=>{const tile=(x:number,y:number)=>O('symbol','rect',{x,y,w:380,h:380,r:60,stroke:INK,sw:8});return[tile(290,290),tile(710,290),tile(290,710),tile(710,710),O('symbol','ellipse',{x:290,y:290,w:170,h:170,fill:INK}),O('symbol','rect',{x:710,y:290,w:160,h:160,fill:ACC}),O('symbol','poly',{x:290,y:710,w:180,h:160,n:3,fill:ACC}),O('symbol','star',{x:710,y:710,w:180,h:180,n:5,fill:INK})]}},
 {id:'custom',cat:'Custom',name:'Blank canvas',desc:'An empty artboard. Draw, import or trace.',w:1000,h:1000,make:()=>[]},
];

export const tplById=(id:string)=>TEMPLATES.find(t=>t.id===id);

/** Create a logo project from a template. The objects are placed on the Symbol / Wordmark layers and stay fully editable. */
export function createLogo(o:{title:string;brand?:string;tpl?:Tpl;w?:number;h?:number}){
 const tpl=o.tpl;const brand=(o.brand||o.title||'Brand').trim();
 const p=createProject({title:o.title,kind:'logo',brand,w:tpl?.w??o.w??1000,h:tpl?.h??o.h??1000});
 if(tpl){const objs=tpl.make(brand,initialsOf(brand));
  const lay=(r:Role)=>p.layers.find(l=>l.role===r)?.id;
  const roles:Role[]=['tagline'];if(!lay('tagline')&&objs.some(x=>x.layer==='tagline')){p.layers.push({id:uid('l'),name:'Tagline',type:'vector',visible:true,locked:false,opacity:1,role:'tagline'})}
  void roles;
  p.objs=objs.map(x=>({...x,layer:lay(x.layer as Role)||p.layers[0].id}));
  p.kind='logo'}
 p.exp={...p.exp,crop:true};
 touch(p);return p}
