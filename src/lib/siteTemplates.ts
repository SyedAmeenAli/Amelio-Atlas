import {Block,Theme,comp} from './uiKit';
import {B,bid} from './uiTemplates';
import {blankProps} from './siteKit';
export type SPage={id:number;name:string;slug:string;goal:string;p1:string;p1to:string;p2:string;p2to:string;inNav:boolean;blocks:Block[]};
export type Site={name:string;theme:Theme;pages:SPage[];tpl:string};
let pid=1;export const nextPid=()=>pid++;export const bumpPid=(n:number)=>{pid=Math.max(pid,n+1)};
export const pg=(name:string,slug:string,goal:string,p1:string,p1to:string,blocks:Block[],o:Partial<SPage>={}):SPage=>({id:nextPid(),name,slug,goal,p1,p1to,p2:'',p2to:'',inNav:true,blocks,...o});
export const sec=(c:string,p={},pad='md',bg='none')=>B(c,p,pad,bg);
export const blank=(c:string)=>({id:bid(),c,p:blankProps(comp(c)),pad:'md',bg:'none'} as Block);
const T=(acc:string,fh='Bricolage Grotesque',fb='Plus Jakarta Sans',r=10):Theme=>({mode:'light',acc,r,dens:'comfortable',fh,fb});
export type STpl={id:string;name:string;note:string;build:()=>Site};
export const STARTERS:STpl[]=[
{id:'studio',name:'Design studio',note:'4 pages: home, work, about, contact. Goal: enquiries.',build:()=>({tpl:'studio',name:'Northwind Studio',theme:T('#B94E35'),pages:[
 pg('Home','index','Get a project enquiry','Start a project','contact',[sec('hero',{layout:'typographic',title:'Design that makes things clearer.',eyebrow:'Northwind Studio',text:'Identity, product and web for teams who want fewer, better things.',cta:'@primary',cta2:'@secondary',motion:'rise'},'md'),sec('logos'),sec('work',{}),sec('features'),sec('testimonials'),sec('cta',{cta:'@primary'})],{p2:'See our work',p2to:'work'}),
 pg('Work','work','Show proof of quality','Start a project','contact',[sec('head',{text:'Work',level:'h1'}),sec('work',{title:'All projects',items:'Bank rebrand|Identity|2026|A new identity for a regional bank.\nTransit app|Product|2025|Journey planning for 2 million riders.\nMuseum site|Web|2025|Collections online, in four languages.\nFood label|Packaging|2024|Six labels, one system.\nHealth portal|Product|2024|Appointments in three taps.\nFestival|Campaign|2023|Posters, site and wayfinding.'}),sec('case'),sec('cta',{cta:'@primary'})]),
 pg('About','about','Build trust','Work with us','contact',[sec('head',{text:'About',level:'h1'}),sec('about'),sec('stats'),sec('team'),sec('cta',{cta:'@primary'})]),
 pg('Contact','contact','Receive a message','Send message','contact',[sec('head',{text:'Contact',level:'h1'}),sec('contact'),sec('faq')])]})},
{id:'saas',name:'Software product',note:'4 pages: home, features, pricing, contact. Goal: trials.',build:()=>({tpl:'saas',name:'Taskwell',theme:T('#2448C8','Plus Jakarta Sans','Plus Jakarta Sans',12),pages:[
 pg('Home','index','Start a free trial','Start free trial','pricing',[sec('hero',{layout:'split',title:'Plan work your whole team can follow.',eyebrow:'Project planning',text:'One timeline for tasks, files and approvals.',cta:'@primary',cta2:'@secondary',ratio:'60/40'}),sec('logos'),sec('features',{title:'Everything in one place',items:'Timelines|See who is doing what, and when.|chart\nApprovals|Sign-off without long email chains.|check\nIntegrations|Works with the tools you already use.|gear'}),sec('showcase'),sec('testimonials'),sec('cta',{cta:'@primary'})],{p2:'See features',p2to:'features'}),
 pg('Features','features','Explain value','Start free trial','pricing',[sec('head',{text:'Features',level:'h1'}),sec('showcase',{side:'right'}),sec('showcase',{title:'Reports leaders actually read.',side:'left',eyebrow:'Reporting',cta:'See a sample'}),sec('faq'),sec('cta',{cta:'@primary'})]),
 pg('Pricing','pricing','Choose a plan','Choose plan','contact',[sec('head',{text:'Pricing',level:'h1'}),sec('pricing'),sec('compare'),sec('faq'),sec('cta',{cta:'@primary',title:'Not sure which plan?'})]),
 pg('Contact','contact','Reach sales or support','Send message','contact',[sec('head',{text:'Contact',level:'h1'}),sec('contact',{title:'Talk to our team'})])]})},
{id:'venue',name:'Local venue',note:'3 pages: home, events, visit. Goal: bookings and visits.',build:()=>({tpl:'venue',name:'Cedar Hall',theme:T('#1F7A5C','Fraunces','Plus Jakarta Sans',6),pages:[
 pg('Home','index','Get a booking enquiry','Book the hall','visit',[sec('hero',{layout:'full',title:'A room for good evenings.',eyebrow:'Cedar Hall · Pune',text:'Concerts, talks and private dinners for up to 120 people.',cta:'@primary',cta2:'@secondary',ctaStyle:'pill'}),sec('about',{title:'A converted grain store with a good sound.',points:'Seats 120\nStep-free access\nBar and kitchen on site'}),sec('features',{title:'What is on',intro:'Three kinds of evening.',style:'numbered',items:'Live music|Friday and Saturday, 8 pm.\nTalks|First Tuesday of the month.\nPrivate hire|Weddings, launches and dinners.'}),sec('testimonials'),sec('cta',{title:'Planning an event?',cta:'@primary'})],{p2:'See events',p2to:'events'}),
 pg('Events','events','Fill the calendar','Book the hall','visit',[sec('head',{text:'Events',level:'h1'}),sec('work',{title:'Coming up',link:'Details',items:'Jazz night|Music|Fri|Quartet from 8 pm.\nDesign talks|Talk|Tue|Three speakers, one hour.\nSupper club|Food|Sat|Six courses, shared tables.'}),sec('faq',{title:'Before you come'})]),
 pg('Visit','visit','Receive a booking enquiry','Send enquiry','visit',[sec('head',{text:'Visit and hire',level:'h1'}),sec('contact',{title:'Book or ask a question'}),sec('faq')])]})},
{id:'blank',name:'Blank site',note:'One page with a navigation bar, a hero and a footer.',build:()=>({tpl:'blank',name:'My site',theme:T('#B94E35'),pages:[pg('Home','index','Describe the goal of this page','Get in touch','index',[sec('hero')])]})},
];
export const navOf=(s:Site)=>s.pages.filter(p=>p.inNav);
export const href=(p:SPage)=>p.slug+'.html';
export function resolve(s:Site,p:SPage):Block[]{
 const nav=navOf(s);const act=Math.max(0,nav.findIndex(n=>n.id===p.id))+1;
 const tok=(b:Block):Block=>({...b,p:Object.fromEntries(Object.entries(b.p).map(([k,v])=>[k,v==='@primary'?p.p1:v==='@secondary'?p.p2:v]))});
 return[{id:-1,c:'nav',p:{...comp('nav').def,brand:s.name,links:nav.map(n=>`${n.name}|${href(n)}`).join('\n'),active:nav.some(n=>n.id===p.id)?act:0,cta:p.p1||'Contact',home:'index.html'},pad:'none',bg:'none'},...p.blocks.map(tok),{id:-2,c:'footer',p:{...comp('footer').def,brand:s.name,text:`© 2026 ${s.name}. Sample site, placeholder copy.`,links:s.pages.map(n=>`${n.name}|${href(n)}`).join('\n')},pad:'md',bg:'surface'}]}
export function ctaHref(s:Site,p:SPage,k:'p1to'|'p2to'){const t=s.pages.find(q=>q.slug===p[k]);return t?href(t):'#'}
export type Warn={page:string;msg:string};
export function checks(s:Site):Warn[]{const w:Warn[]=[];const slugs=new Map<string,number>();s.pages.forEach(p=>slugs.set(p.slug,(slugs.get(p.slug)||0)+1));
 const targeted=new Set<string>();s.pages.forEach(p=>{if(p.p1)targeted.add(p.p1to);if(p.p2)targeted.add(p.p2to)});
 s.pages.forEach(p=>{const h1=p.blocks.filter(b=>(b.c==='hero'||b.c==='head')&&(b.p.level==='h1')).length;
  if((slugs.get(p.slug)||0)>1)w.push({page:p.name,msg:`Slug “${p.slug}” is used by more than one page.`});
  if(!/^[a-z0-9-]+$/.test(p.slug))w.push({page:p.name,msg:'Slug should use lowercase letters, numbers and hyphens only.'});
  if(!p.blocks.length)w.push({page:p.name,msg:'Page has no sections.'});
  if(h1!==1)w.push({page:p.name,msg:h1?`Page has ${h1} h1 headings; use exactly one.`:'Page has no h1 heading.'});
  if(!p.p1)w.push({page:p.name,msg:'No primary call to action defined.'});
  if(p.p1&&!s.pages.some(q=>q.slug===p.p1to))w.push({page:p.name,msg:'Primary CTA points to a page that does not exist.'});
  if(p.p2&&!s.pages.some(q=>q.slug===p.p2to))w.push({page:p.name,msg:'Secondary CTA points to a page that does not exist.'});
  if(!p.goal.trim())w.push({page:p.name,msg:'No page goal written.'});
  if(p.slug!=='index'&&!['legal','privacy','terms','case-study'].includes(p.slug)&&!p.inNav&&!targeted.has(p.slug))w.push({page:p.name,msg:'Orphan: not in the navigation and no call to action links to it (the footer lists every page, but visitors rarely look there).'})});
 if(!s.pages.some(p=>p.slug==='index'))w.push({page:'Site',msg:'No page with slug “index”: the exported site has no home page.'});
 if(navOf(s).length>7)w.push({page:'Site',msg:`Navigation has ${navOf(s).length} items; 7 or fewer is easier to scan.`});return w}
