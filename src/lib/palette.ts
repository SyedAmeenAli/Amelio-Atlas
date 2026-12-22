// Palette maths for the Colour lab. Perceptual work is done in OKLCH (Björn Ottosson's OKLab), contrast uses WCAG 2.x luminance.
import {hex2rgb,ratio} from './colour';
export const ROLES=['Background','Surface','Text','Muted text','Accent','Accent 2','Success','Warning','Danger','Border'] as const;
export const RKEY=['bg','surface','text','muted','accent','accent2','success','warning','danger','border'];
const lin=(v:number)=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
const gam=(v:number)=>{const c=v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055;return Math.round(Math.min(1,Math.max(0,c))*255)};
export const toOk=(hex:string):[number,number,number]=>{const[r,g,b]=hex2rgb(hex).map(lin);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
const fromOkRaw=(L:number,a:number,b:number):[number,number,number]=>{const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]};
const hex=(r:number,g:number,b:number)=>'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
/** OKLCH to hex; reduces chroma until the colour fits the sRGB gamut. */
export const lch=(L:number,C:number,h:number)=>{L=Math.min(1,Math.max(0,L));const hr=h*Math.PI/180;let c=C;for(let i=0;i<24;i++){const[r,g,b]=fromOkRaw(L,c*Math.cos(hr),c*Math.sin(hr));if(r>=-.0005&&r<=1.0005&&g>=-.0005&&g<=1.0005&&b>=-.0005&&b<=1.0005)return hex(gam(r),gam(g),gam(b));c*=.92}return hex(gam(L**3),gam(L**3),gam(L**3))};
export const toLch=(h:string):[number,number,number]=>{const[L,a,b]=toOk(h);return[L,Math.hypot(a,b),(Math.atan2(b,a)*180/Math.PI+360)%360]};
export const mix=(a:string,b:string,t:number)=>{const x=toOk(a),y=toOk(b);const m=x.map((v,i)=>v+(y[i]-v)*t);const[r,g,bb]=fromOkRaw(m[0],m[1],m[2]);return hex(gam(r),gam(g),gam(bb))};
/** Moves lightness (keeping hue and chroma) until the contrast against `bg` reaches `min`. */
export const fit=(c:string,bg:string,min:number)=>{if(ratio(c,bg)>=min)return c;const[L,C,h]=toLch(c);const dark=toLch(bg)[0]>.6;let l=L;for(let i=0;i<60;i++){l+=dark?-.015:.015;const n=lch(l,C,h);if(ratio(n,bg)>=min)return n;if(l<0||l>1)break}return dark?'#000000':'#FFFFFF'};
export type Kind='complementary'|'analogous'|'triadic'|'split'|'tetradic'|'monochrome';
export const KINDS:[Kind,string][]=[['complementary','Complementary'],['analogous','Analogous'],['triadic','Triadic'],['split','Split-complementary'],['tetradic','Tetradic'],['monochrome','Monochromatic']];
const OFF:Record<Kind,number[]>={complementary:[0,180],analogous:[0,30,-30],triadic:[0,120,240],split:[0,150,210],tetradic:[0,90,180,270],monochrome:[0]};
export const harmony=(base:string,kind:Kind)=>{const[L,C,h]=toLch(base);return OFF[kind].map(o=>lch(L,C,(h+o+360)%360))};
/** Builds a full 10-role palette from a base colour. */
export function build(base:string,kind:Kind,dark=false):string[]{
 const[L0,C0,h0]=toLch(base);const C=Math.max(.04,Math.min(.2,C0));const hs=OFF[kind].map(o=>(h0+o+360)%360);const h2=hs[1]??(h0+40)%360;
 const bg=dark?lch(.18,.014,h0):lch(.965,.012,h0),surface=dark?lch(.235,.02,h0):lch(.925,.02,h0);
 const text=fit(dark?lch(.95,.01,h0):lch(.22,.02,h0),bg,12),muted=fit(dark?lch(.72,.025,h0):lch(.46,.03,h0),surface,4.5);
 const aL=dark?Math.max(.7,L0):Math.min(.55,Math.max(.4,L0));const accent=fit(lch(aL,C,h0),bg,4.5);
 const accent2=fit(lch(aL,monoC(kind,C),h2),bg,3);
 return[bg,surface,text,muted,accent,accent2,fit(lch(aL,.14,150),bg,3),fit(lch(dark?.8:.62,.15,80),bg,3),fit(lch(aL,.17,28),bg,3),dark?lch(.3,.02,h0):lch(.86,.02,h0)]}
const monoC=(k:Kind,c:number)=>k==='monochrome'?c*.55:c;
export const labelOf=(h:string)=>{const[,c,hue]=toLch(h);if(c<.03)return'neutral';return(hue<45||hue>=345)?'red':hue<75?'orange':hue<105?'yellow':hue<170?'green':hue<215?'cyan':hue<265?'blue':hue<320?'purple':'pink'};
export const warm=(h:string)=>{const[,c,hue]=toLch(h);return c<.03?'neutral':(hue<110||hue>=330)?'warm':'cool'};
/** Dark variant of a light palette: same hues, re-fitted for a dark background. */
export const darken=(p:string[]):string[]=>{const[,,h0]=toLch(p[4]);const bg=lch(.18,.014,toLch(p[0])[2]),surface=lch(.235,.02,toLch(p[0])[2]);const lift=(c:string,min:number)=>{const[L,C,h]=toLch(c);return fit(lch(Math.max(.68,L+.18),C,h),bg,min)};
 return[bg,surface,fit(lch(.95,.01,toLch(p[2])[2]),bg,12),fit(lch(.72,.025,toLch(p[3])[2]),surface,4.5),lift(p[4],4.5),lift(p[5],3),lift(p[6],3),lift(p[7],3),lift(p[8],3),lch(.3,.02,h0)]};
// Mood / industry generator: a transparent keyword table, not a language model.
const MOODS:[string[],{h:number;c:number;l:number;k:Kind;dark?:boolean;why:string}][]=[
 [['calm','serene','spa','wellness','peaceful','quiet','soft'],{h:205,c:.07,l:.55,k:'analogous',why:'low chroma cool blue-green reads quiet'}],
 [['energetic','sport','bold','loud','power','fitness','active'],{h:35,c:.19,l:.58,k:'triadic',why:'high chroma warm hues read active'}],
 [['luxury','premium','elegant','jewellery','jewelry','gold','refined'],{h:85,c:.09,l:.62,k:'monochrome',dark:true,why:'muted gold on a dark ground is a common luxury convention'}],
 [['tech','saas','startup','software','ai','digital','app'],{h:262,c:.16,l:.5,k:'split',why:'saturated blue-violet is common for software'}],
 [['nature','organic','eco','garden','botanical','sustainable','forest'],{h:145,c:.09,l:.5,k:'analogous',why:'earthy greens with low chroma'}],
 [['food','restaurant','cafe','coffee','bakery','cosy','warm'],{h:52,c:.13,l:.52,k:'analogous',why:'warm orange-browns suggest baking and roasting'}],
 [['playful','kids','fun','toy','children','candy'],{h:335,c:.18,l:.6,k:'tetradic',why:'high chroma with several hues feels lively'}],
 [['editorial','culture','museum','gallery','book','magazine','paper'],{h:28,c:.12,l:.5,k:'monochrome',why:'a single warm accent on paper-like neutrals'}],
 [['medical','health','clinic','care','hospital','pharmacy'],{h:190,c:.09,l:.52,k:'complementary',why:'clean cyan-teal with a warm counterpoint'}],
 [['finance','bank','trust','legal','insurance','corporate'],{h:255,c:.11,l:.45,k:'analogous',why:'restrained blue is a common trust signal in Western finance (not universal)'}],
 [['fashion','beauty','cosmetic','boutique'],{h:350,c:.1,l:.5,k:'complementary',why:'dusty rose against a deep contrast'}],
 [['night','dark','cinema','music','club','gaming','neon'],{h:300,c:.17,l:.7,k:'split',dark:true,why:'a dark ground lets saturated accents glow'}],
 [['sunset','dusk','autumn','fall'],{h:40,c:.14,l:.55,k:'analogous',why:'orange to rose in descending light'}],
 [['ocean','sea','water','marine','coastal'],{h:230,c:.1,l:.5,k:'analogous',why:'blue-cyan range'}]];
export function mood(text:string){const w=text.toLowerCase().split(/[^a-z]+/).filter(Boolean);const hits=MOODS.filter(([ks])=>ks.some(k=>w.includes(k)));if(!hits.length)return null;const sum=hits.reduce((a,[,m])=>({h:a.h+m.h,c:a.c+m.c,l:a.l+m.l}),{h:0,c:0,l:0});const n=hits.length;const first=hits[0][1];
 // average hue on the circle for 2+ hits
 const x=hits.reduce((a,[,m])=>a+Math.cos(m.h*Math.PI/180),0),y=hits.reduce((a,[,m])=>a+Math.sin(m.h*Math.PI/180),0);const h=n>1?(Math.atan2(y,x)*180/Math.PI+360)%360:first.h;
 return{base:lch(sum.l/n,sum.c/n,h),kind:first.k,dark:hits.some(([,m])=>m.dark),why:hits.map(([ks,m])=>`${ks.find(k=>w.includes(k))}: ${m.why}`).join('; ')}}
export const MOOD_WORDS=MOODS.flatMap(([k])=>k.slice(0,2)).slice(0,18);
export function shuffle(cur:string[],locked:boolean[],dark:boolean):string[]{const kind=KINDS[Math.floor(Math.random()*KINDS.length)][0];const base=lch(.45+Math.random()*.2,.07+Math.random()*.12,Math.random()*360);const n=build(base,kind,dark);return cur.map((c,i)=>locked[i]?c:n[i])}
export const ramp=(c:string,steps=11)=>{const[,C,h]=toLch(c);const names=[50,100,200,300,400,500,600,700,800,900,950];return Array.from({length:steps},(_,i)=>{const t=i/(steps-1);return[String(names[i]),lch(.97-t*.77,C*(1-Math.abs(t-.5)*.6),h)] as [string,string]})};
export const tints=(c:string,n=7)=>Array.from({length:n},(_,i)=>mix(c,'#FFFFFF',(i+1)/(n+1)));
export const shades=(c:string,n=7)=>Array.from({length:n},(_,i)=>mix(c,'#000000',(i+1)/(n+1)));
export const tones=(c:string,n=7)=>{const[L]=toLch(c);const g=lch(L,0,0);return Array.from({length:n},(_,i)=>mix(c,g,(i+1)/(n+1)))};
export type GKind='linear'|'radial'|'conic'|'mesh';
export const gradient=(k:GKind,cols:string[],angle:number,bg:string)=>{const s=cols.join(', ');if(k==='linear')return`linear-gradient(${angle}deg, ${s})`;if(k==='radial')return`radial-gradient(circle at 30% 30%, ${s})`;if(k==='conic')return`conic-gradient(from ${angle}deg at 50% 50%, ${[...cols,cols[0]].join(', ')})`;
 const pos=['15% 20%','85% 15%','75% 85%','20% 80%'];return cols.slice(0,4).map((c,i)=>`radial-gradient(circle at ${pos[i]}, ${c} 0%, transparent 55%)`).join(', ')+`, ${bg}`};
// Colour-vision deficiency matrices (Machado, Oliveira & Fernandes 2009, severity 1.0), applied in linear RGB.
export const CVD:Record<string,number[]>={protanopia:[.152286,1.052583,-.204868,0,0,.114503,.786281,.099216,0,0,-.003882,-.048116,1.051998,0,0,0,0,0,1,0],deuteranopia:[.367322,.860646,-.227968,0,0,.280085,.672501,.047413,0,0,-.01182,.04294,.968881,0,0,0,0,0,1,0],tritanopia:[1.255528,-.076749,-.178779,0,0,-.078411,.930809,.147602,0,0,.004733,.691367,.3039,0,0,0,0,0,1,0],achromatopsia:[.2126,.7152,.0722,0,0,.2126,.7152,.0722,0,0,.2126,.7152,.0722,0,0,0,0,0,1,0]};
export const PAIRS:[string,number,number,boolean][]=[['Text on background',2,0,false],['Text on surface',2,1,false],['Muted text on background',3,0,false],['Muted text on surface',3,1,false],['Accent on background (links)',4,0,false],['Background on accent (button label)',0,4,false],['Accent 2 on background',5,0,true],['Success on background',6,0,true],['Warning on background',7,0,true],['Danger on background',8,0,true]];
export const pairResults=(p:string[])=>PAIRS.map(([l,a,b,big])=>{const r=ratio(p[a],p[b]);return{label:l,a,b,big,r,ok:r>=(big?3:4.5)}});
export const toCSS=(l:string[],d:string[])=>{const v=(p:string[])=>RKEY.map((k,i)=>`  --color-${k}:${p[i]};`).join('\n');return`:root{\n${v(l)}\n}\n[data-theme="dark"]{\n${v(d)}\n}\n@media (prefers-color-scheme: dark){\n  :root:not([data-theme="light"]){\n${v(d).replace(/^/gm,'  ')}\n  }\n}`};
export const toJSON=(l:string[],d:string[])=>JSON.stringify({light:Object.fromEntries(RKEY.map((k,i)=>[k,l[i]])),dark:Object.fromEntries(RKEY.map((k,i)=>[k,d[i]]))},null,2);
export const toW3C=(l:string[],d:string[])=>JSON.stringify({color:{light:Object.fromEntries(RKEY.map((k,i)=>[k,{$value:l[i],$type:'color'}])),dark:Object.fromEntries(RKEY.map((k,i)=>[k,{$value:d[i],$type:'color'}]))}},null,2);
export const toTailwind=(l:string[])=>`// tailwind.config.js (uses the CSS variables above)\nmodule.exports={theme:{extend:{colors:{\n${RKEY.map(k=>`  '${k}':'var(--color-${k})'`).join(',\n')}\n}}}}`;
/** Expands a classic 5-colour palette (background, surface, text, muted, accent) into the 10 roles. */
export const extend=(p5:string[]):string[]=>{const[L0,C,h]=toLch(p5[4]);const bg=p5[0];const L=Math.min(.58,Math.max(.4,L0));const dk=toLch(bg)[0]<.5;return[...p5,fit(lch(L,Math.max(.05,C),(h+40)%360),bg,3),fit(lch(L,.14,150),bg,3),fit(lch(dk?.8:.62,.15,80),bg,3),fit(lch(L,.17,28),bg,3),mix(bg,p5[2],.14)]};

/** The harmonies in plain words, for the simple view of the Colour page. */
export const RULES:Record<Kind,[name:string,why:string]>={analogous:['Neighbours','Colours that sit side by side on the wheel. Calm and natural.'],complementary:['Opposites','Two colours from opposite sides. Strong and lively, so let one lead.'],split:['Soft opposites','One colour and the two beside its opposite. Lively, but easier to balance.'],triadic:['Triangle','Three colours the same distance apart. Playful and balanced.'],tetradic:['Square','Four colours. Rich, so use one a lot and the others a little.'],monochrome:['One colour','Light and dark versions of a single colour. Always tidy.']};
export const spread=(kind:Kind)=>OFF[kind];
/** Moves only the colours that are hard to read, as little as possible, and leaves the page and card colours alone. */
export function readable(p:string[]):string[]{const o=[...p];const go=(i:number,min:number,on:number[])=>{for(const b of [...on,...on])o[i]=fit(o[i],o[b],min)};go(2,4.5,[0,1]);go(3,4.5,[0,1]);go(4,4.5,[0]);for(const i of [5,6,7,8])go(i,3,[0]);return o}
/** Does the second colour really sit where the rule puts it? False for palettes picked by hand or taken from a photo. */
export const follows=(main:string,second:string,kind:Kind)=>{const[,c1,a]=toLch(main),[,c2,b]=toLch(second);if(c1<.02||c2<.02)return false;const d=((b-a)%360+360)%360;return OFF[kind].some((o,i)=>(i||OFF[kind].length===1)&&Math.min(Math.abs(d-((o+360)%360)),360-Math.abs(d-((o+360)%360)))<16)};
export const ruleOf=(p:string[]):Kind=>(['analogous','complementary','split','triadic','tetradic','monochrome'] as Kind[]).find(k=>follows(p[4],p[5],k))||'analogous';
/** A new palette that keeps every locked role. */
export const surprise=():{base:string;kind:Kind}=>({base:lch(.42+Math.random()*.22,.08+Math.random()*.12,Math.random()*360),kind:KINDS[Math.floor(Math.random()*KINDS.length)][0]});
