// Single source of truth for the sidebar, the top-bar sections and the "More tools" hub.
export type Item={to:string;label:string;icon:string;tip:string};
export type Zone='explore'|'learn'|'create'|'archive';
export type Group={id:string;label:string;top:Zone|null;items:Item[]};
// ONE registry. The masthead zones, the sidebar, the Home pathways, breadcrumbs and search destinations all read this file.
export const GROUPS:Group[]=[
 {id:'explore',label:'Explore',top:'explore',items:[
  {to:'/discover',label:'Inspiration Gallery',icon:'gallery',tip:'An infinite canvas of references, with filters and views'},
  {to:'/find',label:'Open Source Finder',icon:'search',tip:'One search for free images, icons, fonts, code and everything inside AMELIO'},
  {to:'/collections',label:'Collections',icon:'collections',tip:'Your own sets and everything you have saved'},
  {to:'/boards',label:'Curated Boards',icon:'boards',tip:'Editor-selected visual essays you can copy into Collections'},
  {to:'/trends',label:'Trends & Insights',icon:'trends',tip:'Documented design movements, with sources'}]},
 {id:'learn',label:'Learn',top:'learn',items:[
  {to:'/rules',label:'Lessons',icon:'rules',tip:'Design rules and short hands-on lessons, in six paths'},
  {to:'/rulebook',label:'Rule Book',icon:'rulebook',tip:'50 illustrated design rules: each one drawn without it and with it'},
  {to:'/looks',label:'Choose a Look',icon:'looks',tip:'Your own words in 16 design styles, side by side'},
  {to:'/combos',label:'Colour Combinations',icon:'combos',tip:'348 Japanese colour sets from the 1930s: pick a colour, see what goes with it'},
  {to:'/books',label:'Books',icon:'books',tip:'Whole design books to read, from Japan and beyond'},
  {to:'/cases',label:'Case Studies',icon:'cases',tip:'How real design decisions were made'},
  {to:'/typography',label:'Typography',icon:'type',tip:'Fonts, pairing and a type tester'},
  {to:'/colour',label:'Colour Theory',icon:'colour',tip:'Palettes, contrast and tokens'},
  {to:'/systems',label:'Design Systems',icon:'boards',tip:'Tokens, components and patterns'}]},
 {id:'create',label:'Create',top:'create',items:[
  {to:'/create',label:'Studio Hub',icon:'more',tip:'Choose a tool and start making'},
  {to:'/moodboard',label:'Moodboard',icon:'moodboard',tip:'A project workspace: colours, fonts, images, notes and decisions in one board'},
  {to:'/logo',label:'Logo Studio',icon:'logo',tip:'Vector editor for marks and wordmarks'},
  {to:'/trace',label:'Trace & Vector',icon:'logo',tip:'Import an image, fade it, trace over it and export clean vector artwork'},
  {to:'/image',label:'Image Studio',icon:'image',tip:'Edit, erase and export images'},
  {to:'/uibuilder',label:'UI / UX Studio',icon:'ui',tip:'Screens, components and prototypes'},
  {to:'/poster',label:'Poster Studio',icon:'poster',tip:'Posters and social layouts'},
  {to:'/shape',label:'Shape & Vector Lab',icon:'gallery',tip:'Draw on a grid or import a vector, then extrude to 3D'},
  {to:'/effects',label:'Effects & Motion Lab',icon:'cases',tip:'Live buttons, transitions, text and background effects'},
  {to:'/reels',label:'Reel Library',icon:'play',tip:'Effects and GitHub projects from your saved reels'},
  {to:'/drawings',label:'Dimensional Drawings',icon:'edit',tip:'Technical drawings of interface parts, with sizes and formulas'},
  {to:'/templates',label:'Templates',icon:'collections',tip:'Ready-made starting points for every studio'}]},
 {id:'archive',label:'Archive',top:'archive',items:[
  {to:'/explore',label:'Encyclopedia',icon:'gallery',tip:'The 405-page AMELIO book, by part'},
  {to:'/book',label:'Book reader',icon:'rules',tip:'Read every page'},
  {to:'/resources',label:'Resources',icon:'resources',tip:'Linked tools, fonts and libraries'},
  {to:'/glossary',label:'Glossary',icon:'type',tip:'Design words in plain English'},
  {to:'/tasks',label:'Task finder',icon:'tasks',tip:'Pick a job, get the pages'},
  {to:'/start',label:'Start here',icon:'help',tip:'A first-time guide'}]},
 {id:'work',label:'My work',top:null,items:[
  {to:'/projects',label:'My Projects',icon:'projects',tip:'Everything you have saved in studios'},
  {to:'/planner',label:'Planner',icon:'tasks',tip:'Notes, tasks, board and calendar for your design work. Alt + N saves a quick thought from anywhere'},
  {to:'/saved',label:'Saved palettes & pairings',icon:'saved',tip:'Bookmarks, palettes and font pairings'},
  {to:'/client',label:'Client Mode',icon:'client',tip:'Present work and gather feedback'}]}];
export const TOP:{id:Zone;label:string;to:string}[]=[{id:'explore',label:'Explore',to:'/discover'},{id:'learn',label:'Learn',to:'/rules'},{id:'create',label:'Create',to:'/create'},{id:'archive',label:'Archive',to:'/explore'}];
export function topOf(path:string):string|null{
 if(path==='/learn'||path.startsWith('/learn/'))return 'learn';
 for(const g of GROUPS)for(const i of g.items)if(i.to==='/'?false:path===i.to||path.startsWith(i.to+'/'))return g.top;
 if(['/illusions','/board'].some(p=>path.startsWith(p)))return 'create';
 return null}
export const MORE:Item[]=[
 {to:'/illusions',label:'Illusion Lab',icon:'colour',tip:'Optical illusions you can adjust'},
 {to:'/board',label:'Whiteboard',icon:'plus',tip:'Sticky notes, flows and sitemaps on an infinite canvas'}];

// Old or alternative paths. They redirect (the address bar is replaced) to the one canonical page; ids and query strings are kept.
export const ALIASES:Record<string,string>={'/assets':'/find','/open-source':'/find','/specs':'/explore','/assistant':'/search','/status':'/start','/create/moodboard':'/moodboard','/create/trace':'/trace','/trace-vector':'/trace','/create/trace-vector':'/trace','/vector':'/trace','/moodboards':'/moodboard','/create/moodboards':'/moodboard','/gallery':'/discover','/references':'/discover','/inspiration':'/discover','/library':'/collections','/curated':'/boards','/studio':'/create','/more':'/create',
 '/create/logo':'/logo','/create/image':'/image','/create/ui-ux':'/uibuilder','/create/uiux':'/uibuilder','/ui':'/uibuilder','/uiux':'/uibuilder','/create/poster':'/poster','/create/shapes':'/shape','/create/shape':'/shape','/create/effects':'/effects','/reel-library':'/reels','/drawing':'/drawings','/plan':'/planner','/plans':'/planner','/notes':'/planner','/planning':'/planner','/today':'/planner','/inbox':'/planner/inbox','/dimensional-drawings':'/drawings','/create/whiteboard':'/board','/whiteboard':'/board','/create/illusions':'/illusions',
 '/encyclopedia':'/explore','/ebooks':'/books','/combinations':'/combos','/colour-combinations':'/combos','/color-combinations':'/combos','/wada':'/combos','/bookshelf':'/books','/rule-book':'/rulebook','/styles':'/looks','/look':'/looks','/color':'/colour','/colour-theory':'/colour','/design-rules':'/rules','/lessons':'/rules','/case-studies':'/cases','/design-systems':'/systems','/type':'/typography'};
export function canonical(path:string):string{
 for(const k of Object.keys(ALIASES).sort((a,b)=>b.length-a.length))if(path===k||path.startsWith(k+'/'))return ALIASES[k]+path.slice(k.length);
 return path}
export function crumbs(path:string):{label:string;to:string}[]{
 const g=GROUPS.find(x=>x.items.some(i=>path===i.to||path.startsWith(i.to+'/')));const it=g?.items.find(i=>path===i.to||path.startsWith(i.to+'/'));
 return g&&it?[{label:g.label,to:g.items[0].to},{label:it.label,to:it.to}]:[]}
