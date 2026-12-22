// Font catalogue: metadata for ~2,400 open-licence families (snapshot of the Fontsource API, fetched 20 Dec 2026).
// Only metadata is stored here. Font files are NOT bundled except the 124 families in atlas.json; previews of the rest load
// from the public jsdelivr/Fontsource CDN in the visitor's browser, only while they look at them.
import type {FontRec} from './data';
export type Cat={id:string;family:string;category:string;subsets:string[];weights:number[];italic:boolean;variable:boolean;license:string;type:string;modified:string;def:string};
export type FR=FontRec&{label?:string;remote?:Cat};
let cache:Promise<Cat[]>|null=null;
export const loadCat=():Promise<Cat[]>=>cache||(cache=fetch('./data/fontcatalog.json').then(r=>{if(!r.ok)throw new Error('catalogue '+r.status);return r.json()}).then(j=>(j.rows as any[][]).map(r=>({id:r[0],family:r[1],category:r[2],subsets:r[3],weights:r[4],italic:!!r[5],variable:!!r[6],license:r[7],type:r[8],modified:r[9],def:r[10]}))).catch(e=>{cache=null;throw e}));
export const SCRIPT:Record<string,{label:string;sample?:string;note?:string}>={
 latin:{label:'Latin',sample:'Hamburgefonstiv 0123'},'latin-ext':{label:'Latin Extended (Central/Eastern Europe, Turkish and more)'},vietnamese:{label:'Vietnamese'},
 cyrillic:{label:'Cyrillic (Russian, Ukrainian, Bulgarian…)',sample:'Привет, мир'},'cyrillic-ext':{label:'Cyrillic Extended'},greek:{label:'Greek',sample:'Γειά σου κόσμε'},
 devanagari:{label:'Devanagari (Hindi, Marathi, Nepali, Sanskrit)',sample:'नमस्ते दुनिया'},bengali:{label:'Bengali (Bengali, Assamese)',sample:'নমস্কার'},tamil:{label:'Tamil',sample:'வணக்கம்'},telugu:{label:'Telugu',sample:'నమస్కారం'},
 kannada:{label:'Kannada',sample:'ನಮಸ್ಕಾರ'},malayalam:{label:'Malayalam',sample:'നമസ്കാരം'},gujarati:{label:'Gujarati',sample:'નમસ્તે'},gurmukhi:{label:'Gurmukhi (Punjabi)',sample:'ਸਤ ਸ੍ਰੀ ਅਕਾਲ'},sinhala:{label:'Sinhala'},
 arabic:{label:'Arabic script (Arabic, Persian; Urdu only if the face is built for it, so check the specimen)',sample:'مرحبا بالعالم'},hebrew:{label:'Hebrew',sample:'שלום עולם'},thai:{label:'Thai',sample:'สวัสดี'},khmer:{label:'Khmer'},
 korean:{label:'Korean',sample:'안녕하세요'},japanese:{label:'Japanese',sample:'こんにちは'},'chinese-simplified':{label:'Chinese (Simplified)',sample:'你好'},'chinese-traditional':{label:'Chinese (Traditional)',sample:'你好'},
 math:{label:'Math symbols'},symbols:{label:'Symbols'},emoji:{label:'Emoji'}};
export const INDIC=['devanagari','bengali','tamil','telugu','kannada','malayalam','gujarati','gurmukhi','sinhala'];
export const CATLABEL:Record<string,string>={'sans-serif':'Sans serif',serif:'Serif',display:'Display',handwriting:'Handwriting / script',monospace:'Monospace','slab-serif':'Slab serif',other:'Other',icons:'Icons'};
// Curated collections are my editorial judgement, not data from the source. Ids that are missing from the catalogue are dropped when the page loads.
export const COLLECTIONS:Record<string,string[]>={
 'Editorial serif':['fraunces','playfair-display','newsreader','lora','libre-caslon-text','cormorant-garamond','dm-serif-display','source-serif-4','crimson-pro','literata','eb-garamond','spectral'],
 'Didone / high contrast':['bodoni-moda','abril-fatface','playfair-display','gloock','prata','rozha-one','chonburi','yeseva-one'],
 'Grotesque & neo-grotesque':['space-grotesk','hanken-grotesk','schibsted-grotesk','familjen-grotesk','bricolage-grotesque','host-grotesk','darker-grotesque','archivo','inter','work-sans','instrument-sans'],
 'Geometric sans':['poppins','outfit','urbanist','lexend','jost','figtree','montserrat','sora','plus-jakarta-sans'],
 'Condensed':['bebas-neue','oswald','barlow-condensed','antonio','big-shoulders-display','league-gothic','fjalla-one','sofia-sans-extra-condensed'],
 'Slab':['roboto-slab','zilla-slab','arvo','bitter','rokkitt','crete-round'],
 'Monospace & data':['jetbrains-mono','ibm-plex-mono','space-mono','dm-mono','fira-code','red-hat-mono','martian-mono'],
 'Pixel & retro':['press-start-2p','silkscreen','vt323','pixelify-sans','jersey-10','tiny5'],
 'Script & hand':['caveat','pacifico','dancing-script','kalam','shadows-into-light','reenie-beanie','homemade-apple','rock-salt'],
 'Experimental & loud':['unbounded','syne','rubik-mono-one','monoton','bungee','climate-crisis','rubik-glitch','honk'],
 'Devanagari (Hindi, Marathi)':['noto-sans-devanagari','hind','mukta','tiro-devanagari-hindi','baloo-2','yatra-one','poppins','kalam','martel','rozha-one'],
 'Arabic & Urdu':['noto-nastaliq-urdu','noto-naskh-arabic','amiri','cairo','tajawal','lateef','scheherazade-new','aref-ruqaa','reem-kufi','almarai','changa'],
 'Other Indic scripts':['noto-sans-bengali','noto-sans-tamil','noto-sans-telugu','noto-sans-kannada','noto-sans-malayalam','noto-sans-gujarati','noto-sans-gurmukhi','hind-siliguri','hind-madurai','hind-vadodara','hind-guntur']};
// Which script files a text needs. Fontsource splits every family into one file per script, and the Latin file has no Arabic or Devanagari letters.
// The ranges follow the ones Fontsource publishes; they also tell the browser which file to use for which letters.
export const RANGE:Record<string,string>={
 arabic:'U+0600-06FF,U+0750-077F,U+0870-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FEFC',
 devanagari:'U+0900-097F,U+1CD0-1CFF,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF',
 bengali:'U+0964-0965,U+0980-09FF,U+200C-200D,U+20B9,U+25CC',gurmukhi:'U+0964-0965,U+0A00-0A7F,U+200C-200D,U+20B9,U+25CC,U+262C,U+A830-A839',gujarati:'U+0964-0965,U+0A80-0AFF,U+200C-200D,U+20B9,U+25CC,U+A830-A839',
 oriya:'U+0964-0965,U+0B00-0B7F,U+200C-200D,U+20B9,U+25CC',tamil:'U+0964-0965,U+0B80-0BFF,U+200C-200D,U+20B9,U+25CC',telugu:'U+0964-0965,U+0C00-0C7F,U+200C-200D,U+25CC',kannada:'U+0964-0965,U+0C80-0CFF,U+200C-200D,U+20B9,U+25CC',
 malayalam:'U+0964-0965,U+0D00-0D7F,U+200C-200D,U+20B9,U+25CC',sinhala:'U+0964-0965,U+0D80-0DFF,U+200C-200D,U+25CC',hebrew:'U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F',thai:'U+0E00-0E7F,U+200C-200D,U+25CC',
 cyrillic:'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',greek:'U+0370-03FF'};
const LETTERS:Record<string,RegExp>={arabic:/[\u0600-\u06ff\u0750-\u077f\u0870-\u08ff\ufb50-\ufdff\ufe70-\ufefc]/,devanagari:/[\u0900-\u0963\u0966-\u097f]/,bengali:/[\u0980-\u09ff]/,gurmukhi:/[\u0a00-\u0a7f]/,gujarati:/[\u0a80-\u0aff]/,oriya:/[\u0b00-\u0b7f]/,tamil:/[\u0b80-\u0bff]/,telugu:/[\u0c00-\u0c7f]/,kannada:/[\u0c80-\u0cff]/,malayalam:/[\u0d00-\u0d7f]/,sinhala:/[\u0d80-\u0dff]/,hebrew:/[\u0590-\u05ff\ufb1d-\ufb4f]/,thai:/[\u0e00-\u0e7f]/,cyrillic:/[\u0400-\u045f\u0490\u0491\u04b0\u04b1]/,greek:/[\u0370-\u03ff]/};
/** The non-Latin script files this text needs from this family (only scripts the family really has). */
/** Loads what this text needs: the font's main script and every other script the text uses (Hindi, Tamil, Arabic ...), in the closest weight. */
export const loadForText=(c:Cat,text:string,weight?:number)=>{const w=weight&&c.weights.length?c.weights.reduce((a,b)=>Math.abs(b-weight)<Math.abs(a-weight)?b:a):undefined;return Promise.all([undefined,...scriptsFor(text,c.subsets).filter(s=>s!==c.def)].map(s=>loadRemote(c,w,s))).then(r=>r.some(Boolean))};
export const scriptsFor=(text:string,subsets:string[])=>Object.keys(LETTERS).filter(s=>subsets.includes(s)&&LETTERS[s].test(text));
const pickW=(c:Cat)=>c.weights.includes(400)?400:c.weights[0];
export const cdnUrl=(c:Cat,w:number,sub:string,it=false)=>`https://cdn.jsdelivr.net/fontsource/fonts/${c.id}@latest/${sub}-${w}-${it?'italic':'normal'}.woff2`;
export const cdnVarUrl=(c:Cat,sub:string)=>`https://cdn.jsdelivr.net/fontsource/fonts/${c.id}:vf@latest/${sub}-wght-normal.woff2`;
export const fam=(c:Cat)=>'cat-'+c.id;
const done=new Map<string,Promise<boolean>>();
/** Registers a preview face from the public CDN. Resolves false if offline or the file does not exist. */
export function loadRemote(c:Cat,w?:number,sub?:string):Promise<boolean>{const ww=w??pickW(c),ss=sub&&c.subsets.includes(sub)?sub:c.def;const k=c.id+ww+ss;let p=done.get(k);if(!p){p=(async()=>{try{const ff=new FontFace(fam(c),`url(${cdnUrl(c,ww,ss)}) format('woff2')`,{weight:String(ww),...(RANGE[ss]?{unicodeRange:RANGE[ss]}:{})});await ff.load();document.fonts.add(ff);return true}catch{return false}})();done.set(k,p)}return p}
/** Adds the script files a text needs to a family that is already on the page, at the weights that family uses. Bundled families ship Latin only, so theirs come from the CDN too. */
export async function loadScripts(c:Cat,text:string,o:{name?:string;weights:number[];variable?:boolean}):Promise<number>{
 const name=o.name||fam(c);let n=0;
 await Promise.all(scriptsFor(text,c.subsets).flatMap(s=>(o.variable?[0]:o.weights).map(w=>{
  if(!o.name)return loadRemote(c,w,s).then(ok=>{if(ok)n++});
  const k=name+'|'+w+s;let p=done.get(k);
  if(!p){p=(async()=>{try{const ff=new FontFace(name,`url(${w?cdnUrl(c,w,s):cdnVarUrl(c,s)}) format('woff2')`,{weight:w?String(w):'100 900',unicodeRange:RANGE[s]});await ff.load();document.fonts.add(ff);return true}catch{done.delete(k);return false}})();done.set(k,p)}
  return p.then(ok=>{if(ok)n++})})));
 return n}
export const toFR=(c:Cat):FR=>({slug:'cat:'+c.id,name:fam(c),label:c.family,cls:c.category==='sans-serif'?'sans':c.category==='slab-serif'?'serif':c.category==='handwriting'?'script / hand':c.category==='monospace'?'mono':c.category==='display'?'display / pixel':c.category,variable:c.variable,weights:c.weights.map(String),files:[],license:c.license,version:'',remote:c});
const KEY='atlas.fontshort';
export const getShort=():string[]=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}};
export const setShort=(a:string[])=>{try{localStorage.setItem(KEY,JSON.stringify(a));window.dispatchEvent(new Event('atlas-fontshort'))}catch{}};
export const sourceLinks=(c:Cat)=>[...(c.type==='google'?[['Google Fonts',`https://fonts.google.com/specimen/${encodeURIComponent(c.family).replace(/%20/g,'+')}`]]:[]),['Fontsource',`https://fontsource.org/fonts/${c.id}`]] as [string,string][];
// Fonts the user named. Status is what I could and could not confirm by web search on 20 Dec 2026. None is bundled.
export const REFS:{name:string;status:string;note:string;links:[string,string][]}[]=[
 {name:'Sogea',status:'Found, commercial',note:'Geometric sans for tech logos. MyFonts credits Pandeka Studio (designer Sagara Nararya); another shop says Pandeka Foundry, so check the vendor page. Paid licence. Not bundled.',links:[['MyFonts','https://www.myfonts.com/collections/sogea-font-pandeka-studio/']]},
 {name:'Gebuk',status:'Found, commercial',note:'Bold display sans. MyFonts credits Sealoung (designer Saiful Anwar, 2024); another site disagrees about the maker, so check before use. Not bundled.',links:[['MyFonts','https://www.myfonts.com/collections/gebuk-font-sealoung']]},
 {name:'Kagsto',status:'Found, personal use',note:'Wide bold display sans with stencil breaks. The listing says free for personal use and names no foundry. Do not use commercially without a licence. Not bundled.',links:[['Listing','https://www.allfreefonts.co/kagsto-font/']]},
 {name:'Sking Sky',status:'Spelling not confirmed',note:'No font with this exact name was found. The closest match is "King Sky" (Graphicxell), a stencil-style display sans; sources disagree on whether commercial use is allowed. Confirm which one you meant.',links:[['King Sky on DaFont','https://www.dafont.com/king-sky.font']]},
 {name:'Founders Hand',status:'Found, commercial',note:'Handwritten notes font by Jen Wagner Co, sold from about $39. Free-download sites exist but licensing there is unreliable. Not bundled.',links:[['Jen Wagner Co','https://jenwagner.co/products/founders-hand-handwritten-notes-font/']]},
 {name:'Medino',status:'Found, mixed licence',note:'Serif display face by BrandSemut (2023). A free listing is personal use only; commercial use needs the paid licence. Not bundled.',links:[['Creative Fabrica','https://www.creativefabrica.com/product/medino/']]},
 {name:'Roba',status:'Two different fonts',note:'Roba by Franziska Weitgruber (Future Fonts, sans display, in progress) and a separate expanded display face called Roba by Sealoung. Licences differ. Confirm which one you mean.',links:[['Roba on Pimp my Type','https://pimpmytype.com/font/roba/']]},
 {name:'Asfar',status:'Not found',note:'No typeface with this name was found in my search, so the spelling, maker and licence are unconfirmed. Send me a link or the maker’s name.',links:[]}];
