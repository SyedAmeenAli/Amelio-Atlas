import {rungs,score,tokens} from './match';
import {keep,read} from './ls';
// Live searches in free, openly licensed sources. No key and no AMELIO server: the browser asks each source directly.
// Every source is separate: if one is down or limited, the others still answer.
export type Found={id:string;kind:string;title:string;creator:string;license:string;licenseUrl:string;source:string;thumb:string;full?:string;w?:number;h?:number;desc?:string;type:'photo'|'art'|'vector'|'icon'|'texture'|'3d'|'light';tags?:string[];by?:string;dl?:string};
export type Got={items:Found[];more:boolean;used?:string};
export type Src={id:string;name:string;home:string;what:string;find:(q:string,page:number,o?:Opts)=>Promise<Got>};
/** Filters that only some sources understand themselves. */
export type Opts={orient?:string;color?:string};
export class SrcError extends Error{constructor(m:string,public until=0){super(m)}}
const cache=new Map<string,unknown>();
const PK='atlas.srcPause';
const paused=():Record<string,number>=>{try{return JSON.parse(read(PK)||'{}')}catch{return{}}};
/** When a source says "too many requests", AMELIO leaves it alone until then instead of failing on every search. */
export const pausedUntil=(id:string)=>{const t=paused()[id]||0;return t>Date.now()?t:0};
const pause=(id:string,ms:number)=>{const a=paused();a[id]=Date.now()+ms;keep(PK,JSON.stringify(a))};
export const waitText=(until:number)=>{const m=Math.ceil((until-Date.now())/60000);return m<=1?'about a minute':m<90?m+' minutes':'about '+Math.round(m/60)+' hours'};
export async function getJson<T=any>(id:string,name:string,url:string,headers?:Record<string,string>,ms=10000):Promise<T>{
 if(cache.has(url))return cache.get(url) as T;
 const u=pausedUntil(id);if(u)throw new SrcError(`${name} has a limit on free searches. It opens again in ${waitText(u)}.`,u);
 const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);let r:Response;
 try{r=await fetch(url,{headers,signal:c.signal})}catch{clearTimeout(t);throw new SrcError(c.signal.aborted?`${name} took too long to answer.`:`${name} could not be reached.`)}
 if(id==='unsplash')noteUnsplash(r);
 try{
 if(r.status===429||(r.status===403&&r.headers.get('x-ratelimit-remaining')==='0')){const txt=await r.text().catch(()=>'');const s=Number(txt.match(/available in (\d+) second/)?.[1])||Number(r.headers.get('retry-after'))||Math.max(0,Number(r.headers.get('x-ratelimit-reset'))-Date.now()/1000)||(id==='unsplash'?unsplashWait():60);pause(id,Math.min(s,86400)*1000);throw new SrcError(`${name} has a limit on free searches. It opens again in ${waitText(Date.now()+s*1000)}.`,Date.now()+s*1000)}
 if(r.status===401)throw new SrcError(`${name} did not accept the key.`);
 if(!r.ok)throw new SrcError(`${name} answered with an error (${r.status}).`);
 const j=await r.json() as T;if(cache.size>160)cache.delete(cache.keys().next().value!);cache.set(url,j);return j}
 catch(e){if(e instanceof SrcError)throw e;throw new SrcError(c.signal.aborted?`${name} took too long to answer.`:`${name} sent an answer that could not be read.`)}finally{clearTimeout(t)}}
const strip=(h:string)=>(new DOMParser().parseFromString(h||'','text/html').body.textContent||'').replace(/\s+/g,' ').trim();
/** Tries the full search first, then shorter ones, until something comes back. */
async function climb(q:string,page:number,drop:string[],run:(q:string)=>Promise<Got>):Promise<Got>{const r=rungs(q,drop);let last:Got={items:[],more:false};for(const x of r){last=await run(x);if(last.items.length>=(x===r[0]&&page<2?3:1))return{...last,used:x===r[0]?undefined:x}}return last}
const IMG=['image','photo','picture','photograph','photography','illustration','drawing','vector','svg','png','icon','logo','stock'];const DROP=IMG;
const LIC:Record<string,string>={by:'CC BY','by-sa':'CC BY-SA','by-nd':'CC BY-ND','by-nc':'CC BY-NC','by-nc-sa':'CC BY-NC-SA','by-nc-nd':'CC BY-NC-ND',cc0:'CC0',pdm:'Public domain'};
const CC0='https://creativecommons.org/publicdomain/zero/1.0/';
const commonsPages=(j:any,vector:boolean):Got=>{
 const pg=(Object.values(j.query?.pages||{}) as any[]).sort((a,b)=>a.index-b.index);
 return{more:!!j.continue,items:pg.filter(x=>x.imageinfo?.[0]).map((x):Found=>{const i=x.imageinfo[0],m=i.extmetadata||{};return{id:'wc:'+x.pageid,kind:'Commons',type:vector?'vector':'photo',title:String(x.title).replace(/^File:/,'').replace(/\.[a-z0-9]+$/i,'').replace(/_/g,' '),creator:strip(m.Artist?.value).slice(0,80)||'Unknown creator',license:strip(m.LicenseShortName?.value)||'See file page',licenseUrl:m.LicenseUrl?.value||'',source:i.descriptionurl,thumb:i.thumburl||i.url,full:i.url,w:i.width,h:i.height,desc:strip(m.ImageDescription?.value).slice(0,220)}})}};
const commons=(vector:boolean)=>(q:string,page:number)=>climb(q,page,IMG,async s=>{
 const p=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrsearch:`${s} filetype:${vector?'drawing':'bitmap'}${vector?'':' fileres:>700'}`,gsrnamespace:'6',gsrlimit:'24',gsroffset:String((page-1)*24),prop:'imageinfo',iiprop:'url|extmetadata|size',iiextmetadatafilter:'Artist|LicenseShortName|LicenseUrl|ImageDescription',iiurlwidth:'480'});
 const j=await getJson('commons','Wikimedia Commons','https://commons.wikimedia.org/w/api.php?'+p);
 return commonsPages(j,vector)});
/** Pictures that Commons' own reviewers marked as good quality. Short, broad words work best here. */
export const commonsBest=async(q:string,page:number):Promise<Got>=>{const s=rungs(q,IMG)[0];
 const p=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrsearch:`${s} filetype:bitmap haswbstatement:P6731=Q63348069${/specimen|herbarium|insect|fossil/.test(s)?'':' -herbarium -holotype -specimen -dorsal'}`,gsrnamespace:'6',gsrlimit:'24',gsroffset:String((page-1)*24),prop:'imageinfo',iiprop:'url|extmetadata|size',iiextmetadatafilter:'Artist|LicenseShortName|LicenseUrl|ImageDescription',iiurlwidth:'480'});
 return commonsPages(await getJson('commons','Wikimedia Commons','https://commons.wikimedia.org/w/api.php?'+p),false)};
const cleveland=(q:string,page:number)=>climb(q,page,IMG,async s=>{const n=16;
 const j=await getJson('cleveland','Cleveland Museum of Art',`https://openaccess-api.clevelandart.org/api/artworks/?q=${encodeURIComponent(s)}&has_image=1&cc0=1&limit=${n}&skip=${(page-1)*n}&fields=id,title,url,images,creators,creation_date,type,technique`);
 return{more:(j.info?.total||0)>page*n,items:(j.data||[]).filter((d:any)=>d.images?.web?.url).map((d:any):Found=>({id:'cma:'+d.id,kind:'Cleveland Museum',type:'art',title:d.title||'Untitled',creator:(d.creators?.[0]?.description||'Unknown maker').slice(0,80),license:'CC0',licenseUrl:CC0,source:d.url,thumb:d.images.web.url,full:d.images.print?.url||d.images.web.url,w:+(d.images.print?.width||d.images.web.width)||undefined,h:+(d.images.print?.height||d.images.web.height)||undefined,desc:[d.type,d.technique,d.creation_date].filter(Boolean).join(' · ')}))}});
const met=(q:string,page:number)=>climb(q,page,IMG,async s=>{const n=10;
 const j=await getJson('met','The Met',`https://collectionapi.metmuseum.org/public/collection/v1.1/search?hasImages=true&q=${encodeURIComponent(s)}&limit=${n}&offset=${(page-1)*n}`);
 const o=(await Promise.allSettled((j.objectIDs||[]).slice(0,n).map((id:number)=>getJson('met','The Met','https://collectionapi.metmuseum.org/public/collection/v1/objects/'+id)))).flatMap(x=>x.status==='fulfilled'?[x.value]:[]);
 return{more:(j.total||0)>page*n,items:o.filter((d:any)=>d.isPublicDomain&&d.primaryImageSmall).map((d:any):Found=>({id:'met:'+d.objectID,kind:'The Met',type:'art',title:strip(d.title)||'Untitled',creator:d.artistDisplayName||d.culture||'Unknown maker',license:'CC0',licenseUrl:CC0,source:d.objectURL,thumb:d.primaryImageSmall,full:d.primaryImage||d.primaryImageSmall,desc:[d.objectName,d.medium,d.objectDate].filter(Boolean).join(' · ').slice(0,200)}))}});
const wellcome=(q:string,page:number)=>climb(q,page,IMG,async s=>{const n=14;
 const j=await getJson('wellcome','Wellcome Collection',`https://api.wellcomecollection.org/catalogue/v2/images?query=${encodeURIComponent(s)}&pageSize=${n}&page=${page}&locations.license=pdm,cc-0,cc-by`);
 return{more:(j.totalPages||0)>page,items:(j.results||[]).filter((d:any)=>d.thumbnail?.url).map((d:any):Found=>{const base=d.thumbnail.url.replace(/\/info\.json$/,''),l=d.thumbnail.license||{};return{id:'wel:'+d.id,kind:'Wellcome',type:'art',title:strip(d.source?.title)||'Untitled',creator:d.thumbnail.credit||'Wellcome Collection',license:l.id==='pdm'?'Public domain':l.id==='cc-0'?'CC0':'CC BY 4.0',licenseUrl:l.url||'',source:`https://wellcomecollection.org/works/${d.source?.id}/images?id=${d.id}`,thumb:base+'/full/400,/0/default.jpg',full:base+'/full/1600,/0/default.jpg',w:1600,h:d.aspectRatio?Math.round(1600/d.aspectRatio):undefined}})}});
// The V&A lets free, non-commercial sites search its collection (terms, sections 3 and 9, read in December 2026). What it asks for, and AMELIO does:
// about one request a second, pictures shown from the V&A's own address and never copied, at most 768 px, its own credit line, no commercial use.
let vamNext=0;const vamTurn=()=>{const t=Math.max(Date.now(),vamNext);vamNext=t+1050;return new Promise<void>(r=>setTimeout(r,t-Date.now()))};
export const isVam=(source:string)=>/^https:\/\/collections\.vam\.ac\.uk\//.test(source);
const vam=(q:string,page:number)=>climb(q,page,IMG,async s=>{const url=`https://api.vam.ac.uk/v2/objects/search?q=${encodeURIComponent(s)}&images_exist=1&page_size=20&page=${page}`;
 if(!cache.has(url)&&!pausedUntil('vam'))await vamTurn();const j=await getJson('vam','V&A',url);
 return{more:(j.info?.pages||0)>page,items:(j.records||[]).filter((d:any)=>d._images?._iiif_image_base_url&&!d._warningTypes?.length).map((d:any):Found=>{const b=d._images._iiif_image_base_url;return{id:'vam:'+d.systemNumber,kind:'V&A',type:'art',title:strip(d._primaryTitle)||d.objectType||'Untitled',creator:d._primaryMaker?.name||'Unknown maker',license:'© Victoria and Albert Museum, London (not for commercial use)',licenseUrl:'https://www.vam.ac.uk/info/va-websites-terms-conditions',source:'https://collections.vam.ac.uk/item/'+d.systemNumber+'/',thumb:b+'full/!500,500/0/default.jpg',full:b+'full/!768,768/0/default.jpg',desc:[d.objectType,d._primaryDate,d._primaryPlace].filter(Boolean).join(' · '),tags:[d.objectType].filter(Boolean)}})}});
const nasa=(q:string,page:number)=>climb(q,page,IMG,async s=>{const n=14;
 const j=await getJson('nasa','NASA Images',`https://images-api.nasa.gov/search?q=${encodeURIComponent(s)}&media_type=image&page_size=${n}&page=${page}`);const c=j.collection||{};
 return{more:(c.metadata?.total_hits||0)>page*n,items:(c.items||[]).filter((d:any)=>d.links?.[0]).map((d:any):Found=>{const m=d.data?.[0]||{},L=d.links as any[],by=(r:string)=>L.find(x=>x.rel===r),o=by('canonical');return{id:'nasa:'+m.nasa_id,kind:'NASA',type:'photo',title:m.title||'Untitled',creator:m.secondary_creator||m.photographer||'NASA'+(m.center?' '+m.center:''),license:'NASA media (see rules)',licenseUrl:'https://www.nasa.gov/nasa-brand-center/images-and-media/',source:'https://images.nasa.gov/details/'+encodeURIComponent(m.nasa_id),thumb:(by('preview')||L[0]).href,full:(L.find(x=>/~(large|medium)/.test(x.href))||o||L[0]).href,w:o?.width,h:o?.height,desc:strip(m.description).slice(0,220),tags:m.keywords}})}});
const openverse=(q:string,page:number)=>climb(q,page,IMG,async s=>{
 const j=await getJson('openverse','Openverse',`https://api.openverse.org/v1/images/?q=${encodeURIComponent(s)}&page=${page}&page_size=20&mature=false`);
 return{more:(j.page_count||0)>page,items:(j.results||[]).map((x:any):Found=>({id:'ov:'+x.id,kind:'Openverse',type:x.category==='illustration'||x.category==='digitized_artwork'?'art':'photo',title:strip(x.title)||'Untitled',creator:x.creator||'Unknown creator',license:(LIC[x.license]||String(x.license).toUpperCase())+(x.license_version&&x.license!=='cc0'&&x.license!=='pdm'?' '+x.license_version:''),licenseUrl:x.license_url||'',source:x.foreign_landing_url||x.url,thumb:x.thumbnail||x.url,full:x.url,w:x.width,h:x.height,tags:(x.tags||[]).map((t:any)=>String(t.name||'')).slice(0,10)}))}});
const KEYS='atlas.keys';export type Keys={pexels?:string;unsplash?:string};
export const loadKeys=():Keys=>{try{return JSON.parse(read(KEYS)||'{}')||{}}catch{return{}}};
export const saveKeys=(k:Keys)=>keep(KEYS,JSON.stringify(k));
const SHAPE:Record<string,[string,string]>={tall:['portrait','portrait'],wide:['landscape','landscape'],square:['square','squarish']};
const plain=(q:string)=>rungs(q,IMG)[0]||q;const cap1=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1);
const pexels=async(q:string,page:number,o:Opts={}):Promise<Got>=>{const p=new URLSearchParams({query:plain(q),page:String(page),per_page:'20'});if(o.orient)p.set('orientation',SHAPE[o.orient][0]);if(o.color)p.set('color',o.color==='magenta'?'pink':o.color==='purple'?'violet':o.color);
 const j=await getJson('pexels','Pexels','https://api.pexels.com/v1/search?'+p,{Authorization:loadKeys().pexels!});
 return{more:!!j.next_page,items:(j.photos||[]).map((x:any):Found=>({id:'px:'+x.id,kind:'Pexels',type:'photo',title:x.alt||'Photo by '+(x.photographer||'Unknown'),creator:x.photographer||'Unknown',by:x.photographer_url,license:'Pexels licence',licenseUrl:'https://www.pexels.com/license/',source:x.url,thumb:x.src?.medium,full:x.src?.large2x||x.src?.original,w:x.width,h:x.height}))}};
// Unsplash, with the person's own free key. Its rules (API guidelines, read in December 2026) and what AMELIO does:
// pictures come from Unsplash's own address; the photographer and Unsplash are named and linked; a copy made for a studio is reported as a download; the key stays private.
// A free key has 50 requests an hour, so one request asks for 30 photos and browsing leaves KEEP of them for typed searches.
const UN='https://api.unsplash.com/',UTM='utm_source=amelio_atlas&utm_medium=referral',UST='atlas.unsplash',HOUR=3600e3,KEEP=25;
type Budget={left?:number;from?:number;bad?:boolean};const budget=():Budget=>{try{return JSON.parse(read(UST)||'{}')||{}}catch{return{}}};
function noteUnsplash(r:Response){const b=budget(),h=r.headers.get('x-ratelimit-remaining'),old=!b.from||Date.now()-b.from>HOUR;const left=h===null||h===''?(r.status===401||old||b.left===undefined?b.left:Math.max(0,b.left-1)):Number(h);keep(UST,JSON.stringify({left,from:old||(b.left!==undefined&&left!==undefined&&left>b.left)?Date.now():b.from,bad:r.status===401}))}
/** Seconds until the counted hour is over. Unsplash does not say when it restarts, so this is a careful guess. */
const unsplashWait=()=>{const b=budget();return Math.max(120,Math.ceil(((b.from||Date.now())+HOUR-Date.now())/1000))};
export function unsplashState(){const b=budget(),on=!!loadKeys().unsplash,fresh=!!b.from&&Date.now()-b.from<HOUR;return{on,bad:on&&!!b.bad,until:on?pausedUntil('unsplash'):0,left:fresh&&b.left!==undefined?b.left:null}}
/** Browsing may use Unsplash only while enough requests are left for searches. */
export const unsplashSpare=()=>{const s=unsplashState();return s.on&&!s.bad&&!s.until&&(s.left===null||s.left>KEEP)};
const unHead=(key=loadKeys().unsplash)=>({Authorization:'Client-ID '+key});
const ref=(u?:string)=>u?u+(u.includes('?')?'&':'?')+UTM:undefined;
/** Tries a key and keeps it only when Unsplash accepts it. */
export async function connectUnsplash(raw:string){const key=raw.trim().replace(/^client-id\s+/i,'').replace(/^["']|["']$/g,'');if(!/^[\w-]{20,100}$/.test(key))throw new Error('That does not look like an Access Key. It is one long code without spaces.');
 let r:Response;try{r=await fetch(UN+'search/photos?query=poster&per_page=1',{headers:unHead(key),signal:AbortSignal.timeout(12000)})}catch{throw new Error('Unsplash could not be reached. Check your connection and try again.')}
 if(r.status===401)throw new Error('Unsplash did not accept this key. Check that you copied the Access Key, not the Secret Key.');
 const full=r.status===429||(r.status===403&&(r.headers.get('x-ratelimit-remaining')==='0'||/rate limit/i.test(await r.text().catch(()=>''))));
 if(!r.ok&&!full)throw new Error(`Unsplash answered with an error (${r.status}). Try again in a few minutes.`);
 if(!saveKeys({...loadKeys(),unsplash:key}))throw new Error('This browser could not store the key. Its storage is full or switched off.');
 keep(UST,'{}');noteUnsplash(r);const a=paused();delete a.unsplash;keep(PK,JSON.stringify(a));if(full)pause('unsplash',unsplashWait()*1000)}
/** Unsplash asks to be told when one of its photos is really used, for example copied into a studio. It counts for the photographer. */
export function unsplashUsed(id:string,dl?:string){const key=loadKeys().unsplash;if(!key||!id.startsWith('un:'))return;const u=dl&&dl.startsWith(UN)?dl:UN+'photos/'+encodeURIComponent(id.slice(3))+'/download';void fetch(u,{headers:unHead(key)}).then(noteUnsplash,()=>{})}
const unsplash=async(q:string,page:number,o:Opts={}):Promise<Got>=>{const p=new URLSearchParams({query:plain(q),page:String(page),per_page:'30',content_filter:'high'});if(o.orient)p.set('orientation',SHAPE[o.orient][1]);if(o.color)p.set('color',o.color);
 const j=await getJson('unsplash','Unsplash',UN+'search/photos?'+p,unHead());
 return{more:(j.total_pages||0)>page,items:(j.results||[]).filter((x:any)=>x.urls?.small).map((x:any):Found=>({id:'un:'+x.id,kind:'Unsplash',type:'photo',title:cap1(String(x.alt_description||x.description||'Photo by '+(x.user?.name||'an Unsplash photographer')).slice(0,120)),creator:x.user?.name||'Unknown',by:ref(x.user?.links?.html),license:'Unsplash licence',licenseUrl:'https://unsplash.com/license',source:ref(x.links?.html||'https://unsplash.com')!,thumb:x.urls.small,full:x.urls.regular,w:x.width,h:x.height,dl:x.links?.download_location,tags:(x.tags||[]).map((t:any)=>String(t.title||'')).filter(Boolean).slice(0,8)}))}};
/** Stock sites rank by what is in the photo. Their short descriptions often lack the searched word, so their order is trusted. */
export const ranksItself=(kind?:string)=>kind==='Unsplash'||kind==='Pexels';
export const imageSources=():Src[]=>{const k=loadKeys();return[
 ...(k.unsplash?[{id:'unsplash',name:'Unsplash',home:'https://unsplash.com',what:'Photos, with your key',find:unsplash}]:[]),...(k.pexels?[{id:'pexels',name:'Pexels',home:'https://www.pexels.com',what:'Photos, with your key',find:pexels}]:[]),
 {id:'commons',name:'Wikimedia Commons',home:'https://commons.wikimedia.org',what:'Photos and scans',find:commons(false)},{id:'commons-svg',name:'Commons drawings',home:'https://commons.wikimedia.org',what:'Vector drawings',find:commons(true)},
 {id:'cleveland',name:'Cleveland Museum of Art',home:'https://www.clevelandart.org/open-access',what:'Artworks, CC0',find:cleveland},{id:'met',name:'The Met',home:'https://www.metmuseum.org',what:'Artworks, CC0',find:met},{id:'wellcome',name:'Wellcome Collection',home:'https://wellcomecollection.org',what:'Science, medicine and print',find:wellcome},
 {id:'vam',name:'V&A Museum',home:'https://collections.vam.ac.uk',what:'Posters, type, textiles and design. Not for commercial use',find:vam},
 {id:'nasa',name:'NASA Images',home:'https://images.nasa.gov',what:'Space and earth',find:nasa},{id:'openverse',name:'Openverse',home:'https://openverse.org',what:'Mixed open images',find:openverse}]};
const iconify=(q:string,page:number)=>climb(q,page,['icon','symbol','pictogram','svg','set','pack','line','logo','app','web','website','ui'],async s=>{const n=64;
 const j=await getJson('iconify','Iconify',`https://api.iconify.design/search?query=${encodeURIComponent(s)}&limit=${n}&start=${(page-1)*n}`);const m=j.collections||{};
 return{more:(j.icons||[]).length>=n,items:(j.icons||[]).map((x:string):Found=>{const[a,b]=x.split(':'),c=m[a]||{};return{id:'ic:'+x,kind:'Iconify',type:'icon',title:b.replace(/-/g,' '),creator:c.name||a,license:c.license?.title||'See icon set',licenseUrl:c.license?.url||'',source:`https://icon-sets.iconify.design/${a}/${b}/`,thumb:`https://api.iconify.design/${a}/${b}.svg`,full:`https://api.iconify.design/${a}/${b}.svg`,desc:x}})}});
const svgl=async(q:string,page:number):Promise<Got>=>{if(page>1)return{items:[],more:false};const s=rungs(q,['logo','brand','icon','svg'])[0];let j:any;try{j=await getJson('svgl','SVGL','https://api.svgl.app?search='+encodeURIComponent(s))}catch(e){if(/\(404\)/.test((e as Error).message))return{items:[],more:false};throw e}
 return{more:false,items:(Array.isArray(j)?j:[]).slice(0,12).map((d:any):Found=>{const r=typeof d.route==='string'?d.route:d.route?.light;return{id:'svgl:'+d.id,kind:'SVGL',type:'icon',title:d.title+' logo',creator:d.title,license:'Trademark of its owner',licenseUrl:d.brandUrl||'',source:d.url,thumb:r,full:r,desc:'Brand logo'}})}};
export const iconSources=():Src[]=>[{id:'svgl',name:'SVGL',home:'https://svgl.app',what:'Brand logos',find:svgl},{id:'iconify',name:'Iconify',home:'https://icon-sets.iconify.design',what:'Open icon sets',find:iconify}];
const poly=async(q:string,page:number):Promise<Got>=>{const n=36;const j=await getJson('poly','Poly Haven','https://api.polyhaven.com/assets',undefined,20000);const ts=tokens(rungs(q,['texture','material','3d','model','surface','seamless','pattern','background','hdri'])[0]||q);const T=['light','texture','3d'] as const;
 const f=Object.entries(j as Record<string,any>).map(([id,a])=>({id,a,...score(ts,[[a.name,3],[(a.tags||[]).join(' '),2],[(a.categories||[]).join(' '),2],[a.type===0?'hdri lighting sky environment':a.type===1?'texture material surface':'3d model object',1.2]])})).filter(x=>x.hit);
 const top=Math.max(0,...f.map(x=>x.hit));const l=f.filter(x=>x.hit===top).sort((a,b)=>b.s-a.s||(b.a.download_count||0)-(a.a.download_count||0));
 return{more:l.length>page*n,items:l.slice((page-1)*n,page*n).map(({id,a}):Found=>({id:'ph:'+id,kind:'Poly Haven',type:T[a.type]||'texture',title:a.name,creator:Object.keys(a.authors||{}).join(', ')||'Poly Haven',license:'CC0',licenseUrl:CC0,source:'https://polyhaven.com/a/'+id,thumb:`https://cdn.polyhaven.com/asset_img/thumbs/${id}.png?width=400&height=400`,full:`https://cdn.polyhaven.com/asset_img/primary/${id}.png?height=1024`,desc:a.description||'',tags:a.tags}))}};
export const matSources=():Src[]=>[{id:'poly',name:'Poly Haven',home:'https://polyhaven.com',what:'Textures, 3D models and lighting, CC0',find:poly}];
// Code
export type Code={id:string;from:'GitHub'|'npm';name:string;what:string;license:string;stars?:number;weekly?:number;updated:string;url:string;home?:string;install?:string};
const byUse=(q:string,l:Code[])=>{const ts=tokens(q);return l.map((c,i)=>({c,s:score(ts,[[c.name,1.2],[c.what,1]]).s/ts.length*3+Math.log10(1+(c.stars??(c.weekly||0)/30))*.7-i*.03})).sort((a,b)=>b.s-a.s).map(x=>x.c)};
export async function github(q:string,page:number):Promise<{items:Code[];more:boolean;used?:string}>{const r=rungs(q);let o:any={items:[]},used:string|undefined;
 for(const x of (page>1?r.slice(0,1):r.slice(0,3))){o=await getJson('github','GitHub',`https://api.github.com/search/repositories?q=${encodeURIComponent(x+' archived:false stars:>20')}&per_page=18&page=${page}`);used=x===r[0]?undefined:x;if(o.items?.length>=3)break}
 return{used,more:(o.total_count||0)>page*18,items:byUse(q,(o.items||[]).map((d:any):Code=>({id:'gh:'+d.id,from:'GitHub',name:d.full_name,what:d.description||'No description.',license:d.license?.spdx_id&&d.license.spdx_id!=='NOASSERTION'?d.license.spdx_id:d.license?'Own licence':'No licence stated',stars:d.stargazers_count,updated:d.pushed_at,url:d.html_url,home:/^https?:/.test(d.homepage||'')?d.homepage:undefined})))}}
export async function npm(q:string,page:number):Promise<{items:Code[];more:boolean;used?:string}>{const s=rungs(q)[0];const j=await getJson('npm','npm',`https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(s)}&size=14&from=${(page-1)*14}`);
 return{more:(j.total||0)>page*14,items:byUse(q,(j.objects||[]).map((d:any):Code=>({id:'npm:'+d.package.name,from:'npm',name:d.package.name,what:d.package.description||'No description.',license:d.package.license||'No licence stated',weekly:d.downloads?.weekly,updated:d.package.date,url:d.package.links?.npm||'https://www.npmjs.com/package/'+d.package.name,home:d.package.links?.homepage,install:'npm install '+d.package.name})))}}
/** What a licence allows, in plain words. null = AMELIO cannot tell, so read the source page. */
export function allows(l:string):{client:boolean|null;edit:boolean|null;credit:boolean|null;say:string}{const x=l.toLowerCase();
 if(/cc0|cc-0|public domain|^pd\b|no restrictions/.test(x))return{client:true,edit:true,credit:false,say:'Use it for anything, client work too. Credit is kind but not required.'};
 if(/victoria and albert/.test(x))return{client:false,edit:null,credit:true,say:'For ideas, study and personal work. Not for client or paid work. Credit “© Victoria and Albert Museum, London”.'};
 if(/trademark/.test(x))return{client:null,edit:null,credit:null,say:'The logo belongs to its company. Use it only to refer to that company, and follow its brand rules.'};
 if(/nasa/.test(x))return{client:null,edit:null,credit:true,say:'Usually free to use with credit. Do not suggest that NASA supports your product. Check people and logos in the picture.'};
 if(/pexels|unsplash/.test(x))return{client:true,edit:true,credit:false,say:'Free for client work under the site’s own licence. Naming the photographer is kind. Do not resell the plain picture.'};
 const nc=/\bnc\b|noncommercial/.test(x),nd=/\bnd\b|noderiv/.test(x),sa=/\bsa\b|gfdl|gpl|ofl/.test(x);
 if(/cc[ -]?by|gfdl|attribution/.test(x))return{client:!nc,edit:!nd,credit:true,say:(nc?'Not for client or paid work.':'Fine for client work.')+' You must credit the maker.'+(nd?' You may not change it.':sa?' If you change it, share your version under the same licence.':'')};
 if(/mit|apache|isc|bsd|unlicense|sil|ofl/.test(x))return{client:true,edit:true,credit:/unlicense/.test(x)?false:null,say:'Free for client work. Keep the licence text with the files when you share them.'};
 return{client:null,edit:null,credit:null,say:'AMELIO cannot tell what this licence allows. Read it on the source page first.'}}
export const creditLine=(f:Pick<Found,'title'|'creator'|'license'|'licenseUrl'|'source'>)=>`“${f.title}” by ${f.creator}, ${f.license}${f.licenseUrl?' ('+f.licenseUrl+')':''}. Source: ${f.source}`;
const SPACE=new Set('space nasa moon planet nebula galaxy star rocket earth mars astronaut satellite sun telescope orbit cosmos universe saturn jupiter eclipse aurora shuttle comet asteroid launch aircraft hurricane'.split(' '));
/** Blends the answers of several sources: pictures that contain more of the words come first, sources take turns, and long runs of the same title are cut to two. */
export function blend(q:string,lists:Found[][],seen=new Map<string,number>()):Found[]{
 const ts=tokens(rungs(q,DROP)[0]||q);const space=ts.some(t=>SPACE.has(t));const o:{f:Found;h:number;t:number;i:number;k:number}[]=[];
 lists.forEach((l,k)=>l.forEach((f,i)=>{const own=ranksItself(f.kind);const t=score(ts,[[f.title,1]]),all=score(ts,[[f.title,1],[(f.desc||'')+' '+(f.tags||[]).join(' '),.6]]);
  if(f.kind==='NASA'&&!space&&score(ts,[[f.title,1,true]]).hit<ts.length)return;if(!all.hit&&!own&&f.kind!=='Commons'&&f.type!=='icon')return;
  const key=f.type==='icon'||own?f.id:f.kind+f.title.toLowerCase().replace(/[^a-z]+/g,' ').trim().slice(0,28);const n=seen.get(key)||0;if(n>1)return;seen.set(key,n+1);o.push({f,h:own?ts.length:all.hit,t:own?ts.length:t.hit,i,k})}));
 return o.sort((a,b)=>b.h-a.h||b.t-a.t||a.i-b.i||a.k-b.k).map(x=>x.f)}
