import {useCols} from '../lib/collections';import {keep} from '../lib/ls';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {loadPages,thumb,Page} from '../lib/data';import GalleryCanvas,{CanvasApi} from '../components/GalleryCanvas';import RefViewer from '../components/RefViewer';import {Found,imageSources,blend,getJson,pausedUntil} from '../lib/openSources';import '../gallery.css';
// Discover: an infinite, filterable visual gallery. Two honest sources: AMELIO's own 405 book pages (local, no network)
// and Openverse (openly licensed images, live, anonymous). Nothing is bundled or copied; boards keep link + credit only.
type Card={id:string;src:'book'|'openverse'|'wikimedia'|'museum'|'pexels'|'unsplash';cat:string;title:string;creator:string;license:string;licenseUrl:string;source:string;thumb:string;full?:string;ratio:number;href?:string;at?:number;tags?:string[];desc?:string};
const LIC:Record<string,string>={by:'CC BY','by-sa':'CC BY-SA','by-nd':'CC BY-ND','by-nc':'CC BY-NC','by-nc-sa':'CC BY-NC-SA','by-nc-nd':'CC BY-NC-ND',cc0:'CC0',pdm:'Public domain'};
const CATS:[string,string,string,string][]=[ // id, label, openverse query, openverse category
 ['all','Everything','design inspiration',''],['book','AMELIO book pages','',''],['posters','Posters','poster design',''],['branding','Branding & logos','logo branding identity',''],['type','Typography','typography lettering',''],
 ['ui','App & web UI','user interface screen design',''],['photo','Photography','photography','photograph'],['illus','Illustration','illustration','illustration,digitized_artwork'],['texture','Textures & patterns','texture pattern',''],
 ['arch','Architecture & interiors','architecture interior',''],['3d','3D & spatial','3d render',''],['pack','Packaging','packaging design',''],['editorial','Editorial & magazine','magazine editorial layout','']];
const TOOLS:Record<string,[string,string][]>={posters:[['/poster','Poster & social studio']],branding:[['/logo','Logo lab']],type:[['/typography','Typography foundry']],ui:[['/uibuilder','UI / UX builder']],photo:[['/image','Image studio']],illus:[['/image','Image studio']],texture:[['/colour','Colour lab'],['/image','Image studio']],arch:[['/image','Image studio']],'3d':[['/shape','Shape lab']],pack:[['/poster','Poster & social studio']],editorial:[['/poster','Poster & social studio'],['/typography','Typography foundry']],all:[['/effects','Effects lab']],book:[['/effects','Effects lab']]};
// Topics: the clusters on the canvas. Categories that came from a topic search are reliable; for everything else the topic is read from the title and tags,
// and a record that matches nothing is marked "Needs classification" (kept in Grid, List and search, left out of the curated canvas).
export const TOPICS_ORDER:[string,string][]=[['type','Typography & lettering'],['brand','Branding & identity'],['poster','Posters & editorial'],['arch','Architecture & materials'],['ui','UI & digital'],['making','Image-making, pattern & texture'],['motion','Motion & 3D'],['principles','AMELIO design principles'],['review','Needs classification']];
const CAT2T:Record<string,string>={posters:'poster',branding:'brand',type:'type',ui:'ui',texture:'making',photo:'making',illus:'making',arch:'arch','3d':'motion',pack:'brand',editorial:'poster'};
const TXT:[string,RegExp][]=[['type',/typ(e|o)|font|letter|serif|glyph|calligra/i],['brand',/logo|brand|identity|packag|stationery|monogram/i],['poster',/poster|magazine|editorial|book cover|print|flyer|layout/i],['arch',/architect|facade|building|interior|concrete|brick|stair|column|colonnade/i],['ui',/\bui\b|interface|screen|app\b|website|dashboard|web design|icon/i],['making',/textile|pattern|texture|photograph|illustrat|paint|print(ing)?\b|weav|fabric|ornament/i],['motion',/3d|render|motion|animation|abstract|shader/i]];
const BKT:[string,RegExp][]=[['brand',/brand|logo|identity/i],['type',/typ|font|letter|serif/i],['poster',/poster|print|editorial|layout|book/i],['ui',/\bui\b|interface|web|site|hero|screen|app/i],['making',/colou?r|palette|gradient|pattern|texture|photo/i],['motion',/motion|anim|3d|effect|spatial|shader/i]];
const topicOf=(c:{src:string;cat:string;title:string;tags?:string[]}):string=>{
 if(c.src==='book')return BKT.find(b=>b[1].test(c.title))?.[0]||'principles';
 if(CAT2T[c.cat])return CAT2T[c.cat];const h=c.title+' '+(c.tags||[]).join(' ');return TXT.find(t=>t[1].test(h))?.[0]||'review'};
const weak=(c:Card)=>c.src!=='book'&&(!c.title||/^(untitled|photo \d+|img[_\s-]?\d+|dsc[_\s-]?\d+|image\b)/i.test(c.title)||/^unknown/i.test(c.creator)||!c.license);
// Exact duplicates share an original image or a landing page. Near-duplicates (same creator, same title stem and shape) are collapsed to one representative on the canvas.
const canonU=(u:string)=>{try{const x=new URL(u,location.href);return(x.hostname+x.pathname).replace('/thumb/','/').replace(/\/\d+px-[^/]+$/,'').toLowerCase()}catch{return u}};
const stem=(t:string)=>t.toLowerCase().replace(/[\d#_\-.()]+/g,' ').replace(/\s+/g,' ').trim().split(' ').slice(0,4).join(' ');
export function analyse(items:Card[]){
 const keyOwner=new Map<string,string>();const uniq:Card[]=[];let exact=0;
 for(const c of items){const ks=c.src==='book'?[c.id]:[c.full?canonU(c.full):'',c.source?canonU(c.source):''].filter(Boolean);const hit=ks.find(k=>keyOwner.has(k));if(hit){exact++;continue}ks.forEach(k=>keyOwner.set(k,c.id));uniq.push(c)}
 const grp=new Map<string,string>();const near=new Set<string>();let nearGroups=0;const seenG=new Map<string,number>();
 for(const c of uniq){if(c.src==='book'||/^unknown/i.test(c.creator))continue;const g=c.src+'|'+c.creator.toLowerCase()+'|'+stem(c.title)+'|'+Math.round(c.ratio*8);if(grp.has(g)){near.add(c.id);if(seenG.get(g)===1){nearGroups++;seenG.set(g,2)}}else{grp.set(g,c.id);seenG.set(g,1)}}
 const perCreator=new Map<string,number>();const curated:Card[]=[];const review:Card[]=[];
 for(const c of uniq){const t=topicOf(c);if(weak(c)||t==='review'){review.push(c);continue}if(near.has(c.id))continue;
  if(c.src!=='book'){const k=t+'|'+c.src+'|'+c.creator.toLowerCase();const n=perCreator.get(k)||0;if(n>=2)continue;perCreator.set(k,n+1)}curated.push(c)}
 return{uniq,exact,near:near.size,nearGroups,curated,review}}
const PKEY='atlas.discover';
const strip=(h:string)=>(new DOMParser().parseFromString(h||'','text/html').body.textContent||'').trim();
async function openverse(q:string,cat:string,orient:string,use:string,page:number,tag:string):Promise<Card[]>{
 const p=new URLSearchParams({q,page:String(page),page_size:'20',mature:'false'});if(cat)p.set('category',cat);if(orient)p.set('aspect_ratio',orient);if(use)p.set('license_type',use);
 const j=await getJson('openverse','Openverse','https://api.openverse.org/v1/images/?'+p);return(j.results||[]).map((x:any):Card=>({id:'ov:'+x.id,src:'openverse',cat:tag,title:strip(x.title)||'Untitled',creator:x.creator||'Unknown creator',license:(LIC[x.license]||String(x.license).toUpperCase())+(x.license_version&&x.license!=='cc0'&&x.license!=='pdm'?' '+x.license_version:''),licenseUrl:x.license_url||'',source:x.foreign_landing_url||x.url,thumb:x.thumbnail||x.url,full:x.url,tags:(x.tags||[]).map((t:any)=>String(t.name||'')).filter(Boolean).slice(0,8),ratio:x.width&&x.height?Math.min(2.4,Math.max(.4,x.width/x.height)):1}))}
async function wikimedia(q:string,off:number,use:string,tag:string):Promise<{cards:Card[];raw:number}>{
 const p=new URLSearchParams({action:'query',generator:'search',gsrnamespace:'6',gsrsearch:q+' filetype:bitmap',gsrlimit:'20',gsroffset:String(off),prop:'imageinfo',iiprop:'url|size|extmetadata',iiurlwidth:'480',format:'json',origin:'*'});
 const r=await fetch('https://commons.wikimedia.org/w/api.php?'+p);if(!r.ok)throw new Error('Wikimedia Commons returned HTTP '+r.status+'.');
 const j=await r.json();const pg:any[]=Object.values(j.query?.pages||{}).sort((a:any,b:any)=>a.index-b.index);
 const cards=pg.filter(x=>x.imageinfo?.[0]).map((x):Card=>{const i=x.imageinfo[0],m=i.extmetadata||{};const lic=strip(m.LicenseShortName?.value)||'See file page';
  return{id:'wm:'+x.pageid,src:'wikimedia',cat:tag,title:String(x.title).replace(/^File:/,'').replace(/\.[a-z0-9]+$/i,''),creator:(strip(m.Artist?.value)||'Unknown creator').slice(0,80),license:lic,licenseUrl:m.LicenseUrl?.value||'',source:i.descriptionurl,thumb:i.thumburl||i.url,full:i.url,desc:strip(m.ImageDescription?.value).slice(0,240)||undefined,ratio:i.width&&i.height?Math.min(2.4,Math.max(.4,i.width/i.height)):1}});
 const ok=cards.filter(c=>use==='commercial'?!/NC/i.test(c.license):use==='modification'?!/ND/i.test(c.license):true);
 return{cards:ok,raw:pg.length}}
// Museums and Openverse through the shared search engine. One of them being limited never empties the gallery.
const asCard=(f:Found,tag:string):Card=>({id:f.id.replace(/^wc:/,'wm:'),src:f.kind==='Commons'?'wikimedia':f.kind==='Openverse'?'openverse':'museum',cat:tag,title:f.title,creator:f.creator,license:f.license,licenseUrl:f.licenseUrl,source:f.source,thumb:f.thumb,full:f.full,desc:f.desc,tags:f.tags,ratio:f.w&&f.h?Math.min(2.4,Math.max(.4,f.w/f.h)):1});
async function museums(q:string,page:number,use:string,tag:string):Promise<Card[]>{const r=await Promise.allSettled(imageSources().filter(s=>['cleveland','wellcome'].includes(s.id)).map(s=>s.find(q,page)));if(r.every(x=>x.status==='rejected'))throw (r[0] as PromiseRejectedResult).reason;
 return blend(q,r.flatMap(x=>x.status==='fulfilled'?[x.value.items]:[])).filter(f=>use==='commercial'?!/NC/.test(f.license):use==='modification'?!/ND/.test(f.license):true).map(f=>asCard(f,tag))}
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
const SRCS:[string,string][]=[['mix','Open mix (all free sources)'],['ov','Openverse only'],['wm','Wikimedia Commons only'],['mu','Museums (Cleveland, Wellcome)'],['px','Pexels (needs free key)'],['un','Unsplash (needs free key)']];
const COLOURS:[string,string,string,string][]=[['','Any colour','',''],['red','Red','red','red'],['orange','Orange','orange','orange'],['yellow','Yellow','yellow','yellow'],['green','Green','green','green'],['blue','Blue','blue','blue'],['purple','Purple','violet','purple'],['pink','Pink','pink','magenta'],['black','Black','black','black'],['white','White','white','white']];
const ERAS:[string,string][]=[['mid-century','Mid-century'],['modernist','Modernist'],['art deco','Art Deco'],['victorian','Victorian'],['1990s','1990s'],['contemporary','Contemporary']];
const STYLES=['minimal','brutalist','retro','vintage','swiss','risograph','grainy','gradient','geometric','hand-drawn','maximalist','monochrome'];
const INDUSTRIES=['food','fashion','technology','music','sport','travel','health','finance','education','architecture','beauty','automotive'];
const SKEY='atlas.discover.session';
// 'Everything' is not one vague search: it rotates through design topics so the canvas gets varied, relevant references. Ids match the category tags above.
const TOPICQ:[string,string,string][]=[['type','typography lettering poster','typeface specimen'],['branding','logo identity branding','logo design identity'],['arch','architecture facade detail','brutalist architecture facade'],['texture','textile pattern','textile pattern ornament'],['posters','graphic design poster','graphic design poster typography'],['ui','user interface design screen','website design screenshot'],['3d','3d render abstract','3D rendering abstract']];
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
 const[sel,setSel]=useState<Card|null>(null);const[boards,setBoards]=useCols();const[toast,setToast]=useState('');const[width,setWidth]=useState(1000);
 const cur=useRef<any>({ov:1,wm:0,px:1,un:1,bk:0,tp:0,key:''});const seen=useRef(new Set<string>());const tok=useRef(0);const loading=useRef(false);const errRef=useRef(false);const off=useRef(new Set<string>());const snap=useRef<any>({});const sy=useRef(0);const pages=useRef<Page[]|null>(null);const box=useRef<HTMLDivElement>(null);const sentinel=useRef<HTMLDivElement>(null);
snap.current={cat,src,qIn,q,orient,use,colour,style,ind,era,items:items.slice(0,400),cur:cur.current,done};
 const an=useMemo(()=>analyse(items),[items]);const[bad,setBad2]=useState<Set<string>>(()=>new Set());const onBad=useCallback((id:string)=>setBad2(b=>b.has(id)?b:new Set(b).add(id)),[]);
 useEffect(()=>{const el=scrollRef.current;const f=()=>{sy.current=el?.scrollTop||0};el?.addEventListener('scroll',f,{passive:true});return()=>{el?.removeEventListener('scroll',f);try{sessionStorage.setItem(SKEY,JSON.stringify({...snap.current,scroll:sy.current}))}catch{}}},[]);
 useEffect(()=>{keep(PKEY,{cat,layout})},[cat,layout]);
 useEffect(()=>{const el=box.current;if(!el)return;const ro=new ResizeObserver(()=>setWidth(el.clientWidth));ro.observe(el);setWidth(el.clientWidth);return()=>ro.disconnect()},[layout]);
 const col=COLOURS.find(x=>x[0]===colour)||COLOURS[0];const key=[cat,q,orient,use,src,colour,style,ind,era].join('|');
 const next=useCallback(async(auto=false)=>{
  if(loading.current||done||(auto&&errRef.current))return;loading.current=true;setBusy(true);setErr('');const t=tok.current;const c=CATS.find(x=>x[0]===cat)!;let add:Card[]=[];let finished=false;let msg='';
  try{
   const wantBook=cat==='book'||cat==='all';let bookDone=!wantBook;
   if(wantBook){
    if(!pages.current)pages.current=await loadPages();
    const needle=[q,cat==='book'?style:'',cat==='book'?ind:''].filter(Boolean).join(' ').toLowerCase().split(/\s+/).filter(Boolean);let list=shuffle((pages.current as Page[]).filter(p=>{const h=(p.title+' '+p.section+' '+p.partName+' '+p.excerpt).toLowerCase();return needle.every(w=>h.includes(w))}));
    const n=cat==='book'?BATCH:(cur.current.bk===0?14:6);const sl=list.slice(cur.current.bk,cur.current.bk+n);cur.current.bk+=n;
    add.push(...sl.map((p):Card=>({id:'bk:'+p.pdfPage,src:'book',cat:'book',title:p.title,creator:'AMELIO Design Encyclopedia',license:'Own work',licenseUrl:'',source:'#/book/'+p.pdfPage,thumb:thumb(p.pdfPage),ratio:210/297,href:'/book/'+p.pdfPage})));
    bookDone=cur.current.bk>=list.length}
   const topicMode=cat==='all'&&!q&&!style&&!ind&&!era&&!colour&&(src==='mix'||src==='ov');const act=cat==='book'?[]:(topicMode?['ov']:src==='mix'?[...(pausedUntil('openverse')?[]:['ov']),'wm','mu']:[src]);const errs:string[]=[];
   const words=[q||c[2],style,ind,era,(src==='px'||src==='un')?'':col[2]].filter(Boolean).join(' ');
   for(const sname of act){if(off.current.has(sname))continue;
    try{let r:Card[]=[];
     if(sname==='ov'&&topicMode){const n=cur.current.tp===0?4:2;const jobs:Promise<Card[]>[]=[];for(let i=0;i<n;i++){const idx=cur.current.tp++;if(idx>=TOPICQ.length*3)break;const t=TOPICQ[idx%TOPICQ.length];const pg=Math.floor(idx/TOPICQ.length)+1;// Openverse's anonymous allowance is small. When it refuses, the same topic is searched on Wikimedia Commons instead.
       jobs.push(openverse(t[1],'',orient,use,pg,t[0]).catch(async e=>{try{return(await wikimedia(t[2],(pg-1)*20,use,t[0])).cards}catch{throw e}}))}
      if(!jobs.length)off.current.add('ov');else{(await Promise.allSettled(jobs)).forEach(x=>{if(x.status==='fulfilled')r.push(...x.value);else errs.push((x.reason as Error)?.message||'Openverse error')})}}
     else if(sname==='ov')r=await openverse(words,c[3],orient,use,cur.current.ov++,cat);
     else if(sname==='wm'){const w=await wikimedia(words,cur.current.wm,use,cat);cur.current.wm+=20;r=w.cards;if(!w.raw)off.current.add('wm')}
     else if(sname==='mu')r=await museums(words,cur.current.mu=(cur.current.mu||0)+1,use,cat);
     else if(sname==='px')r=await pexels(words,keys.pexels,orient,col[2],cur.current.px++,cat);
     else r=await unsplash(words,keys.unsplash,orient,col[3],cur.current.un++,cat);
     add.push(...r);if(!r.length&&sname!=='wm'&&!(sname==='ov'&&topicMode))off.current.add(sname)}
    catch(e:any){errs.push(e.message);off.current.add(sname)}}
   if(errs.length)msg=errs.join(' ');
   finished=(cat==='book'&&bookDone)||(cat!=='book'&&cat!=='all'&&act.every(x=>off.current.has(x))&&!errs.length)||(cat==='all'&&bookDone&&act.every(x=>off.current.has(x))&&!errs.length);
   if(msg&&!add.length&&cat!=='all')throw new Error(msg);
  }catch(e:any){if(t===tok.current)setErr(e.message||'Could not load more.');errRef.current=true}
  if(t!==tok.current){loading.current=false;return}
  const fresh=add.filter(x=>!seen.current.has(x.id));fresh.forEach(x=>seen.current.add(x.id));
  setItems(a=>[...a,...fresh]);if(finished)setDone(true);if(msg)setErr(msg);errRef.current=!!msg&&!fresh.length;setBusy(false);loading.current=false;
 },[cat,q,orient,use,done,src,colour,style,ind,era,keys]);
 // reset when the query changes. A saved visit is only resumed if it had results (or had finished); one left before the first batch arrived keeps its filters and loads again.
 useEffect(()=>{const r=rs.current;rs.current=null;if(r&&(r.items?.length||r.done)){cur.current=r.cur||cur.current;seen.current=new Set((r.items||[]).map((x:Card)=>x.id));setTimeout(()=>scrollRef.current?.scrollTo(0,r.scroll||0),60);setTimeout(()=>scrollRef.current?.scrollTo(0,r.scroll||0),400);return}
  tok.current++;errRef.current=false;off.current=new Set();cur.current={ov:1,wm:0,px:1,un:1,bk:0,tp:0,key};seen.current=new Set();loading.current=false;setItems([]);setDone(false);setErr('');setBusy(false);setTimeout(()=>{next()},0)},[key]);
 // infinite scroll: observe a sentinel near the end
 useEffect(()=>{const el=sentinel.current;if(!el||layout==='canvas')return;const io=new IntersectionObserver(es=>{if(es[0].isIntersecting&&!loading.current&&items.length)next(true)},{root:scrollRef.current,rootMargin:'900px 0px'});io.observe(el);return()=>io.disconnect()},[next,items.length,layout]);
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
 // The canvas shows a curated neighbourhood: unique, classified, attributed references with a variety cap. Everything else stays in Grid, Feed and List.
 const canvasItems=useMemo(()=>mode==='all'?(q?[...an.curated,...an.review.filter(x=>!weak(x))]:an.curated).filter(x=>!bad.has(x.id)):shown.filter(x=>!bad.has(x.id)),[mode,an,bad,shown,q]);
 const navList=layout==='canvas'?canvasItems:shown;const tl=(id:string)=>TOPICS_ORDER.find(t=>t[0]===id)?.[1]||'';
 const withTopic=(c:Card):Card&{topic:string;topicLabel:string}=>{const t=topicOf(c);return{...c,topic:t,topicLabel:t==='review'?'More matches':tl(t)}};
 const idx=sel?navList.findIndex(x=>x.id===sel.id):-1;const step=(d:number)=>{if(!navList.length)return;const n=navList[((idx<0?0:idx)+d+navList.length)%navList.length];if(n)setSel(n)};
 const clearAll=()=>{setCat('all');setQ('');setQIn('');setOrient('');setUse('');setSrc('mix');setColour('');setStyle('');setInd('');setEra('');setMode('all')};
 const nAct=(cat!=='all'?1:0)+(colour?1:0)+(era?1:0)+(src!=='mix'?1:0)+(orient?1:0)+(use?1:0)+(style?1:0)+(ind?1:0)+(q?1:0);
 const Tile=({c}:{c:Card})=>{const[bad,setBad]=useState(0);const[ok,setOk]=useState(false);
  return <figure className={'pin'+(layout==='grid'?' sq':'')+(layout==='list'?' row':'')} style={{margin:0}}>
   <button className="open" onClick={()=>setSel(c)} aria-label={'Open '+c.title} style={layout==='masonry'?{aspectRatio:String(c.ratio)}:undefined}>
    {bad>0&&!ok?<span style={{display:'grid',placeItems:'center',height:'100%',minHeight:90,fontSize:12}} role="alert">Image failed · <span className="chip" onClick={e=>{e.stopPropagation();setBad(0)}}>Retry</span></span>:<img key={bad} src={c.thumb} alt="" loading="lazy" onLoad={()=>setOk(true)} onError={()=>setBad(b=>b+1)} style={{opacity:ok?1:.01,transition:'opacity .3s'}}/>}
   </button>
   <button className="chip sv" onClick={()=>save(c)} aria-label={'Save '+c.title+' to Moodboard'}>Save</button>
   <figcaption className="cap"><b title={c.title}>{c.title}</b><span>{c.creator} · {c.license}</span></figcaption></figure>};

 const total=shown.length;const TOPICS=['posters','branding','type','ui','texture','arch','pack','editorial'];const MEDIUM=['book','photo','illus','3d'];
 const lab=(id:string)=>CATS.find(x=>x[0]===id)![1];
 const Fg=({id,title,active,reset,children}:{id:string;title:string;active:boolean;reset:()=>void;children:any})=>{const o=!!openG[id];return <div className="gx-fg"><button className="gx-fh" aria-expanded={o} aria-controls={'fg-'+id} onClick={()=>setOpenG(g=>({...g,[id]:!g[id]}))}><span>{title}</span>{active&&<i className="gx-dot" aria-label="has an active choice"/>}<b aria-hidden="true">{o?'−':'+'}</b></button>
  {o&&<div id={'fg-'+id} className="gx-fb">{children}{active&&<button className="gx-reset" onClick={reset}>Reset {title.toLowerCase()}</button>}</div>}</div>};
 const Opt=({on,set,children,dis}:{on:boolean;set:()=>void;children:any;dis?:boolean})=><button className={'gx-o'+(on?' on':'')} aria-pressed={on} disabled={dis} onClick={set}>{children}</button>;
 const book=cat==='book';
 const acts:[string,()=>void][]=[...(cat!=='all'?[[lab(cat),()=>setCat('all')] as [string,()=>void]]:[]),...(colour?[[COLOURS.find(x=>x[0]===colour)![1],()=>setColour('')] as [string,()=>void]]:[]),...(era?[[ERAS.find(x=>x[0]===era)![1],()=>setEra('')] as [string,()=>void]]:[]),...(src!=='mix'?[[SRCS.find(x=>x[0]===src)![1].replace(/ \(.*\)/,''),()=>setSrc('mix')] as [string,()=>void]]:[]),...(orient?[[orient==='tall'?'Portrait':orient==='wide'?'Landscape':'Square',()=>setOrient('')] as [string,()=>void]]:[]),...(use?[[use==='commercial'?'Commercial use':'Can be modified',()=>setUse('')] as [string,()=>void]]:[]),...(q?[['“'+q+'”',()=>{setQ('');setQIn('')}] as [string,()=>void]]:[])];
 const emptyMsg=mode==='saved'?'You have not saved anything yet. Press the bookmark on any reference and it will appear here.':mode==='recent'?'Nothing saved recently. References you save will show up here, newest first.':err||'Nothing matched. Try another topic or clear the filters.';
 const cCards=useMemo(()=>canvasItems.map(c=>({...c,topic:topicOf(c),meta:c.src==='book'?'AMELIO book page · Own work':c.creator+' · '+c.license})),[canvasItems]);
 const related=sel?an.uniq.filter(x=>x.id!==sel.id&&topicOf(x)===topicOf(sel)&&x.src!=='book'===(sel.src!=='book')).slice(0,5):[];
 const savedIn=sel?Object.entries(boards).filter(([,l])=>(l as any[]).some(x=>x.id===sel.id)).map(([k])=>k):[];
 const ico=(d:string)=><svg viewBox="0 0 20 20" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
 return <div className="gx">
  <div className="gx-bar" role="toolbar" aria-label="Gallery tools">
   <button className={'gx-ft'+(fo?' on':'')} onClick={()=>setFo(o=>!o)} aria-expanded={fo} aria-controls="gx-fp" title="Open or close the Gallery filters">{ico('M3 5h14M6 10h8M8.5 15h3')}Filters{nAct>0&&<span className="gx-n">{nAct}</span>}</button>
   <form className="gx-search" role="search" aria-label="Search references" onSubmit={e=>{e.preventDefault();setMode('all');setQ(qIn.trim())}}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
    <input ref={searchRef} type="search" value={qIn} onChange={e=>setQIn(e.target.value)} placeholder="Search references…" aria-label="Search references in the Gallery"/><kbd title="Press / to search references">/</kbd></form>
   <div className="gx-grp gx-tabs" role="group" aria-label="Which references to show">{([['all','All'],['saved','Saved'],['recent','Recent']] as const).map(([m,l])=><button key={m} className={mode===m?'on':''} aria-pressed={mode===m} onClick={()=>setMode(m)}>{l}{m==='saved'&&savedAll.length>0&&<span className="gx-tn">{savedAll.length}</span>}</button>)}</div>
   <div className="gx-grp" role="group" aria-label="Canvas tool"><button className={tool==='pan'?'on':''} aria-pressed={tool==='pan'} onClick={()=>setTool('pan')} title="Hand: drag the canvas to pan" aria-label="Hand tool: pan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V5a1.5 1.5 0 013 0v5m0 0V4a1.5 1.5 0 013 0v7m0-3a1.5 1.5 0 013 0v6c0 4-2.5 6-6 6s-5-1.5-7-5l-1.5-3a1.5 1.5 0 012.4-1.6L9 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
    <button className={tool==='arrange'?'on':''} aria-pressed={tool==='arrange'} onClick={()=>setTool('arrange')} title="Arrange: drag a card to move it (empty space still pans)" aria-label="Arrange tool: move cards"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></button></div>
   <div className="gx-grp gx-z" role="group" aria-label="Zoom"><button onClick={()=>apiRef.current?.zoomOut()} disabled={layout!=='canvas'} aria-label="Zoom out" title="Zoom out">−</button><output aria-live="off">{layout==='canvas'?zoom+'%':'—'}</output><button onClick={()=>apiRef.current?.zoomIn()} disabled={layout!=='canvas'} aria-label="Zoom in" title="Zoom in">+</button></div>
   <button className="gx-sq" onClick={()=>apiRef.current?.fit()} disabled={layout!=='canvas'} aria-label="Fit all loaded references to the screen" title="Fit all">{ico('M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4')}</button>
   <button className="gx-sq gx-rs" onClick={()=>apiRef.current?.reset()} disabled={layout!=='canvas'} aria-label="Reset to the starting view" title="Reset the view">Reset</button>
   <div className="gx-grp gx-view" role="group" aria-label="Layout">{(['canvas','grid','masonry','list'] as const).map(l=><button key={l} className={layout===l?'on':''} aria-pressed={layout===l} onClick={()=>setLayout(l)}>{l==='canvas'?'Canvas':l==='masonry'?'Feed':l==='grid'?'Grid':'List'}</button>)}</div></div>
  <div className="gx-act" aria-live="polite"><span className="gx-count">{mode==='saved'?'Saved':mode==='recent'?'Recently added':'References'} · {mode==='all'?an.uniq.length+' unique'+(!done&&an.uniq.length?'+':''):shown.length}{mode==='all'&&layout==='canvas'?' · '+cCards.length+' on canvas':''}</span>{acts.map(([l,f])=><button key={l} className="gx-chip" onClick={f} aria-label={'Remove filter '+l}>{l} <span aria-hidden="true">×</span></button>)}
   {mode==='all'&&<details className="gx-about"><summary>About these counts</summary><ul><li><b>{items.length}</b> records loaded</li><li><b>{an.uniq.length}</b> unique visual assets{an.exact>0&&<> ({an.exact} exact duplicate{an.exact===1?'':'s'} hidden)</>}</li><li><b>{cCards.length}</b> shown on the canvas. {an.near} near-duplicate{an.near===1?'':'s'} (same creator and title) and {an.review.length} record{an.review.length===1?'':'s'} needing classification stay in Grid, Feed and List.</li><li><b>{savedAll.length}</b> saved by you</li>{bad.size>0&&<li><b>{bad.size}</b> image{bad.size===1?'':'s'} failed to load and are hidden</li>}<li>Duplicates are found from the source link and the creator, title and shape. No image fingerprinting is done.</li></ul></details>}
   <a className="gx-link" href="#/collections">Collections →</a>
   {mode==='all'&&(style||ind||(colour&&src!=='px'&&src!=='un')||era)&&<span className="gx-note">Colour, era and style add words to the search, so results are approximate.</span>}</div>
  {toast&&<div className="gx-toast" role="status">{toast}</div>}
  <div className="gx-body" ref={scrollRef} style={layout==='canvas'?{overflow:'hidden'}:undefined}>
   {layout==='canvas'?<GalleryCanvas items={cCards} busy={mode==='all'&&busy} done={mode!=='all'||done} note={emptyMsg} arrange={tool==='arrange'} apiRef={apiRef} onZoom={setZoom} savedIds={savedIds} onBad={onBad} onOpen={c=>setSel(canvasItems.find(x=>x.id===c.id)||null)} onSave={c=>{const f=canvasItems.find(x=>x.id===c.id);if(f)save(f)}} onMore={()=>{if(mode==='all')next(true)}}/>:
   <div className="gx-flow"><div ref={box} className={layout==='list'?'':'mas'} style={layout==='list'?{display:'grid',gap:10}:undefined}>
    {layout==='list'?shown.map(c=><Tile key={c.id} c={c}/>):cols.map((col,i)=><div key={i}>{(mode==='all'?col:col.filter(x=>shown.some(y=>y.id===x.id))).map(c=><Tile key={c.id} c={c}/>)}</div>)}</div>
    {mode!=='all'&&!shown.length&&<div className="card"><b>{emptyMsg}</b></div>}
    {mode==='all'&&!items.length&&busy&&<p className="note">Loading references…</p>}
    {mode==='all'&&!items.length&&!busy&&!err&&<div className="card"><b>Nothing matched.</b><p className="note">Try a broader word, another topic, or Clear filters.</p></div>}
    {err&&<div className="card" role="alert" style={{marginTop:12}}><b>{err}</b><div className="row" style={{marginTop:8}}><button className="chip" onClick={()=>{setErr('');errRef.current=false;off.current=new Set();next()}}>Retry</button></div></div>}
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
   <details className="gx-keys"><summary>Connect Pexels or Unsplash</summary><p className="gx-note">Free keys, kept in this browser only and sent only to that service. Untested in AMELIO because no keys were available when it was built.</p>
    <label className="f">Pexels key<input className="in" type="password" autoComplete="off" value={keys.pexels||''} onChange={e=>{const k={...keys,pexels:e.target.value.trim()};setKeys(k);localStorage.setItem(KKEY,JSON.stringify(k))}}/></label>
    <label className="f">Unsplash access key<input className="in" type="password" autoComplete="off" value={keys.unsplash||''} onChange={e=>{const k={...keys,unsplash:e.target.value.trim()};setKeys(k);localStorage.setItem(KKEY,JSON.stringify(k))}}/></label></details>
   <button className="gx-clear" onClick={clearAll} title="Clears filters and search only. Saved references and collections are kept.">{ico('M5 5.5A7 7 0 1 1 3.5 11M5 2v4h4')}Clear filters</button></aside></>}
  {sel&&<RefViewer c={withTopic(sel)} pos={idx+1} total={navList.length} onClose={()=>setSel(null)} onStep={step} boards={Object.keys(boards)} savedIn={savedIn} onSave={b=>save(sel,b)} related={related.map(withTopic)} onOpenRelated={x=>setSel(an.uniq.find(c=>c.id===x.id)||null)} flash={flash} tools={TOOLS[sel.cat]||TOOLS.all} onMoreLike={()=>{const w=sel.title.split(/\s+/).slice(0,2).join(' ');setSel(null);setQIn(w);setQ(w)}}/>}
 </div>}
