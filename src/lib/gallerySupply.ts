import {commonsBest,Found,Got,imageSources,Opts,pausedUntil} from './openSources';
import {rungs,tokens,words} from './match';
// What feeds the Gallery when nothing is searched: a long list of design topics, each asked from the sources that are good at it.
// The order is shuffled for every visit, so the wall starts somewhere new each time, and pages move on when the list has been used once.
export type SrcId='commons'|'best'|'openverse'|'vam'|'cleveland'|'met'|'wellcome'|'nasa'|'commons-svg'|'pexels'|'unsplash';
const c='commons',b='best',o='openverse',v='vam',l='cleveland',m='met',w='wellcome',n='nasa',s='commons-svg';
/** category id, what is searched, where */
export const TOPICS:[string,string,SrcId[]][]=[
 ['posters','travel poster',[v,o]],['posters','swiss poster',[v,o]],['posters','art nouveau poster',[v,c]],['posters','film poster',[v,c]],['posters','exhibition poster',[v,o]],['posters','concert poster',[v,o]],['posters','psychedelic poster',[v,o]],['posters','railway poster',[v,c]],['posters','circus poster',[w,c]],['posters','health poster',[w]],
 ['type','typography',[v,o]],['type','lettering sign',[o,c]],['type','type specimen',[v,c]],['type','calligraphy',[m,l]],['type','neon sign',[o,b]],['type','letterpress',[o,v]],['type','hand painted sign',[o,c]],['type','illuminated initial',[w,m]],['type','graffiti lettering',[o,c]],['type','alphabet',[v,m]],['type','arabic calligraphy',[m,l]],['type','typewriter',[v,b]],['type','wood type',[c,o]],
 ['branding','logo design',[o,v]],['branding','business card design',[o]],['branding','trade card',[v,m]],['branding','monogram',[v,o]],['branding','shop sign',[o,b]],['branding','brand identity',[o,v]],['branding','letterhead',[v]],['branding','olympic logo',[c,v]],['branding','shopping bag',[v]],['branding','badge',[v,s]],['branding','flag',[s]],
 ['ui','app interface design',[o]],['ui','website design',[o]],['ui','wireframe sketch',[o]],['ui','dashboard screen',[o,c]],['ui','icon set',[s,o]],['ui','control panel',[b,o]],['ui','user interface',[c,o]],['ui','calculator',[v,c]],['ui','synthesizer',[c,o]],['ui','signage',[o,c]],
 ['photo','street photography',[o]],['photo','night city',[b,o]],['photo','black and white photograph',[o,m]],['photo','reflection',[b]],['photo','silhouette',[b,o]],['photo','still life photograph',[o,v]],['photo','long exposure',[o,b]],
 ['illus','botanical illustration',[w,m]],['illus','fashion illustration',[v]],['illus','anatomy illustration',[w]],['illus','children book illustration',[v,o]],['illus','map illustration',[c,w]],['illus','engraving animal',[w,m]],['illus','woodcut',[l,m]],['illus','bird illustration',[l,w]],['illus','diagram',[s,w]],
 ['texture','wallpaper pattern',[v]],['texture','textile pattern',[v,m]],['texture','islamic tile',[v,m]],['texture','marble texture',[c,o]],['texture','rust texture',[o,c]],['texture','kilim',[l,v]],['texture','mosaic',[b,m]],['texture','paper marbling',[v,c]],['texture','lace',[v,l]],['texture','indian textile',[v,m]],
 ['arch','brutalist architecture',[c,o]],['arch','staircase',[b,o]],['arch','facade',[b,o]],['arch','modern interior',[o,c]],['arch','bridge',[b]],['arch','mosque interior',[b,c]],['arch','stepwell',[c]],['arch','metro station',[b,o]],['arch','stained glass',[b,l]],['arch','skyscraper',[b,o]],
 ['3d','3d render abstract',[o,c]],['3d','fractal',[c,o]],['3d','geometric sculpture',[l,o]],['3d','glass sculpture',[o,l]],['3d','paper sculpture',[o]],['3d','installation art light',[o,c]],
 ['pack','packaging design',[v,o]],['pack','perfume bottle',[v,l]],['pack','tin box',[v]],['pack','matchbox label',[o,v]],['pack','bottle label',[o,c]],['pack','record sleeve',[v]],['pack','crate label',[c]],
 ['editorial','magazine cover',[c,v]],['editorial','book cover design',[v,o]],['editorial','newspaper page',[c]],['editorial','illuminated manuscript',[l,m]],['editorial','zine',[o,v]],['editorial','title page',[v,w]],['editorial','postage stamp design',[v,c]],['editorial','book binding',[v,m]],
 ['product','chair design',[v,m]],['product','lamp design',[v,o]],['product','radio',[v,c]],['product','teapot',[v,l]],['product','camera',[b,o]],['product','clock',[m,v]],['product','vintage car',[b,o]],['product','motorcycle',[b]],['product','ceramic vase',[l,m]],['product','toy',[v,o]],['product','telephone',[v,c]],['product','cutlery',[v,l]],['product','glassware',[v,l]],['product','bicycle',[b,v]],
 ['fashion','sneakers',[o,c]],['fashion','evening dress',[v,m]],['fashion','jewellery',[v,l]],['fashion','hat',[v,m]],['fashion','shoes',[v,m]],['fashion','kimono',[v,m]],['fashion','sari',[v,c]],['fashion','street style fashion',[o]],
 ['art','abstract painting',[l,o]],['art','ukiyo-e',[l,m]],['art','impressionist landscape',[l,m]],['art','mughal miniature',[l,m]],['art','mask',[l,m]],['art','cubist',[l,o]],['art','watercolour',[v,l]],['art','mural',[b,o]],
 ['nature','butterfly',[b,o]],['nature','flower macro',[b,o]],['nature','mountain landscape',[b]],['nature','coral reef',[b,o]],['nature','desert dunes',[b,o]],['nature','leaf macro',[b,o]],['nature','nebula',[n]],['nature','earth from space',[n]],
 ['places','market street',[o,b]],['places','lighthouse',[b]],['places','harbour',[b]],['places','temple india',[b,c]],['places','japan street night',[o,b]],['places','aerial city',[b,o]],['places','old town',[b]],
 ['food','coffee',[b,o]],['food','fruit still life',[m,b]],['food','bakery bread',[b,o]],['food','street food',[o,b]],['food','cocktail',[o,b]],['food','spices market',[o,b]]];
/** Repeatable shuffle: the same number always gives the same order. */
// Pictures nobody expects on an inspiration wall. They still come up when someone searches for exactly that.
const BLUNT=/sexual|zoophil|bestial|\bsex\b|orgy|orgies|fetish|bondage|bdsm|hentai|topless|penis|phall(us|ic)|vagina|vulva|lingerie|striptease|brothel|erotic|genital|intercourse|masturbat|porn|\bnude|naked|corpse|autops|dissect|tumou?r|syphilis|leprosy|gonorrh|\bwound|surger|surgical|execution|lynch|swastika|\bnazi/i;
export const blunt=(f:Pick<Found,'title'|'desc'>,q:string)=>{const m=(f.title+' '+(f.desc||'')).match(BLUNT);return!!m&&!q.toLowerCase().includes(m[0].toLowerCase().trim().slice(0,5))};
const flat=(t:string)=>t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'');
/** How much of a search a picture really contains: 1 is every word, 0 is none. Stricter than the finder: no look-alike words. */
export function exact(q:string,f:Pick<Found,'title'|'desc'|'tags'>){const ts=tokens(rungs(q)[0]||q);if(!ts.length)return 1;const text=f.title+' '+(f.desc||'')+' '+(f.tags||[]).join(' ');const w=new Set(words(text)),one=flat(text);
 return ts.filter(t=>w.has(t)||(t.length>3&&[...w].some(x=>x.startsWith(t)&&x.length<=t.length+4))||(t.length>4&&one.includes(t))).length/ts.length}
export const mixUp=<T,>(a:T[],seed:number)=>{const r=[...a];let x=(seed>>>0)||1;for(let i=r.length-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=Math.floor(x/4294967296*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r};
export type Ask={cat:string;q:string;src:SrcId;page:number;part:number};
export type Topic=Pick<Ask,'cat'|'q'|'src'>;
/** One answer is shown in three helpings, so a single topic never floods the wall. */
export const PARTS=3;export const helping=<T,>(l:T[],part:number)=>l.filter((_,i)=>i%PARTS===part);
/** Every topic and source pair, shuffled, with neighbours from different categories. */
export function deck(cat:string,seed:number,extra:SrcId[]=[]):Topic[]{const all=mixUp(TOPICS.filter(t=>cat==='all'||t[0]===cat).flatMap(([cat,q,ss])=>[...ss,...extra].map(src=>({cat,q,src}))),seed);
 const out:Topic[]=[];while(all.length){const last=out.slice(-3);let i=all.findIndex(x=>!last.some(y=>y.cat===x.cat||y.q===x.q));if(i<0)i=all.findIndex(x=>!last.some(y=>y.q===x.q));out.push(...all.splice(Math.max(0,i),1))}return out}
/** The next `n` questions after position `at`. Sources that asked for a rest are skipped, so the wall keeps growing from the others. */
export function nextAsks(d:Topic[],at:number,n:number,skip:(x:Ask)=>boolean=()=>false):{asks:Ask[];at:number}{const asks:Ask[]=[];if(!d.length)return{asks,at};
 for(let k=0;k<d.length&&asks.length<n;k++,at++){const r=Math.floor(at/d.length),x={...d[at%d.length],page:Math.floor(r/PARTS)+1,part:r%PARTS};if(!skip(x))asks.push(x)}return{asks,at}}
const pauseId=(x:SrcId)=>x==='best'||x==='commons-svg'?'commons':x;
export const resting=(x:SrcId)=>pausedUntil(pauseId(x))>0;
export const ask=(x:SrcId,q:string,page:number,o?:Opts):Promise<Got>=>{if(x==='best')return commonsBest(q,page);const f=imageSources().find(z=>z.id===x);return f?f.find(q,page,o):Promise.resolve({items:[],more:false})};
/** Every source that can answer a typed search, best pictures first. */
export const forSearch=():SrcId[]=>['best',...imageSources().map(x=>x.id as SrcId)];
const IDEAS=['Swiss posters','Neon signs','Art deco','Sneakers','Mughal miniatures','Packaging','Brutalism','Butterflies','Chairs','Wallpaper patterns','Vintage cars','Coffee','Ukiyo-e','Staircases','Jewellery','Nebula','Mosaic','Record sleeves','Kimono','Lighthouses','Street food','Lettering','Botanical drawings','Perfume bottles','Sari','Skyscrapers','Masks','Book covers','Old radios','Coral reefs'];
export const ideas=(seed:number,n=9)=>mixUp(IDEAS,seed).slice(0,n);
/** Searches close to this one, taken from the words that keep appearing in what was found. */
export function nearby(q:string,items:Pick<Found,'title'|'tags'>[],n=6){const own=new Set(tokens(q)),stop=new Set('file image photo picture jpg untitled unknown plate study design from with and the for this that museum collection view after print drawing part first page paper century flickr geograph being behind near over under into your their very some woman womens pair four three view views standing commons wikimedia wikipedia screenshot version during before between inside outside front back side left right'.split(' '));const f=new Map<string,number>();
 for(const x of items)for(const t of new Set([...tokens(x.title),...(x.tags||[]).flatMap(tokens)]))if(t.length>3&&!/\d/.test(t)&&!own.has(t)&&!stop.has(t))f.set(t,(f.get(t)||0)+1);
 return[...f].filter(x=>x[1]>1).sort((a,z)=>z[1]-a[1]).slice(0,n).map(x=>x[0])}
