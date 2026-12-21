// Design Systems: learning content plus a token builder model. Nothing here is measured or ranked.
// Public systems are listed as links only; AMELIO has not audited them. Reviewed 2026-12-21.
export const DS_REVIEWED='2026-12-21';
export type Real={id:string;name:string;by:string;url:string;what:string;case?:string};
export const REAL:Real[]=[
 {id:'material',name:'Material Design',by:'Google',url:'https://m3.material.io/',what:'Components, motion and theming guidance for apps and the web.',case:'material'},
 {id:'govuk',name:'GOV.UK Design System',by:'UK Government Digital Service',url:'https://design-system.service.gov.uk/',what:'Styles, components and patterns for UK government services.',case:'govuk'},
 {id:'carbon',name:'Carbon',by:'IBM',url:'https://carbondesignsystem.com/',what:'An open source design system for products and digital experiences.'},
 {id:'polaris',name:'Polaris',by:'Shopify',url:'https://polaris.shopify.com/',what:'Guidance and components for building in the Shopify admin.'},
 {id:'primer',name:'Primer',by:'GitHub',url:'https://primer.style/',what:'GitHub’s design system: foundations, components and patterns.'},
 {id:'atlassian',name:'Atlassian Design System',by:'Atlassian',url:'https://atlassian.design/',what:'Foundations, components and content guidance for Atlassian products.'},
 {id:'hig',name:'Human Interface Guidelines',by:'Apple',url:'https://developer.apple.com/design/human-interface-guidelines/',what:'Platform design guidance for Apple devices.'},
 {id:'spectrum',name:'Spectrum',by:'Adobe',url:'https://spectrum.adobe.com/',what:'Adobe’s design system, with accessibility and design-token guidance.'}];
export type Part={t:string;d:string;ask:string};
export const ANATOMY:Part[]=[
 {t:'Design tokens',d:'Named values for colour, type, spacing, radius and shadow. Components read tokens instead of raw numbers, so one change updates everything.',ask:'Are values named by role (text-muted) or by look (grey-600)?'},
 {t:'Components',d:'Reusable parts such as buttons, inputs and cards, each with states: default, hover, focus, disabled, error.',ask:'Does every component show all of its states?'},
 {t:'Patterns',d:'How components combine to solve a recurring job: a sign-in form, an empty state, a confirmation.',ask:'Is there guidance on when not to use a pattern?'},
 {t:'Guidelines',d:'Rules for voice, accessibility, layout and motion that don’t fit inside one component.',ask:'Are accessibility notes written per component?'},
 {t:'Governance',d:'Who may change the system, how changes are proposed and how teams hear about them.',ask:'Is there a changelog and a way to contribute?'}];
// Builder model
export type Sys={id:string;name:string;brand:string;bg:string;fg:string;ratio:number;base:number;space:number;radius:number;head:string;body:string;updated:number};
export const FONTS:[string,string][]=[['Archivo','Archivo,system-ui,sans-serif'],['Geist','Geist,system-ui,sans-serif'],['IBM Plex Mono','"IBM Plex Mono",ui-monospace,monospace'],['System UI','system-ui,sans-serif'],['Georgia','Georgia,serif']];
export const fam=(n:string)=>FONTS.find(f=>f[0]===n)?.[1]||'system-ui,sans-serif';
export const RATIOS:[number,string][]=[[1.125,'Major second 1.125'],[1.2,'Minor third 1.2'],[1.25,'Major third 1.25'],[1.333,'Perfect fourth 1.333'],[1.5,'Perfect fifth 1.5']];
export const NEW=():Sys=>({id:'ds'+Date.now().toString(36),name:'My system',brand:'#F05222',bg:'#F5F0E8',fg:'#171614',ratio:1.25,base:16,space:8,radius:8,head:'Archivo',body:'Geist',updated:Date.now()});
const h2=(n:number)=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0');
const rgb=(h:string):[number,number,number]=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255]};
export const mix=(a:string,b:string,t:number)=>{const x=rgb(a),y=rgb(b);return'#'+[0,1,2].map(i=>h2(x[i]+(y[i]-x[i])*t)).join('')};
export const valid=(h:string)=>/^#[0-9a-fA-F]{6}$/.test(h);
export type Tok={colors:[string,string][];type:[string,number][];space:[string,number][];radii:[string,number][]};
export function tokens(s:Sys,dark=false):Tok{
 const bg=dark?s.fg:s.bg,fg=dark?s.bg:s.fg;
 const brand=dark?mix(s.brand,'#ffffff',.25):s.brand;
 return{colors:[['bg',bg],['surface',mix(bg,fg,.04)],['subtle',mix(bg,fg,.08)],['border',mix(bg,fg,.2)],['text',fg],['text-muted',mix(fg,bg,.35)],['brand',brand],['brand-hover',mix(brand,fg,.15)],['brand-tint',mix(brand,bg,.85)],['on-brand',bestOn(brand)]],
  type:[-2,-1,0,1,2,3,4,5].map((n,i)=>[['xs','sm','base','lg','xl','2xl','3xl','4xl'][i],Math.round(s.base*Math.pow(s.ratio,n)*10)/10] as [string,number]),
  space:[['1',.5],['2',1],['3',1.5],['4',2],['5',3],['6',4],['7',6],['8',8]].map(([k,m])=>['space-'+k,s.space*(m as number)] as [string,number]),
  radii:[['sm',Math.round(s.radius*.5)],['md',s.radius],['lg',Math.round(s.radius*2)],['pill',999]]}}
function lin(c:number){c/=255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)}
const lumOf=(h:string)=>{const[r,g,b]=rgb(h);return .2126*lin(r)+.7152*lin(g)+.0722*lin(b)};
export const bestOn=(bg:string)=>{const L=lumOf(bg);const w=1.05/(L+.05),k=(L+.05)/.05;return w>=k?'#ffffff':'#000000'};
export const cssOf=(s:Sys)=>{const l=tokens(s),d=tokens(s,true);
 const col=(t:Tok)=>t.colors.map(([k,v])=>`  --color-${k}:${v};`).join('\n');
 return`:root{\n${col(l)}\n${l.type.map(([k,v])=>`  --text-${k}:${v}px;`).join('\n')}\n${l.space.map(([k,v])=>`  --${k}:${v}px;`).join('\n')}\n${l.radii.map(([k,v])=>`  --radius-${k}:${v}px;`).join('\n')}\n  --font-heading:${fam(s.head)};\n  --font-body:${fam(s.body)};\n}\n[data-theme="dark"]{\n${col(d)}\n}\n`};
export const jsonOf=(s:Sys)=>{const l=tokens(s),d=tokens(s,true);const o:any={name:s.name,color:{light:{},dark:{}},fontSize:{},space:{},radius:{},font:{heading:fam(s.head),body:fam(s.body)}};
 l.colors.forEach(([k,v])=>o.color.light[k]=v);d.colors.forEach(([k,v])=>o.color.dark[k]=v);l.type.forEach(([k,v])=>o.fontSize[k]=v+'px');l.space.forEach(([k,v])=>o.space[k]=v+'px');l.radii.forEach(([k,v])=>o.radius[k]=v+'px');return JSON.stringify(o,null,2)};
