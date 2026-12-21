import {Block,Props,comp} from './uiKit';import './siteKit';
let n=1;export const bid=()=>n++;export const bump=(m:number)=>{n=Math.max(n,m+1)};
export const B=(c:string,p:Props={},pad='md',bg='none'):Block=>({id:bid(),c,p:{...comp(c).def,...p},pad,bg});
export type Tpl={id:string;name:string;vp:string;dark?:boolean;note:string;build:()=>Block[]};
export const TPLS:Tpl[]=[
{id:'onboard',name:'Onboarding',vp:'iphone',note:'Mobile welcome screen: one message, one action.',build:()=>[
 B('hero',{eyebrow:'Welcome',title:'Plan trips with friends, not spreadsheets.',text:'Vote on places, split costs, keep one itinerary.',cta:'Get started',cta2:'I have an account',align:'center',art:true},'lg')]},
{id:'login',name:'Login',vp:'iphone',note:'Sign-in with inline error state shown.',build:()=>[
 B('head',{text:'Welcome back',level:'h1',align:'left'},'md'),B('input',{label:'Email',value:'asha@',hint:'Enter a full email address, like name@example.com.',state:'error',type:'email'}),
 B('input',{label:'Password',ph:'At least 8 characters',hint:'',type:'password'}),B('btn',{label:'Sign in',full:true}),B('btn',{label:'Forgot password?',variant:'ghost',full:true})]},
{id:'dash',name:'Dashboard',vp:'d1440',note:'Sidebar layout, KPIs, chart and table. Collapses below 900 px.',build:()=>[
 B('side',{},'none'),B('head',{text:'Overview',level:'h1'},'md'),B('seg',{items:'Day\nWeek\nMonth',active:2},'sm'),B('kpis',{}),B('chart',{},'md'),B('table',{},'md'),B('list',{},'md')]},
{id:'dashdark',name:'Dashboard (dark)',vp:'d1280',dark:true,note:'Same dashboard in the dark theme.',build:()=>[
 B('side',{brand:'Ledger',items:'Overview|home\nInvoices|chart\nClients|user\nSettings|gear'},'none'),B('head',{text:'Invoices',level:'h1'},'md'),B('kpis',{items:'Outstanding|$12.4k|-3.0%\nPaid this month|$31.9k|+8.2%\nOverdue|4|+1\nAverage days|18|-2'}),B('chart',{type:'line',title:'Cash in, last 7 weeks',data:'8, 11, 9, 14, 13, 17, 19',labels:'1,2,3,4,5,6,7'}),B('table',{})]},
{id:'shop',name:'Product listing',vp:'d1280',note:'E-commerce category page: filters row and product grid. Try the Empty view.',build:()=>[
 B('nav',{brand:'Hearth',links:'Living\nKitchen\nBedroom\nSale',cta:'Cart (2)',active:1},'none'),B('crumbs',{},'sm'),B('head',{text:'Living room',level:'h1'},'sm'),B('search',{ph:'Search living room'},'md'),B('products',{},'md'),B('pager',{pages:6,current:1},'md'),B('footer',{brand:'Hearth'},'md','surface')]},
{id:'checkout',name:'Checkout',vp:'iphone',note:'Stepper, form and radio group.',build:()=>[
 B('stepper',{current:3},'md'),B('head',{text:'Payment',level:'h1'},'sm'),B('radios',{}),B('input',{label:'Card number',ph:'1234 5678 9012 3456',hint:'Test numbers only in prototypes.',type:'text'}),B('check',{label:'Save this card for next time',checked:false}),B('btn',{label:'Pay $220',full:true}),B('progress',{label:'Step 3 of 4',value:75},'md')]},
{id:'settings',name:'Profile & settings',vp:'iphone',note:'Profile header, toggles and a tab bar.',build:()=>[
 B('avatar',{}),B('tabs',{items:'Account\nNotifications\nPrivacy',active:2},'sm'),B('toggle',{label:'Email notifications',on:true}),B('toggle',{label:'Push notifications',on:false}),B('toggle',{label:'Weekly digest',on:true}),B('alert',{kind:'info',title:'Changes save automatically',text:'No Save button is needed for these switches.'}),B('tabbar',{active:4},'none')]},
{id:'notif',name:'Notifications',vp:'iphone',note:'List with unread dots and a bottom tab bar. Try Empty.',build:()=>[
 B('head',{text:'Notifications',level:'h1'},'md'),B('list',{title:'Today'},'sm'),B('toast',{text:'Marked all as read',action:'Undo'},'md'),B('tabbar',{active:2},'none')]},
{id:'landing',name:'Landing page',vp:'d1440',note:'Website hero, cards, call-to-action band and footer.',build:()=>[
 B('nav',{},'none'),B('hero',{},'lg'),B('head',{text:'Selected work',level:'h2'},'sm'),
 B('products',{cta:'',items:'Bank rebrand|Identity|2026\nTransit app|Product|2025\nMuseum site|Web|2025\nFood label|Packaging|2024'},'md'),
 B('hero',{eyebrow:'Next step',title:'Have a project in mind?',text:'Tell us what you are making. We reply within two working days.',cta:'Start a project',cta2:'',align:'center',art:false,level:'h2'},'lg','accent'),B('footer',{},'md','surface')]},
{id:'states',name:'Empty / error / loading',vp:'iphone',note:'The three states every list screen needs.',build:()=>[
 B('head',{text:'Projects',level:'h1'},'md'),B('skel',{rows:3},'md'),B('alert',{kind:'error',title:'Could not load projects',text:'Check your connection and try again.'}),B('empty',{title:'No projects yet',text:'Create your first project to see it here.',cta:'New project'},'md')]},
{id:'modal',name:'Confirm dialog',vp:'iphone',note:'Destructive confirmation with a safe default.',build:()=>[B('modal',{},'md')]},
{id:'travel',name:'Travel app',vp:'iphone',note:'Destination browsing: search, categories and a card list.',build:()=>[
 B('head',{text:'Where to next?',level:'h1'},'md'),B('search',{ph:'Search destinations'},'sm'),B('seg',{items:'Places\nStays\nFood',active:1},'sm'),
 B('products',{cta:'Save',items:'Bali, Indonesia|$890|Popular\nLisbon, Portugal|$640|\nKyoto, Japan|$1,120|New\nCape Town, SA|$780|'},'md'),B('tabbar',{items:'Explore|search\nTrips|heart\nProfile|user',active:1},'none')]},
{id:'booking',name:'Booking app',vp:'iphone',note:'A reservation flow with a stepper, times and a confirm action.',build:()=>[
 B('head',{text:'Book a table',level:'h1'},'md'),B('stepper',{steps:'Date\nTime\nGuests\nConfirm',current:2},'sm'),B('list',{title:'Available times',items:'Tue 19:00|Window table|2 left\nTue 19:30|Main room|5 left\nTue 20:15|Bar seating|1 left',dot:true},'md'),B('input',{label:'Guests',value:'2',ph:'Number of guests',hint:'Tables seat up to 8.',type:'text'}),B('btn',{label:'Confirm booking',full:true})]},
{id:'food',name:'Food & restaurant',vp:'iphone',note:'Menu browsing with categories and an order tab bar.',build:()=>[
 B('head',{text:'Order food',level:'h1'},'md'),B('search',{ph:'Search dishes'},'sm'),B('tabs',{items:'Popular\nVegetarian\nDesserts',active:1},'sm'),
 B('products',{cta:'Add',items:'Paneer tikka|$9|Popular\nIrani chai|$2|\nButter bun|$3|New\nGulab jamun|$4|'},'md'),B('tabbar',{items:'Menu|home\nSearch|search\nCart|cart\nProfile|user',active:1},'none')]},
{id:'property',name:'Property app',vp:'iphone',note:'Listings with a buy/rent switch.',build:()=>[
 B('head',{text:'Homes near you',level:'h1'},'md'),B('search',{ph:'City or postcode'},'sm'),B('seg',{items:'Buy\nRent',active:2},'sm'),
 B('card',{title:'3-bed apartment, Baner',text:'Balcony, parking, 98 m². Available from 1 March.',meta:'₹ 42,000 / month',cta:'View details',img:true},'md'),B('card',{title:'Studio, Koregaon Park',text:'Furnished, close to the metro.',meta:'₹ 24,000 / month',cta:'View details',img:true},'md'),B('tabbar',{items:'Search|search\nSaved|heart\nProfile|user',active:1},'none')]},
{id:'saas',name:'SaaS product',vp:'d1440',note:'Product site: navigation, hero, features, pricing and a call to action.',build:()=>[
 B('nav',{brand:'Flowdesk',links:'Product\nPricing\nCustomers\nDocs',cta:'Start free trial',active:1},'none'),B('hero',{eyebrow:'Project software',title:'Plan work once. See it everywhere.',text:'Flowdesk keeps tasks, files and decisions in one place for small teams.',cta:'Start free trial',cta2:'Book a demo',align:'left',art:true},'lg'),B('features',{},'lg'),B('pricing',{},'lg'),B('cta',{},'lg','accent'),B('footer',{brand:'Flowdesk'},'md','surface')]},
{id:'portfolio',name:'Portfolio website',vp:'d1440',note:'A designer portfolio: work, about and contact.',build:()=>[
 B('nav',{brand:'Asha Verma',links:'Work\nAbout\nContact',cta:'Say hello',active:1},'none'),B('hero',{eyebrow:'Product designer',title:'I design calm, useful interfaces.',text:'Ten years across fintech, health and travel. Currently open for projects.',cta:'See my work',cta2:'',align:'left',art:true},'lg'),B('work',{},'lg'),B('about',{},'lg'),B('contact',{},'lg'),B('footer',{brand:'Asha Verma'},'md','surface')]},
{id:'admin',name:'Admin panel',vp:'d1440',note:'Back-office layout: sidebar, KPIs, table and activity.',build:()=>[
 B('side',{brand:'Console'},'none'),B('head',{text:'Customers',level:'h1'},'md'),B('search',{ph:'Search customers'},'sm'),B('kpis',{},'md'),B('table',{},'md'),B('list',{},'md')]},
];
