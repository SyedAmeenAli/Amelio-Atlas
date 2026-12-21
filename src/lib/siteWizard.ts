// Guided site start: category, goal, pages and visual direction produce a small, editable site. Copy is placeholder.
import {Theme} from './uiKit';
import {pg,sec,Site,SPage} from './siteTemplates';
import {COPY} from './siteCopy';
export type PageKey='home'|'about'|'services'|'work'|'case'|'pricing'|'product'|'journal'|'faq'|'contact'|'legal';
export const PAGES:{k:PageKey;name:string;slug:string;why:string;skip:string}[]=[
 {k:'home',name:'Home',slug:'index',why:'The front door: says what this is, for whom, and where to go next.',skip:'Always needed.'},
 {k:'about',name:'About',slug:'about',why:'Builds trust: who is behind it and how they work.',skip:'Skip for a single-product launch page.'},
 {k:'services',name:'Services',slug:'services',why:'Explains what you offer and how it is delivered.',skip:'Skip if the home page already covers three or fewer offers.'},
 {k:'work',name:'Work / portfolio',slug:'work',why:'Shows proof: projects, products or results.',skip:'Skip if you have nothing to show yet.'},
 {k:'case',name:'Case study',slug:'case-study',why:'One project told in depth, for readers who need convincing.',skip:'Skip until you have a project worth a full story.'},
 {k:'pricing',name:'Pricing',slug:'pricing',why:'Lets people choose a plan or understand cost.',skip:'Skip if every job is quoted individually.'},
 {k:'product',name:'Product / shop',slug:'shop',why:'The things people can buy or try.',skip:'Skip for service businesses.'},
 {k:'journal',name:'Journal / blog',slug:'journal',why:'Fresh content that builds search visibility and credibility.',skip:'Skip if you cannot commit to publishing.'},
 {k:'faq',name:'FAQ',slug:'faq',why:'Answers the questions that stop people from acting.',skip:'Skip if the same answers already sit on other pages.'},
 {k:'contact',name:'Contact',slug:'contact',why:'The place to start a conversation or booking.',skip:'Always needed in some form.'},
 {k:'legal',name:'Legal / policy',slug:'legal',why:'Privacy, terms and cookies where the law or a payment provider requires them.',skip:'Needed once you collect data or take payments.'}];
export const GOALS:{k:string;name:string;cta:string;to:PageKey[];note:string}[]=[
 {k:'enquiries',name:'Get enquiries',cta:'Start a project',to:['contact'],note:'People send a message or ask for a quote.'},
 {k:'sales',name:'Sell products',cta:'Shop now',to:['product','work','contact'],note:'People add something to a basket. Checkout is not built here.'},
 {k:'bookings',name:'Get bookings',cta:'Book now',to:['contact'],note:'People reserve a time, table, room or place.'},
 {k:'signups',name:'Get sign-ups or trials',cta:'Start free trial',to:['pricing','contact'],note:'People create an account or start a trial.'},
 {k:'info',name:'Inform or document',cta:'Read the guide',to:['faq','journal','contact'],note:'People find answers or learn how something works.'},
 {k:'credibility',name:'Show my work',cta:'See our work',to:['work','about','contact'],note:'People judge quality and remember you.'},
 {k:'events',name:'Fill an event',cta:'Reserve a place',to:['contact'],note:'People register or buy tickets.'}];
export type Cat={k:string;name:string;note:string;brand:string;eyebrow:string;headline:string;sub:string;offers:string;proof:string;pages:PageKey[];goal:string;dir:string};
const C=(k:string,name:string,note:string,brand:string,eyebrow:string,headline:string,sub:string,offers:string,proof:string,pages:PageKey[],goal:string,dir:string):Cat=>({k,name,note,brand,eyebrow,headline,sub,offers,proof,pages,goal,dir});
export const CATS:Cat[]=[
 C('portfolio','Portfolio','One person showing their work.','Alex Rowan','Designer','Selected work, made with care.','A small body of work and a clear way to get in touch.','Identity|Logos and systems|check\nInterfaces|Screens that explain themselves|check\nEditorial|Books, posters and type|check','Case study · Northbank',['home','work','about','contact'],'credibility','calm'),
 C('studio','Studio','A small team doing client work.','Northwind Studio','Studio','Design that makes things clearer.','Identity, product and web for teams who want fewer, better things.','Brand|A system that holds together|check\nProduct|Interfaces people can use|check\nWeb|Sites that load fast and read well|check','Case study · Northbank',['home','services','work','about','contact'],'enquiries','warm'),
 C('agency','Agency','A larger team selling services and outcomes.','Meridian','Agency','Growth work that you can measure.','Strategy, creative and media under one roof.','Strategy|Positioning and plans|check\nCreative|Campaigns and content|check\nMedia|Planning and buying|check','Case study · Harbor',['home','services','work','case','about','contact'],'enquiries','bold'),
 C('saas','SaaS','Software sold by subscription.','Taskwell','Project planning','Plan work your whole team can follow.','One timeline for tasks, files and approvals.','Timelines|See who is doing what, and when.|chart\nApprovals|Sign-off without email chains.|check\nIntegrations|Works with the tools you use.|gear','Case study · Lumen',['home','product','pricing','faq','contact'],'signups','product'),
 C('startup','Startup','An early product looking for its first users.','Fieldnote','Early access','Notes that organise themselves.','Join the waiting list for the first release.','Capture|Write once, anywhere|check\nOrganise|Tags appear on their own|check\nShare|One link, no account|check','Case study · Beta group',['home','about','faq','contact'],'signups','dark'),
 C('ecommerce','E-commerce','A shop selling products.','Alder & Oak','New season','Things made to last.','Small-batch homewares, shipped in three days.','Free delivery|Over a set amount|check\nEasy returns|Thirty days|check\nMade locally|By named makers|check','Customer story',['home','product','about','faq','contact','legal'],'sales','warm'),
 C('fashion','Fashion','A label with a strong visual identity.','Maison Vale','Autumn collection','Cut for movement.','Twelve pieces, made in small runs.','Collection|The full season|check\nLookbook|How it is worn|check\nStockists|Where to find us|check','Press',['home','product','journal','about','contact'],'sales','bold'),
 C('restaurant','Restaurant / hospitality','A place people visit and book.','Cedar Hall','Pune','A room for good evenings.','Seasonal food, shared tables, open late.','Lunch|Tuesday to Sunday|check\nDinner|Booking advised|check\nPrivate hire|Up to 120 guests|check','Review',['home','about','faq','contact'],'bookings','warm'),
 C('realestate','Real estate','Listings and an agent people trust.','Harbourline','Homes','Find the right place, calmly.','Fewer listings, better described.','Buy|Homes for sale|check\nRent|Long and short lets|check\nSell|A fair valuation|check','Client story',['home','product','about','faq','contact'],'enquiries','calm'),
 C('fintech','Fintech','A financial product that needs trust.','Clearpay','Payments','Money that moves when you do.','Transfers in seconds, with fees you can read.','Transfers|Same-day settlement|check\nCards|Controls in the app|check\nReports|Export in one click|chart','Case study · Northbank',['home','product','pricing','faq','contact','legal'],'signups','product'),
 C('architecture','Architecture','A practice presenting built work.','Studio Marsh','Architecture','Buildings that belong where they stand.','Housing, schools and public space.','Housing|Homes people want to stay in|check\nCivic|Libraries and schools|check\nInteriors|Rooms with a point of view|check','Case study · Library',['home','work','case','about','contact'],'credibility','calm'),
 C('event','Event','A conference, festival or talk.','Open Frame','Two days · Pune','Ideas worth leaving the house for.','Talks, workshops and a very good lunch.','Talks|Twelve speakers|check\nWorkshops|Hands-on, small groups|check\nSocial|Evening for everyone|check','Last year',['home','about','faq','contact'],'events','playful'),
 C('launch','Product launch','A single product with a launch date.','Lumo','Launching 3 March','A lamp that follows the day.','Warm in the evening, bright in the morning.','Light|Changes through the day|check\nSimple|One button|check\nBuilt to repair|Parts for ten years|check','Early reviews',['home','faq','contact'],'sales','dark'),
 C('editorial','Editorial','A publication or journal.','Field Notes','Journal','Slow writing about design.','One essay a week, no ads.','Essays|Long reads|check\nInterviews|With makers|check\nArchive|Everything so far|check','Readers',['home','journal','about','contact'],'info','warm'),
 C('docs','Documentation','Guides and references for a product.','Taskwell Docs','Documentation','Everything you need to build with Taskwell.','Guides, references and examples.','Quick start|Ten minutes to first result|check\nGuides|Task-based how-tos|check\nReference|Every option explained|check','Community',['home','journal','faq','contact'],'info','product'),
 C('personal','Personal brand','A person who writes, speaks or consults.','Priya Nair','Writer and speaker','Clear thinking about messy problems.','Talks, workshops and a monthly letter.','Speaking|Keynotes and panels|check\nWorkshops|For teams of 8 to 30|check\nWriting|A monthly letter|check','Testimonial',['home','about','journal','contact'],'enquiries','calm')];
export const DIRS:{k:string;name:string;note:string;acc:string;fh:string;fb:string;r:number;mode:'light'|'dark';hero:string}[]=[
 {k:'warm',name:'Warm editorial',note:'Serif headlines, warm paper, terracotta accent.',acc:'#B94E35',fh:'Fraunces',fb:'Plus Jakarta Sans',r:8,mode:'light',hero:'editorial'},
 {k:'product',name:'Clean product',note:'Sans throughout, blue accent, rounded corners.',acc:'#2448C8',fh:'Plus Jakarta Sans',fb:'Plus Jakarta Sans',r:12,mode:'light',hero:'split'},
 {k:'bold',name:'Bold type',note:'Huge headlines, red accent, tight corners.',acc:'#C8321E',fh:'Bricolage Grotesque',fb:'Plus Jakarta Sans',r:4,mode:'light',hero:'typographic'},
 {k:'calm',name:'Calm minimal',note:'Quiet, generous space, deep green accent.',acc:'#17493D',fh:'Fraunces',fb:'Plus Jakarta Sans',r:10,mode:'light',hero:'minimal'},
 {k:'dark',name:'Dark technical',note:'Dark mode, bright blue accent, full-width hero.',acc:'#6A93F9',fh:'Plus Jakarta Sans',fb:'Plus Jakarta Sans',r:8,mode:'dark',hero:'full'},
 {k:'playful',name:'Playful',note:'Round shapes, violet accent, collage hero.',acc:'#7A3CF0',fh:'Bricolage Grotesque',fb:'Plus Jakarta Sans',r:20,mode:'light',hero:'collage'}];
export type WIn={cat:string;goal:string;pages:PageKey[];dir:string;name:string};
export const defaults=(cat:string):WIn=>{const c=CATS.find(x=>x.k===cat)||CATS[1];return{cat:c.k,goal:c.goal,pages:[...c.pages],dir:c.dir,name:c.brand}};
export const warnings=(w:WIn):string[]=>{const o:string[]=[];const g=GOALS.find(x=>x.k===w.goal);
 if(!w.pages.includes('home'))o.push('A site needs a home page; it will be added.');
 if(g&&!g.to.some(t=>w.pages.includes(t)))o.push(`Your goal "${g.name}" usually sends people to ${g.to.map(t=>PAGES.find(p=>p.k===t)!.name).join(' or ')}. None is selected, so the main button will point to Contact or Home.`);
 if(w.pages.length>8)o.push('More than 8 pages makes the navigation crowded; consider a mega menu or fewer pages.');
 if(w.goal==='sales'&&!w.pages.includes('legal'))o.push('Selling online usually needs legal pages (privacy, returns, terms).');
 if(w.pages.includes('case')&&!w.pages.includes('work'))o.push('A case study is easier to find when a Work page links to it.');return o};
export function buildSite(w:WIn):Site{
 const c=CATS.find(x=>x.k===w.cat)||CATS[1],d=DIRS.find(x=>x.k===w.dir)||DIRS[0],g=GOALS.find(x=>x.k===w.goal)||GOALS[0];
 const keys=[...new Set<PageKey>(['home',...w.pages])];const has=(k:PageKey)=>keys.includes(k);
 const slug=(k:PageKey)=>PAGES.find(p=>p.k===k)!.slug;
 const target:PageKey=g.to.find(t=>has(t))||(has('contact')?'contact':'home');const cta=g.cta;
 const theme:Theme={mode:d.mode,acc:d.acc,r:d.r,dens:'comfortable',fh:d.fh,fb:d.fb};
 const secondary:PageKey|undefined=(['work','product','services','about'] as PageKey[]).find(k=>has(k)&&k!==target);
 const sName=(k?:PageKey)=>k?PAGES.find(p=>p.k===k)!.name:'';
 const H=(t:string)=>sec('head',{text:t,level:'h1'});
 const cp=COPY[c.k]||COPY.studio;const ctaS=(t?:string)=>sec('cta',{cta:'@primary',title:t||cp.cta.title,text:cp.cta.text});
 const faqS=()=>sec('faq',cp.faq);const quotesS=()=>sec('testimonials',{title:cp.quotes.title,items:cp.quotes.items});const statsS=()=>sec('stats',{items:cp.stats});const caseS=()=>sec('case',{client:c.proof,...cp.case});
 const workS=(t?:string)=>sec('work',{...cp.work,title:t||cp.work.title});const contactS=(t?:string)=>sec('contact',{...cp.contact,title:t||cp.contact.title});
 const offers={title:'What you get',intro:'Three things, each with a clear outcome.',items:c.offers};
 const recipe:Record<PageKey,()=>any[]>={
  home:()=>[sec('hero',{layout:d.hero,title:c.headline,eyebrow:c.eyebrow,text:c.sub,cta:'@primary',cta2:secondary?'@secondary':'',motion:'rise'}),...(cp.logos?[sec('logos',cp.logos)]:[]),sec('features',offers),...(has('work')?[workS()]:has('product')?[cp.showcase?sec('showcase',cp.showcase):sec('showcase')]:[]),quotesS(),ctaS()],
  about:()=>[H('About'),sec('about',{...cp.about,title:cp.about.title}),statsS(),...(cp.team?[sec('team',cp.team)]:[]),ctaS()],
  services:()=>[H('Services'),sec('features',offers),sec('process',cp.process),faqS(),ctaS()],
  work:()=>[H('Work'),workS(),...(has('case')?[]:[caseS()]),ctaS()],
  case:()=>[H('Case study'),caseS(),ctaS()],
  pricing:()=>[H('Pricing'),sec('pricing',cp.pricing||{}),...(cp.pricing?[sec('compare',{cols:cp.pricing.plans.split('\n').map(x=>x.split('|')[0]).join(',')})]:[sec('compare')]),faqS(),ctaS('Not sure which plan?')],
  product:()=>[H(cp.products?(w.cat==='realestate'?'Homes':'Shop'):'Product'),cp.products?sec('products',cp.products):cp.showcase?sec('showcase',{...cp.showcase,side:'right'}):sec('showcase',{side:'right'}),sec('features',offers),ctaS()],
  journal:()=>[H('Journal'),sec('work',{title:'Latest',link:'Read',items:cp.journal}),ctaS()],
  faq:()=>[H('Questions'),faqS(),ctaS()],
  contact:()=>[H('Contact'),contactS(g.k==='bookings'?'Book or ask a question':undefined),...(has('faq')?[]:[faqS()])],
  legal:()=>[H('Legal and privacy'),sec('para',{text:'Replace this with your own privacy policy, terms and cookie notice. Placeholder text is not legal advice.',size:'lead'}),sec('para',{text:'Check the rules that apply where you operate and to the services you use.'})]};
 const pages:SPage[]=keys.map(k=>{const p=PAGES.find(q=>q.k===k)!;const goal=k==='home'?`${g.name}: ${g.note}`:p.why;
  const o:Partial<SPage>={inNav:k!=='legal'&&k!=='case',p2:k==='home'&&secondary?sName(secondary):'',p2to:k==='home'&&secondary?slug(secondary):''};
  return pg(p.name,p.slug,goal,k==='contact'?'Send message':cta,k==='contact'?(has('contact')?'contact':slug(target)):slug(target),recipe[k]() as any,o)});
 return{tpl:'wizard',name:w.name||c.brand,theme,pages}}

/** Things in a generated site that are invented and must be replaced before it goes live. */
export const REPLACE_LIST=['Brand name, people and client names (all invented)','Statistics and results (invented numbers)','Testimonials, reviews and press quotes (not real)','Prices, dates, regulatory or safety claims (check every one)','Email, phone, address and opening hours','Legal, privacy and returns text (placeholder, not advice)'];
