import {useCols} from '../lib/collections';import {keep} from '../lib/ls';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {loadPages,thumb,Page} from '../lib/data';import GalleryCanvas,{CanvasApi} from '../components/GalleryCanvas';import RefViewer from '../components/RefViewer';import {Found,allows,blend,imageSources} from '../lib/openSources';import {SrcId,ask,blunt,deck,exact,forSearch,helping,ideas,nearby,nextAsks,resting} from '../lib/gallerySupply';import {rank} from '../lib/match';import '../nine.css';import '../gallery.css';
// Discover: an endless, filterable visual gallery. AMELIO's own 405 book pages (local, no network) plus free picture collections, asked live from the browser.
// Nothing is bundled or copied; boards keep link + credit only. What gets asked, and in which order, lives in lib/gallerySupply.ts.
type Card={id:string;src:'book'|'openverse'|'wikimedia'|'museum'|'pexels'|'unsplash';cat:string;title:string;creator:string;license:string;licenseUrl:string;source:string;thumb:string;full?:string;ratio:number;href?:string;at?:number;tags?:string[];desc?:string;kind?:string;about?:string};
const CATS:[string,string,string,string][]=[ // id, label, openverse query, openverse category
 ['all','Everything','design inspiration',''],['book','AMELIO book pages','',''],['posters','Posters','poster design',''],['branding','Branding & logos','logo branding identity',''],['type','Typography','typography lettering',''],
 ['ui','App & web UI','user interface screen design',''],['photo','Photography','photography','photograph'],['illus','Illustration','illustration','illustration,digitized_artwork'],['texture','Textures & patterns','texture pattern',''],
 ['arch','Architecture & interiors','architecture interior',''],['3d','3D & spatial','3d render',''],['pack','Packaging','packaging design',''],['editorial','Editorial & magazine','magazine editorial layout',''],
 ['product','Product & objects','product design',''],['fashion','Fashion & jewellery','fashion',''],['art','Art & painting','painting',''],['nature','Nature & space','nature',''],['places','Places & travel','travel',''],['food','Food & drink','food','']];
const TOOLS:Record<string,[string,string][]>={posters:[['/poster','Poster & social studio']],branding:[['/logo','Logo lab']],type:[['/typography','Typography foundry']],ui:[['/uibuilder','UI / UX builder']],photo:[['/image','Image studio']],illus:[['/image','Image studio']],texture:[['/colour','Colour lab'],['/image','Image studio']],arch:[['/image','Image studio']],'3d':[['/shape','Shape lab']],pack:[['/poster','Poster & social studio']],editorial:[['/poster','Poster & social studio'],['/typography','Typography foundry']],all:[['/effects','Effects lab']],book:[['/effects','Effects lab']]};
// Topics: the clusters on the canvas. Categories that came from a topic search are reliable; for everything else the topic is read from the title and tags,
// and a record that matches nothing is marked "Needs classification" (kept in Grid, List and search, left out of the curated canvas).
export const TOPICS_ORDER:[string,string][]=[['type','Typography & lettering'],['brand','Branding & identity'],['poster','Posters & editorial'],['arch','Architecture & materials'],['ui','UI & digital'],['making','Image-making, pattern & texture'],['motion','Motion & 3D'],['principles','AMELIO design principles'],['object','Product, fashion & objects'],['world','Nature, places & food'],['review','Needs classification']];
const CAT2T:Record<string,string>={posters:'poster',branding:'brand',type:'type',ui:'ui',texture:'making',photo:'making',illus:'making',arch:'arch','3d':'motion',pack:'brand',editorial:'poster',product:'object',fashion:'object',art:'making',nature:'world',places:'world',food:'world'};
const TXT:[string,RegExp][]=[['type',/typ(e|o)|font|letter|serif|glyph|calligra/i],['brand',/logo|brand|identity|packag|stationery|monogram/i],['poster',/poster|magazine|editorial|book cover|print|flyer|layout/i],['arch',/architect|facade|building|interior|concrete|brick|stair|column|colonnade/i],['ui',/\bui\b|interface|screen|app\b|website|dashboard|web design|icon/i],['making',/textile|pattern|texture|photograph|illustrat|paint|print(ing)?\b|weav|fabric|ornament/i],['motion',/3d|render|motion|animation|abstract|shader/i]];
const BKT:[string,RegExp][]=[['brand',/brand|logo|identity/i],['type',/typ|font|letter|serif/i],['poster',/poster|print|editorial|layout|book/i],['ui',/\bui\b|interface|web|site|hero|screen|app/i],['making',/colou?r|palette|gradient|pattern|texture|photo/i],['motion',/motion|anim|3d|effect|spatial|shader/i]];
const topicOf=(c:{src:string;cat:string;title:string;tags?:string[]}):string=>{
 if(c.src==='book')return BKT.find(b=>b[1].test(c.title))?.[0]||'principles';
 if(CAT2T[c.cat])return CAT2T[c.cat];const h=c.title+' '+(c.tags||[]).join(' ');return TXT.find(t=>t[1].test(h))?.[0]||'review'};
const nobody=(s:string)=>/^(unknown|wellcome collection$|nasa)/i.test(s);
const weak=(c:Card)=>c.src!=='book'&&(!c.title||/^(untitled|photo \d+|img[_\s-]?\d+|dsc[_\s-]?\d+|image\b)/i.test(c.title)||!c.license);
// Exact duplicates share an original image or a landing page. Near-duplicates (same creator, same title stem and shape) are collapsed to one representative on the canvas.
const canonU=(u:string)=>{try{const x=new URL(u,location.href);return(x.hostname+x.pathname).replace('/thumb/','/').replace(/\/\d+px-[^/]+$/,'').toLowerCase()}catch{return u}};
const stem=(t:string)=>t.toLowerCase().replace(/[\d#_\-.()]+/g,' ').replace(/\s+/g,' ').trim().split(' ').slice(0,4).join(' ');
/** `cap` is how many pictures one maker may have on the wall for one topic. */
export function analyse(items:Card[],cap=2){
 const keyOwner=new Map<string,string>();const uniq:Card[]=[];let exact=0;
 for(const c of items){const ks=c.src==='book'?[c.id]:[c.full?canonU(c.full):'',c.source?canonU(c.source):''].filter(Boolean);const hit=ks.find(k=>keyOwner.has(k));if(hit){exact++;continue}ks.forEach(k=>keyOwner.set(k,c.id));uniq.push(c)}
 const grp=new Map<string,string>();const near=new Set<string>();let nearGroups=0;const seenG=new Map<string,number>();
 for(const c of uniq){if(c.src==='book'||nobody(c.creator))continue;const g=c.src+'|'+c.creator.toLowerCase()+'|'+stem(c.title)+'|'+Math.round(c.ratio*8);if(grp.has(g)){near.add(c.id);if(seenG.get(g)===1){nearGroups++;seenG.set(g,2)}}else{grp.set(g,c.id);seenG.set(g,1)}}
 const perCreator=new Map<string,number>();const curated:Card[]=[];const review:Card[]=[];
 for(const c of uniq){const t=topicOf(c);if(weak(c)||t==='review'){review.push(c);continue}if(near.has(c.id))continue;
  if(c.src!=='book'&&!nobody(c.creator)){const k=t+'|'+c.src+'|'+c.creator.toLowerCase();const n=perCreator.get(k)||0;if(n>=cap)continue;perCreator.set(k,n+1)}curated.push(c)}
 return{uniq,exact,near:near.size,nearGroups,curated,review}}
const PKEY='atlas.discover';
const asCard=(f:Found,tag:string,about=''):Card=>({about,id:f.id.replace(/^wc:/,'wm:'),src:f.kind==='Commons'?'wikimedia':f.kind==='Openverse'?'openverse':'museum',cat:tag,title:f.title,creator:f.creator,license:f.license,licenseUrl:f.licenseUrl,source:f.source,thumb:f.thumb,full:f.full,desc:f.desc,tags:f.tags,kind:f.kind,ratio:f.w&&f.h?Math.min(2.4,Math.max(.4,f.w/f.h)):1});
/** The filters are applied the same way to every source, using the size and licence each one reports. */
const fits=(f:Found,orient:string,use:string)=>{if(orient){if(!f.w||!f.h)return false;const r=f.w/f.h;if(orient==='tall'?r>=.9:orient==='wide'?r<=1.1:r<.9||r>1.1)return false}const a=use?allows(f.license):null;return!a||(use==='commercial'?a.client!==false:a.edit!==false)};
const KKEY='atlas.keys';const loadK=():{pexels?:string;unsplash?:string}=>{try{return JSON.parse(localStorage.getItem(KKEY)||'{}')}catch{return{}}};
const ORI:Record<string,[string,string]>={tall:['portrait','portrait'],wide:['landscape','landscape'],square:['square','squarish']};
async function pexels(q:string,key:string|undefined,orient:string,color:string,page:number,tag:string):Promise<Card[]>{
 if(!key)throw new Error('Pexels needs a free API key. Add it under “Connect Pexels or Unsplash” below.');
 const p=new URLSearchParams({query:q,page:String(page),per_page:'20'});if(orient)p.set('orientation',ORI[orient][0]);if(color)p.set('color',color);
 const r=await fetch('https://api.pexels.com/v1/search?'+p,{headers:{Authorization:key}});if(r.status===401)throw new Error('Pexels rejected that key.');if(r.status===429)throw new Error('Pexels rate limit reached for now.');if(!r.ok)throw new Error('Pexels returned HTTP '+r.status+'.');
 const j=await r.json();return(j.photos||[]).map((x:any):Card=>({id:'px:'+x.id,src:'pexels',cat:tag,title:x.alt||'Photo '+x.id,creator:x.photographer||'Unknown',license:'Pexels licence',licenseUrl:'https://www.pexels.com/license/',source:x.url,thumb:x.src?.medium,full:x.src?.large2x||x.src?.original,ratio:x.width&&x.height?Math.min(2.4,Math.max(.4,x.width/x.height)):1}))}
async function unsplash(q:string,key:string|undefined,orient:string,color:string,page:number,tag:string):Promise<Card[]>{
 if(!key)throw new Error('Unsplash needs a free API key. Add it under “Connect Pexels or Unsplash” below.');
 const p=new URLSearchParams({query:q,page:String(page),per_page:'20'});if(orient)p.set('orientation',ORI[orient][1]);if(color)p.set('color',color);
 const r=await fetch('https://api.unsplash.com/search/photos?'+p,{headers:{Authorization:'Client-ID '+key}});if(r.status===401)throw new Error('Unsplash rejected that key.');if(r.status===403)throw new Error('Unsplash rate limit reached for now (demo keys allow about 50 requests an hour).');if(!r.ok)throw new Error('Unsplash returned HTTP '+r.status+'.');
 const j=await r.json();return(j.results||[]).map((x:any):Card=>({id:'un:'+x.id,src:'unsplash',cat:tag,title:x.alt_description||x.description||'Photo '+x.id,creator:x.user?.name||'Unknown',license:'Unsplash licence',licenseUrl:'https://unsplash.com/license',source:(x.links?.html||'https://unsplash.com')+'?utm_source=amelio_atlas&utm_medium=referral',thumb:x.urls?.small,full:x.urls?.regular,ratio:x.width&&x.height?Math.min(2.4,Math.max(.4,x.width/x.height)):1}))}
// Filters. Sources do not tag images by colour/style/industry, so for Openverse and Wikimedia these add words to the search; Pexels and Unsplash get their native colour option.
const SRCS:[string,string][]=[['mix','Open mix (all free sources)'],['ov','Openverse only'],['wm','Wikimedia Commons only'],['mu','Museums (V&A, The Met, Cleveland, Wellcome)'],['px','Pexels (needs free key)'],['un','Unsplash (needs free key)']];
const COLOURS:[string,string,string,string][]=[['','Any colour','',''],['red','Red','red','red'],['orange','Orange','orange','orange'],['yellow','Yellow','yellow','yellow'],['green','Green','green','green'],['blue','Blue','blue','blue'],['purple','Purple','violet','purple'],['pink','Pink','pink','magenta'],['black','Black','black','black'],['white','White','white','white']];
const ERAS:[string,string][]=[['mid-century','Mid-century'],['modernist','Modernist'],['art deco','Art Deco'],['victorian','Victorian'],['1990s','1990s'],['contemporary','Contemporary']];
const STYLES=['minimal','brutalist','retro','vintage','swiss','risograph','grainy','gradient','geometric','hand-drawn','maximalist','monochrome'];
const INDUSTRIES=['food','fashion','technology','music','sport','travel','health','finance','education','architecture','beauty','automotive'];
const SKEY='atlas.discover.session';
const ONLY:Record<string,SrcId[]>={ov:['openverse'],wm:['best','commons','commons-svg'],mu:['vam','met','cleveland','wellcome']};
// Places with modern design work that do not let other sites search them. AMELIO can only open them with the same words.
const ELSE:[string,string][]=[['Pinterest','https://www.pinterest.com/search/pins/?q='],['Behance','https://www.behance.net/search/projects?search='],['Dribbble','https://dribbble.com/search/']];
const newSeed=()=>Math.floor(Math.random()*2**31)+1;
// deterministic shuffle so the book feed is varied but stable
const shuffle=<T,>(a:T[],seed=7)=>{const o=[...a];let s=seed;for(let i=o.length-1;i>0;i--){s=(s*1664525+1013904223)%4294967296;const j=s%(i+1);[o[i],o[j]]=[o[j],o[i]]}return o};
const BATCH=24;
export default function Discover(){
 const rs=useRef<any>((()=>{try{const j=JSON.parse(sessionStorage.getItem(SKEY)||'null');sessionStorage.removeItem(SKEY);return j}catch{return null}})());const R0=rs.current;
 const saved=useMemo(()=>{try{return JSON.parse(localStorage.getItem(PKEY)||'{}')}catch{return{}}},[]);
 const[cat,setCat]=useState<string>(R0?.cat||saved.cat||'all');const[layout,setLayout]=useState<'canvas'|'masonry'|'grid'|'list'>(saved.layout||'canvas');
 const[qIn,setQIn]=useState(R0?.qIn||'');const[q,setQ]=useState(R0?.q||'');const[orient,setOrient]=useState(R0?.orient||'');const[use,setUse]=useState(R0?.use||'');
 const[src,setSrc]=useState<string>(R0?.src||'mix');const[colour,setColour]=useState<string>(R0?.colour||'');const[style,setStyle]=useState<string>(R0?.style||'');const[ind,setInd]=useState<string>(R0?.ind||'');const[era,setEra]=useState<string>(R0?.era||'');const[keys,setKeys]=useState(loadK);
 const[items,setItems]=useState<Card[]>(R0?.items||[]);const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const[done,setDone]=useState(!!R0?.done);
 const[seed,setSeed]=useState<number>(R0?.seed||newSeed);const titles=useRef(new Map<string,number>());const[sel,setSel]=useState<Card|null>(null);const[boards,setBoards]=useCols();const[toast,setToast]=useState('');const[width,setWidth]=useState(1000);
 const cur=useRef<any>({px:1,un:1,bk:0,at:0,pg:1,dry:0});const seen=useRef(new Set<string>());const tok=useRef(0);const loading=useRef(false);const errRef=useRef(false);const off=useRef(new Set<string>());const snap=useRef<any>({});const sy=useRef(0);const pages=useRef<Page[]|null>(null);const box=useRef<HTMLDivElement>(null);const sentinel=useRef<HTMLDivElement>(null);
snap.current={cat,src,qIn,q,orient,use,colour,style,ind,era,seed,items:items.slice(0,900),cur:cur.current,done};
 const an=useMemo(()=>analyse(items,q?8:cat==='all'?2:4),[items,q,cat]);const[bad,setBad2]=useState<Set<string>>(()=>new Set());const onBad=useCallback((id:string)=>setBad2(b=>b.has(id)?b:new Set(b).add(id)),[]);
 useEffect(()=>{const el=scrollRef.current;const f=()=>{sy.current=el?.scrollTop||0};el?.addEventListener('scroll',f,{passive:true});return()=>{el?.removeEventListener('scroll',f);try{sessionStorage.setItem(SKEY,JSON.stringify({...snap.current,scroll:sy.current}))}catch{}}},[]);
 useEffect(()=>{keep(PKEY,{cat,layout})},[cat,layout]);
 useEffect(()=>{const el=box.current;if(!el)return;const ro=new ResizeObserver(()=>setWidth(el.clientWidth));ro.observe(el);setWidth(el.clientWidth);return()=>ro.disconnect()},[layout]);
 const col=COLOURS.find(x=>x[0]===colour)||COLOURS[0];const key=[cat,q,orient,use,src,colour,style,ind,era,seed].join('|');
 const plan=useMemo(()=>deck(cat,seed,[...(keys.unsplash?['unsplash' as SrcId]:[]),...(keys.pexels?['pexels' as SrcId]:[])]),[cat,seed,keys]);
 const doneR=useRef(done);const end=(d:boolean)=>{doneR.current=d;setDone(d)};
 const next=useCallback(async(auto=false)=>{
  if(loading.current||doneR.current||(auto&&errRef.current))return;loading.current=true;setBusy(true);setErr('');const t=tok.current;const live=()=>t===tok.current;let finished=false,got=0,stop=false;const errs:string[]=[];
  const put=(l:Card[])=>{if(!live())return;const fresh=l.filter(x=>!seen.current.has(x.id));fresh.forEach(x=>seen.current.add(x.id));got+=fresh.length;if(fresh.length)setItems(a=>[...a,...fresh])};
  const book:Card[]=[];const u=cur.current;
  try{
   const wantBook=(cat==='book'||cat==='all')&&src==='mix'&&!orient&&!use;let bookDone=!wantBook;
   if(wantBook){
    if(!pages.current)pages.current=await loadPages();if(!live())return;
    const needle=[q,cat==='book'?style:'',cat==='book'?ind:''].filter(Boolean).join(' ');const all=pages.current as Page[];
    const list=needle?rank(needle,all,p=>[[p.title,3],[p.section+' '+p.partName,1.4]],true):shuffle(all,seed);
    const n=cat==='book'?BATCH:q?6:u.bk?1:2;const sl=list.slice(u.bk,u.bk+n);u.bk=(u.bk||0)+n;
    book.push(...sl.map((p):Card=>({id:'bk:'+p.pdfPage,src:'book',cat:'book',title:p.title,creator:'AMELIO Design Encyclopedia',license:'Own work',licenseUrl:'',source:'#/book/'+p.pdfPage,thumb:thumb(p.pdfPage),ratio:210/297,href:'/book/'+p.pdfPage})));
    bookDone=u.bk>=list.length}
   if(cat==='book'){put(book);finished=bookDone}
   else{const add=[style,ind,era,(src==='px'||src==='un')?'':col[2]].filter(Boolean).join(' ');const base=q||CATS.find(x=>x[0]===cat)![2];
    if(src==='px'||src==='un'){const w=[base,add].filter(Boolean).join(' ');const r=src==='px'?await pexels(w,keys.pexels,orient,col[2],u.px=(u.px||1),cat):await unsplash(w,keys.unsplash,orient,col[3],u.un=(u.un||1),cat);u[src]++;put([...book,...r]);finished=!r.length}
    else{const ok=(x:SrcId)=>!ONLY[src]||ONLY[src].includes(x);
     // a typed search asks every source for the same words; browsing takes the next few topics from the shuffled list
     let jobs:{q:string;cat:string;src:SrcId;page:number;part?:number}[];
     if(q){const pg=u.pg||1;u.pg=pg+1;jobs=forSearch().filter(x=>ok(x)&&!off.current.has(x)).map(x=>({q:[q,add].filter(Boolean).join(' '),cat,src:x,page:pg}))}
     else{const r=nextAsks(plan,u.at||0,u.at?6:9,x=>!ok(x.src)||off.current.has(x.src)||resting(x.src));u.at=r.at;jobs=r.asks.map(x=>({...x,q:[x.q,add].filter(Boolean).join(' ')}))}
     const lists:{c:string;q:string;l:Found[]}[]=[];let open=true;const show=(q2:string,c2:string,l:Found[][])=>blend(q2,l,titles.current).filter(f=>fits(f,orient,use)&&!blunt(f,q2)).map(f=>asCard(f,c2,q?'':q2));
     let first=()=>{};const one=new Promise<void>(r=>{first=()=>setTimeout(r,q?1500:500)});
     const all=Promise.all(jobs.map(async j=>{try{const a=await ask(j.src,j.q,j.page);if(!live())return;const r=j.part===undefined?a:{...a,items:helping(a.items,j.part)};if(q&&!r.more)off.current.add(j.src);if(open){lists.push({c:j.cat,q:j.q,l:r.items});if(r.items.length)first()}else put(show(j.q,j.cat,[r.items]))}catch(e){if(!live())return;if(q||!resting(j.src))off.current.add(j.src);errs.push((e as Error).message)}}));
     await Promise.race([all,one]);open=false;if(!live())return;
     // quick answers are shown together, best first; a slow source adds its pictures when they arrive
     const sets=q?[show(q,cat,lists.map(x=>x.l))]:lists.map(x=>show(x.q,x.c,[x.l]));const mixd:Card[]=[];for(let i=0;sets.some(z=>i<z.length);i++)for(const z of sets)if(z[i])mixd.push(z[i]);
     if(q){mixd.splice(Math.min(3,mixd.length),0,...book)}else mixd.splice(Math.min(6,mixd.length),0,...book);put(mixd);
     u.dry=got?0:(u.dry||0)+1;const none=!jobs.length;finished=q?bookDone&&forSearch().filter(ok).every(x=>off.current.has(x)):u.dry>7||(none&&!plan.some(x=>ok(x.src)));
     if(none&&!finished&&!q){stop=true;errs.push('The free picture collections did not answer. Check your connection, or try again in a few minutes.')}}}
  }catch(e){if(live()){stop=true;errs.push((e as Error).message||'Could not load more.')}}
  finally{if(live()){if(finished)end(true);// a source that fails is left out and the others go on; only when none is left does the wall wait for the person
   if(errs.length&&(stop||(finished&&!got)))setErr([...new Set(errs)].join(' '));errRef.current=stop&&!finished;setBusy(false);loading.current=false}}
 },[cat,q,orient,use,src,colour,style,ind,era,keys,plan,seed]);// eslint-disable-line react-hooks/exhaustive-deps
 // reset when the query changes. A saved visit is only resumed if it had results (or had finished); one left before the first batch arrived keeps its filters and loads again.
 useEffect(()=>{const r=rs.current;rs.current=null;if(r&&(r.items?.length||r.done)){cur.current=r.cur||cur.current;seen.current=new Set((r.items||[]).map((x:Card)=>x.id));setTimeout(()=>scrollRef.current?.scrollTo(0,r.scroll||0),60);setTimeout(()=>scrollRef.current?.scrollTo(0,r.scroll||0),400);return}
  tok.current++;errRef.current=false;off.current=new Set();cur.current={px:1,un:1,bk:0,at:0,pg:1,dry:0};seen.current=new Set();titles.current=new Map();loading.current=false;setItems([]);end(false);setErr('');setBusy(false);setTimeout(()=>{next()},0)},[key]);
 // infinite scroll: observe a sentinel near the end
 useEffect(()=>{const el=sentinel.current;if(!el||layout==='canvas')return;const io=new IntersectionObserver(es=>{if(es[0].isIntersecting&&!loading.current&&items.length)next(true)},{root:scrollRef.current,rootMargin:'900px 0px'});io.observe(el);return()=>io.disconnect()},[next,items.length,layout]);
 const wantKeys=!keys.unsplash&&!keys.pexels;const keysRef=useRef<HTMLDetailsElement>(null);
 const connect=()=>{setFo(true);setTimeout(()=>{const d=keysRef.current;if(d){d.open=true;d.scrollIntoView({block:'end'});d.querySelector('input')?.focus()}},60)};
 const colsN=layout==='list'?1:Math.max(1,Math.min(6,Math.floor(width/(layout==='grid'?230:250))));
 const cols=useMemo(()=>{const c:Card[][]=Array.from({length:colsN},()=>[]);const h=new Array(colsN).fill(0);const cw=(width-14*(colsN-1))/colsN;
  for(const it of an.uniq){let m=0;for(let i=1;i<colsN;i++)if(h[i]<h[m])m=i;c[m].push(it);h[m]+=(layout==='grid'?cw:cw/it.ratio)+52}return c},[an,colsN,width,layout]);
 const flash=(m:string)=>{setToast(m);setTimeout(()=>setToast(''),2200)};
 const save=(c:Card,board='Moodboard')=>{if((boards[board]||[]).some(x=>x.id===c.id)){flash('Already on '+board);return}flash('Saved to '+board);setBoards(b=>{const l=b[board]||[];return{...b,[board]:[...l,{id:c.id,kind:c.src==='book'?'AMELIO':c.src==='wikimedia'?'Commons':c.src==='museum'?'Museum':c.src==='pexels'?'Pexels':c.src==='unsplash'?'Unsplash':'Openverse',title:c.title,creator:c.creator,license:c.license,licenseUrl:c.licenseUrl,source:c.source,thumb:c.thumb,full:c.full,w:Math.round(c.ratio*100),h:100,at:Date.now()}]}})};
 const credit=(c:Card)=>`"${c.title}" by ${c.creator}, ${c.license}${c.licenseUrl?' ('+c.licenseUrl+')':''}. Source: ${c.source}`;
 const [newB,setNewB]=useState('');const[pick,setPick]=useState('Moodboard');
 const scrollRef=useRef<HTMLDivElement>(null);const searchRef=useRef<HTMLInputElement>(null);const apiRef=useRef<CanvasApi|null>(null);
 const[fo,setFo]=useState(false);const[wide,setWide]=useState(()=>typeof matchMedia==='function'?matchMedia('(min-width:1001px)').matches:true);
 useEffect(()=>{const m=matchMedia('(min-width:1001px)');const f=()=>setWide(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f)},[]);
 const[mode,setMode]=useState<'all'|'saved'|'recent'>('all');const[tool,setTool]=useState<'pan'|'arrange'>('pan');const[zoom,setZoom]=useState(80);
 const[openG,setOpenG]=useState<Record<string,boolean>>({topic:true});
 // Ctrl K belongs to the one global search. In the Gallery, / focuses the Gallery's own reference search.
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!sel&&!(e.target as HTMLElement).closest('input,textarea,select,[contenteditable]')){e.preventDefault();searchRef.current?.focus()}if(e.key==='Escape'&&fo&&!sel)setFo(false)};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[sel,fo]);
 const savedAll=useMemo(()=>{const out:Card[]=[];const sn=new Set<string>();for(const l of Object.values(boards))for(const x of l as any[]){if(sn.has(x.id))continue;sn.add(x.id);out.push({id:x.id,src:x.kind==='AMELIO'?'book':x.kind==='Commons'?'wikimedia':/Museum|Met|Wellcome|NASA/.test(x.kind)?'museum':x.kind==='Pexels'?'pexels':x.kind==='Unsplash'?'unsplash':'openverse',cat:'all',title:x.title,creator:x.creator,license:x.license,licenseUrl:x.licenseUrl||'',source:x.source||'',thumb:x.thumb,full:x.full,ratio:x.w&&x.h?x.w/x.h:1,href:String(x.id).startsWith('bk:')?'/book/'+String(x.id).slice(3):undefined,at:x.at||0})}return out},[boards]);
 const savedIds=useMemo(()=>new Set(savedAll.map(x=>x.id)),[savedAll]);
 const recent=useMemo(()=>[...savedAll].map((x,i)=>({x,i})).sort((a,b)=>(b.x.at||0)-(a.x.at||0)||b.i-a.i).slice(0,24).map(o=>o.x),[savedAll]);
 const shown=mode==='saved'?savedAll:mode==='recent'?recent:an.uniq;
 // The wall shows varied pictures first. Once a search has nothing new left, the look-alikes that were held back join in.
 const canvasItems=useMemo(()=>{if(mode!=='all')return shown.filter(x=>!bad.has(x.id));let first=q||cat!=='all'?[...an.curated,...an.review.filter(x=>!weak(x))]:an.curated;if(q){// pictures with every word of the search come first; the rest wait until those run out
   const full=first.filter(x=>x.src==='book'||exact(q,x)>=1);first=full.length>=24||!done?full:first}if(!first.length&&done)first=an.uniq;const has=new Set(first.map(x=>x.id));return(done?[...first,...an.uniq.filter(x=>!has.has(x.id)&&(!q||x.src==='book'||exact(q,x)>0))]:first).filter(x=>!bad.has(x.id))},[mode,an,bad,shown,q,cat,done]);
 const navList=layout==='canvas'?canvasItems:shown;const tl=(id:string)=>TOPICS_ORDER.find(t=>t[0]===id)?.[1]||'';
 const withTopic=(c:Card):Card&{topic:string;topicLabel:string}=>{const t=topicOf(c);return{...c,topic:t,topicLabel:t==='review'?'More matches':tl(t)}};
 const idx=sel?navList.findIndex(x=>x.id===sel.id):-1;const step=(d:number)=>{if(!navList.length)return;const n=navList[((idx<0?0:idx)+d+navList.length)%navList.length];if(n)setSel(n)};
 const clearAll=()=>{setCat('all');setQ('');setQIn('');setOrient('');setUse('');setSrc('mix');setColour('');setStyle('');setInd('');setEra('');setMode('all')};
 const search=(w:string)=>{setMode('all');setQIn(w);setQ(w.trim())};
 // typing is enough: the search runs when the person pauses
 useEffect(()=>{const w=qIn.trim();if(w===q||(w&&w.length<3))return;const t=setTimeout(()=>{setMode('all');setQ(w)},w?800:0);return()=>clearTimeout(t)},[qIn]);// eslint-disable-line react-hooks/exhaustive-deps
 const hints=useMemo(()=>q?nearby(q,items.slice(0,160)):ideas(seed),[q,items,seed]);
 const nAct=(cat!=='all'?1:0)+(colour?1:0)+(era?1:0)+(src!=='mix'?1:0)+(orient?1:0)+(use?1:0)+(style?1:0)+(ind?1:0)+(q?1:0);
 const Tile=({c}:{c:Card})=>{const[bad,setBad]=useState(0);const[ok,setOk]=useState(false);
  return <figure className={'pin'+(layout==='grid'?' sq':'')+(layout==='list'?' row':'')} style={{margin:0}}>
   <button className="open" onClick={()=>setSel(c)} aria-label={'Open '+c.title} style={layout==='masonry'?{aspectRatio:String(c.ratio)}:undefined}>
    {bad>0&&!ok?<span style={{display:'grid',placeItems:'center',height:'100%',minHeight:90,fontSize:12}} role="alert">Image failed · <span className="chip" onClick={e=>{e.stopPropagation();setBad(0)}}>Retry</span></span>:<img key={bad} src={c.thumb} alt="" loading="lazy" onLoad={()=>setOk(true)} onError={()=>setBad(b=>b+1)} style={{opacity:ok?1:.01,transition:'opacity .3s'}}/>}
   </button>
   <button className="chip sv" onClick={()=>save(c)} aria-label={'Save '+c.title+' to Moodboard'}>Save</button>
   <figcaption className="cap"><b title={c.title}>{c.title}</b><span>{c.creator} · {c.license}</span></figcaption></figure>};

 const total=shown.length;const TOPICS=['posters','branding','type','ui','texture','arch','pack','editorial','product','fashion','art','nature','places','food'];const MEDIUM=['book','photo','illus','3d'];
 const lab=(id:string)=>CATS.find(x=>x[0]===id)![1];
 const Fg=({id,title,active,reset,children}:{id:string;title:string;active:boolean;reset:()=>void;children:any})=>{const o=!!openG[id];return <div className="gx-fg"><button className="gx-fh" aria-expanded={o} aria-controls={'fg-'+id} onClick={()=>setOpenG(g=>({...g,[id]:!g[id]}))}><span>{title}</span>{active&&<i className="gx-dot" aria-label="has an active choice"/>}<b aria-hidden="true">{o?'−':'+'}</b></button>
  {o&&<div id={'fg-'+id} className="gx-fb">{children}{active&&<button className="gx-reset" onClick={reset}>Reset {title.toLowerCase()}</button>}</div>}</div>};
 const Opt=({on,set,children,dis}:{on:boolean;set:()=>void;children:any;dis?:boolean})=><button className={'gx-o'+(on?' on':'')} aria-pressed={on} disabled={dis} onClick={set}>{children}</button>;
 const book=cat==='book';
 const acts:[string,()=>void][]=[...(cat!=='all'?[[lab(cat),()=>setCat('all')] as [string,()=>void]]:[]),...(colour?[[COLOURS.find(x=>x[0]===colour)![1],()=>setColour('')] as [string,()=>void]]:[]),...(era?[[ERAS.find(x=>x[0]===era)![1],()=>setEra('')] as [string,()=>void]]:[]),...(src!=='mix'?[[SRCS.find(x=>x[0]===src)![1].replace(/ \(.*\)/,''),()=>setSrc('mix')] as [string,()=>void]]:[]),...(orient?[[orient==='tall'?'Portrait':orient==='wide'?'Landscape':'Square',()=>setOrient('')] as [string,()=>void]]:[]),...(use?[[use==='commercial'?'Commercial use':'Can be modified',()=>setUse('')] as [string,()=>void]]:[]),...(q?[['“'+q+'”',()=>{setQ('');setQIn('')}] as [string,()=>void]]:[])];
 const stalled=mode==='all'&&!!err&&!busy&&!done;const retry=()=>{setErr('');errRef.current=false;off.current=new Set();cur.current.dry=0;next()};
 const emptyMsg=mode==='saved'?'You have not saved anything yet. Press the bookmark on any reference and it will appear here.':mode==='recent'?'Nothing saved recently. References you save will show up here, newest first.':err||'Nothing matched. Try a simpler word, or one word at a time.';
 const cCards=useMemo(()=>canvasItems.map(c=>({...c,topic:topicOf(c),meta:c.src==='book'?'AMELIO book page · Own work':c.creator+' · '+c.license})),[canvasItems]);
 const related=sel?an.uniq.filter(x=>x.id!==sel.id&&topicOf(x)===topicOf(sel)&&x.src!=='book'===(sel.src!=='book')).slice(0,5):[];
 const savedIn=sel?Object.entries(boards).filter(([,l])=>(l as any[]).some(x=>x.id===sel.id)).map(([k])=>k):[];
 const ico=(d:string)=><svg viewBox="0 0 20 20" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
 return <div className="gx">
  <div className="gx-bar" role="toolbar" aria-label="Gallery tools">
   <button className={'gx-ft'+(fo?' on':'')} onClick={()=>setFo(o=>!o)} aria-expanded={fo} aria-controls="gx-fp" title="Open or close the Gallery filters">{ico('M3 5h14M6 10h8M8.5 15h3')}Filters{nAct>0&&<span className="gx-n">{nAct}</span>}</button>
   <form className="gx-search" role="search" aria-label="Search references" onSubmit={e=>{e.preventDefault();setMode('all');setQ(qIn.trim())}}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
    <input ref={searchRef} type="search" value={qIn} onChange={e=>setQIn(e.target.value)} placeholder="Search anything…" aria-label="Search references in the Gallery"/><kbd title="Press / to search references">/</kbd></form>
   <div className="gx-grp gx-tabs" role="group" aria-label="Which references to show">{([['all','All'],['saved','Saved'],['recent','Recent']] as const).map(([m,l])=><button key={m} className={mode===m?'on':''} aria-pressed={mode===m} onClick={()=>setMode(m)}>{l}{m==='saved'&&savedAll.length>0&&<span className="gx-tn">{savedAll.length}</span>}</button>)}</div>
   <div className="gx-grp" role="group" aria-label="Canvas tool" data-wide><button className={tool==='pan'?'on':''} aria-pressed={tool==='pan'} onClick={()=>setTool('pan')} title="Hand: drag the canvas to pan" aria-label="Hand tool: pan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V5a1.5 1.5 0 013 0v5m0 0V4a1.5 1.5 0 013 0v7m0-3a1.5 1.5 0 013 0v6c0 4-2.5 6-6 6s-5-1.5-7-5l-1.5-3a1.5 1.5 0 012.4-1.6L9 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
    <button className={tool==='arrange'?'on':''} aria-pressed={tool==='arrange'} onClick={()=>setTool('arrange')} title="Arrange: drag a card to move it (empty space still pans)" aria-label="Arrange tool: move cards"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></button></div>
   <div className="gx-grp gx-z" role="group" aria-label="Zoom"><button onClick={()=>apiRef.current?.zoomOut()} disabled={layout!=='canvas'} aria-label="Zoom out" title="Zoom out">−</button><output aria-live="off">{layout==='canvas'?zoom+'%':'—'}</output><button onClick={()=>apiRef.current?.zoomIn()} disabled={layout!=='canvas'} aria-label="Zoom in" title="Zoom in">+</button></div>
   <button className="gx-sq" onClick={()=>apiRef.current?.fit()} disabled={layout!=='canvas'} aria-label="Fit all loaded references to the screen" title="Fit all">{ico('M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4')}</button>
   <button className="gx-sq gx-rs" onClick={()=>apiRef.current?.reset()} disabled={layout!=='canvas'} aria-label="Reset to the starting view" title="Reset the view">Reset</button>
   <div className="gx-grp gx-view" role="group" aria-label="Layout">{(['canvas','grid','masonry','list'] as const).map(l=><button key={l} className={layout===l?'on':''} aria-pressed={layout===l} onClick={()=>setLayout(l)}>{l==='canvas'?'Canvas':l==='masonry'?'Feed':l==='grid'?'Grid':'List'}</button>)}</div></div>
  <div className="gx-act"><span className="gx-count" aria-live="polite">{mode==='saved'?shown.length+' saved':mode==='recent'?shown.length+' recent':q?`${an.uniq.length}${done?'':'+'} for “${q}”`:`${an.uniq.length}${done?'':'+'} pictures`}</span>{acts.filter(x=>!x[0].startsWith('“')).map(([l,f])=><button key={l} className="gx-chip" onClick={f} aria-label={'Remove filter '+l}>{l} <span aria-hidden="true">×</span></button>)}
   {mode==='all'&&cat!=='book'&&hints.length>0&&<div className="gx-ideas" role="group" aria-label={q?'Related searches':'Ideas to search'}><span>{q?'Go further':'Try'}</span>{hints.map(h=><button key={h} onClick={()=>search(q?q+' '+h:h)} title={'Search '+(q?q+' '+h:h)}>{h}</button>)}</div>}
   {mode==='all'&&q&&!(done&&canvasItems.length<24)&&<div className="gx-else"><span>Also on</span>{ELSE.map(([l,u])=><a key={l} href={u+encodeURIComponent(q)} target="_blank" rel="noreferrer noopener" title={'Search “'+q+'” on '+l+', in a new tab. Those pictures belong to their makers.'}>{l}</a>)}{wantKeys&&<button onClick={connect} title="Add a free key to bring millions of modern photos into this wall">+ Unsplash</button>}</div>}
   {mode==='all'&&!q&&<button className="gx-mix" onClick={()=>setSeed(newSeed())} title="Start again with different pictures">{ico('M3 6h3l8 8h3M3 14h3l2-2M12 8l2-2h3M15 4l2 2-2 2M15 12l2 2-2 2')}Shuffle</button>}
   {mode==='all'&&<details className="gx-about"><summary>Details</summary><ul><li><b>{an.uniq.length}</b> different pictures so far{an.exact>0&&<> ({an.exact} exact cop{an.exact===1?'y':'ies'} left out)</>}</li><li>No picture is shown twice. More load as you move{done?', but this search has no more':''}.</li>{an.near>0&&<li><b>{an.near}</b> look-alike{an.near===1?'':'s'} (same maker and title) wait until everything else is shown.</li>}<li>The same picture under two different titles can still slip through.</li><li><b>{savedAll.length}</b> saved by you</li>{bad.size>0&&<li><b>{bad.size}</b> picture{bad.size===1?'':'s'} could not be loaded and {bad.size===1?'is':'are'} hidden</li>}{(style||ind||colour||era)&&<li>Colour, era and style add words to the search, so results are approximate.</li>}</ul></details>}
   <a className="gx-link" href="#/collections">Collections →</a></div>
  {toast&&<div className="gx-toast" role="status">{toast}</div>}
  <div className="gx-body" ref={scrollRef} style={layout==='canvas'?{overflow:'hidden'}:undefined}>
   {layout==='canvas'?<GalleryCanvas items={cCards} wallKey={mode+'|'+key} ranked={!!q} few={stalled?<><b>{err}</b><button className="n9-btn" onClick={retry}>Try again</button></>:mode==='all'&&q&&done&&canvasItems.length<24?<><b>{canvasItems.length?`Only ${canvasItems.length} result${canvasItems.length===1?'':'s'} for “${q}” in the free collections.`:`Nothing for “${q}” in the free collections.`}</b><span>{q.trim().includes(' ')?'Try one word less, or look for it here:':'Look for it here:'}</span><span className="gx-else">{ELSE.map(([l,u])=><a key={l} href={u+encodeURIComponent(q)} target="_blank" rel="noreferrer noopener">{l}</a>)}{wantKeys&&<button onClick={connect}>Add Unsplash photos (free key)</button>}</span></>:undefined} busy={mode==='all'&&busy} done={mode!=='all'||done||stalled} note={emptyMsg} arrange={tool==='arrange'} apiRef={apiRef} onZoom={setZoom} savedIds={savedIds} onBad={onBad} onOpen={c=>setSel(canvasItems.find(x=>x.id===c.id)||null)} onSave={c=>{const f=canvasItems.find(x=>x.id===c.id);if(f)save(f)}} onMore={()=>{if(mode==='all')next(true)}}/>:
   <div className="gx-flow"><div ref={box} className={layout==='list'?'':'mas'} style={layout==='list'?{display:'grid',gap:10}:undefined}>
    {layout==='list'?shown.map(c=><Tile key={c.id} c={c}/>):cols.map((col,i)=><div key={i}>{(mode==='all'?col:col.filter(x=>shown.some(y=>y.id===x.id))).map(c=><Tile key={c.id} c={c}/>)}</div>)}</div>
    {mode!=='all'&&!shown.length&&<div className="card"><b>{emptyMsg}</b></div>}
    {mode==='all'&&!items.length&&busy&&<p className="note">Loading references…</p>}
    {mode==='all'&&!items.length&&!busy&&!err&&<div className="card"><b>Nothing matched.</b><p className="note">Try a broader word, another topic, or Clear filters.</p></div>}
    {err&&<div className="card" role="alert" style={{marginTop:12}}><b>{err}</b><div className="row" style={{marginTop:8}}><button className="chip" onClick={retry}>Retry</button></div></div>}
    <div ref={sentinel} style={{height:1}}/>
    <div style={{textAlign:'center',padding:'18px 0 40px'}}>{mode!=='all'?null:done?<span className="note">That is everything for this search ({an.uniq.length} unique).</span>:<button className="chip" onClick={()=>next()} disabled={busy}>{busy?'Loading…':'Load more'}</button>}</div></div>}
  </div>
  {fo&&<>{!wide&&<div className="gx-scrim" onClick={()=>setFo(false)} aria-hidden="true"/>}<aside id="gx-fp" className={'gx-fp'+(wide?'':' sheet')} role="dialog" aria-label="Gallery filters">
   <div className="gx-fph"><h2 className="gx-fl">Gallery filters{nAct>0&&<span className="gx-n">{nAct}</span>}</h2><button className="gx-fpx" onClick={()=>setFo(false)} aria-label="Close filters" autoFocus><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg></button></div>
   <p className="gx-note">These filters change which references load. They do not change the app navigation.</p>
   <div className="gx-fgs">
    <Fg id="topic" title="Topic" active={cat!=='all'&&TOPICS.includes(cat)} reset={()=>setCat('all')}><Opt on={cat==='all'} set={()=>setCat('all')}>Everything</Opt>{TOPICS.map(t=><Opt key={t} on={cat===t} set={()=>setCat(t)}>{lab(t)}</Opt>)}</Fg>
    <Fg id="medium" title="Medium" active={MEDIUM.includes(cat)||!!orient} reset={()=>{if(MEDIUM.includes(cat))setCat('all');setOrient('')}}>{MEDIUM.map(t=><Opt key={t} on={cat===t} set={()=>setCat(t)}>{lab(t)}</Opt>)}<p className="gx-sub">Shape</p>{([['','Any'],['tall','Portrait'],['wide','Landscape'],['square','Square']] as [string,string][]).map(([v,l])=><Opt key={v} on={orient===v} dis={book} set={()=>setOrient(v)}>{l}</Opt>)}<p className="gx-note">Topic and Medium both choose the category, so one at a time.</p></Fg>
    <Fg id="colour" title="Colour" active={!!colour} reset={()=>setColour('')}>{COLOURS.filter(c=>c[0]).map(([v,l])=><Opt key={v} on={colour===v} set={()=>setColour(colour===v?'':v)}><i className="gx-sw" style={{background:({red:'#D93A2B',orange:'#F2661C',yellow:'#F2C81E',green:'#3FA35B',blue:'#2A5BD7',purple:'#7B4FC9',pink:'#E96B9A',black:'#171513',white:'#FFFDF9'} as any)[v]||'#999'}}/>{l}</Opt>)}</Fg>
    <Fg id="era" title="Era" active={!!era} reset={()=>setEra('')}>{ERAS.map(([v,l])=><Opt key={v} on={era===v} dis={book} set={()=>setEra(era===v?'':v)}>{l}</Opt>)}<p className="gx-note">Sources do not date images by era, so this adds the word to the search.</p></Fg>
    <Fg id="source" title="Source" active={src!=='mix'||!!use} reset={()=>{setSrc('mix');setUse('')}}>{SRCS.map(([v,l])=><Opt key={v} on={src===v} dis={book} set={()=>setSrc(v)}>{l}</Opt>)}<p className="gx-sub">Licence use</p>{([['','Any open licence'],['commercial','Commercial use OK'],['modification','Can be modified']] as [string,string][]).map(([v,l])=><Opt key={v} on={use===v} dis={book||src==='px'||src==='un'} set={()=>setUse(v)}>{l}</Opt>)}<p className="gx-note">Pexels and Unsplash need a free key, set under Connect below.</p></Fg>
   </div>
   <details className="gx-keys" ref={keysRef}><summary>Connect Pexels or Unsplash</summary><p className="gx-note">Free keys, kept in this browser only and sent only to that service. Untested in AMELIO because no keys were available when it was built.</p>
    <label className="f">Pexels key<input className="in" type="password" autoComplete="off" value={keys.pexels||''} onChange={e=>{const k={...keys,pexels:e.target.value.trim()};setKeys(k);localStorage.setItem(KKEY,JSON.stringify(k))}}/></label>
    <label className="f">Unsplash access key<input className="in" type="password" autoComplete="off" value={keys.unsplash||''} onChange={e=>{const k={...keys,unsplash:e.target.value.trim()};setKeys(k);localStorage.setItem(KKEY,JSON.stringify(k))}}/></label></details>
   <button className="gx-clear" onClick={clearAll} title="Clears filters and search only. Saved references and collections are kept.">{ico('M5 5.5A7 7 0 1 1 3.5 11M5 2v4h4')}Clear filters</button></aside></>}
  {sel&&<RefViewer c={withTopic(sel)} pos={idx+1} total={navList.length} onClose={()=>setSel(null)} onStep={step} boards={Object.keys(boards)} savedIn={savedIn} onSave={b=>save(sel,b)} related={related.map(withTopic)} onOpenRelated={x=>setSel(an.uniq.find(c=>c.id===x.id)||null)} flash={flash} tools={TOOLS[sel.cat]||TOOLS.all} onMoreLike={()=>{const w=sel.title.split(/\s+/).slice(0,2).join(' ');setSel(null);setQIn(w);setQ(w)}}/>}
 </div>}
