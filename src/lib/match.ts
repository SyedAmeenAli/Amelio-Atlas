// Forgiving word search used by the Open Source Finder, Resources and the site directory.
// It ignores filler words ("free", "best"), knows words that mean the same, and allows small typing mistakes.
const FILL=new Set('a an the of for with and or in on to my me some any good best nice cool free open source opensource sources download downloads downloadable royalty copyright commercial use online find search get need want show give please hd 4k new top'.split(' '));
export const GROUPS_SYN:string[][]=[
 ['photo','picture','image','stock','photography','photograph'],['icon','symbol','pictogram','glyph'],['illustration','drawing','doodle','sketch','art','artwork'],
 ['font','typeface','type','typography','lettering','typographic'],['colour','color','palette','swatch'],['animation','motion','animated','animate','transition'],
 ['loader','loading','spinner','preloader','skeleton','placeholder'],['mockup','mock','template'],['component','ui','kit','block','library'],['website','site','web','landing'],
 ['app','mobile','screen','ios','android'],['logo','brand','branding','identity','trademark'],['pattern','texture','background','wallpaper','material'],['3d','model','render','hdri'],
 ['sound','audio','sfx'],['chart','graph','dashboard','analytics'],['form','input','login','signup'],['button','cta'],['blob','wave','organic','liquid'],['poster','flyer','print'],
 ['accessibility','accessible','a11y','aria','contrast'],['handwriting','handwritten','script','cursive'],['people','person','human','character','portrait'],['flower','floral','botanical','plant'],['shop','store','ecommerce','product'],['ease','easing','curve','bezier']];
const norm=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
export const stem=(w:string)=>w.length>4&&w.endsWith('ies')?w.slice(0,-3)+'y':w.length>4&&/(ches|shes|sses|xes)$/.test(w)?w.slice(0,-2):w.length>3&&w.endsWith('s')&&!/(ss|us|is)$/.test(w)?w.slice(0,-1):w;
export const words=(s:string)=>norm(s).split(/[^a-z0-9]+/).filter(Boolean).map(stem);
/** The words that matter. If only filler is left, the original words are used. */
export const tokens=(q:string)=>{const all=[...new Set(words(q))];const t=all.filter(w=>!FILL.has(w));return t.length?t:all};
const syn=new Map<string,Set<string>>();for(const g of GROUPS_SYN)for(const w of g)for(const x of g)if(x!==w)(syn.get(stem(w))||syn.set(stem(w),new Set()).get(stem(w))!).add(stem(x));
export const same=(w:string)=>[...(syn.get(w)||[])];
/** Is b within one typing mistake of a (two for long words)? Swapped neighbours count as one. */
export function near(a:string,b:string){const max=a.length>=8?2:a.length>=5?1:0;if(!max||Math.abs(a.length-b.length)>max||a[0]!==b[0])return false;
 let p2:number[]=[],p=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c.push(v)}p2=p;p=c}
 return p[b.length]<=max}
const one=(t:string,ws:string[],own?:boolean)=>{let b=0;for(const w of ws){if(w===t)return 1;if(t.length>2&&w.startsWith(t))b=Math.max(b,.8);else if(t.length>3&&w.includes(t))b=Math.max(b,.5);else if(b<.4&&near(t,w))b=.4}
 if(b<.55&&!own){const s=syn.get(t);if(s&&ws.some(w=>s.has(w)))b=.55}return b};
/** Mark a field with true to match its own words only (no words that mean the same). */
export type Fields=[text:string,weight:number,own?:boolean][];
/** 0 means no match. `hit` is how many of the query words were found. */
export function score(ts:string[],f:Fields){let s=0,hit=0;const w=f.map(([t,k,o])=>[words(t),k,o] as const);
 for(const t of ts){let b=0;for(const[ws,k,o]of w)b=Math.max(b,one(t,ws,o)*k);if(b)hit++;s+=b}return{s,hit}}
/** Best first. Items that contain every word come first; if none do, the closest ones are returned. */
export function rank<T>(q:string,list:T[],fields:(x:T)=>Fields,every=false):T[]{
 const ts=tokens(q);if(!ts.length)return list;
 const r=list.map((x,i)=>({x,i,...score(ts,fields(x))})).filter(o=>o.hit);const top=Math.max(0,...r.map(o=>o.hit));
 const need=every||top>=ts.length?ts.length:Math.max(1,top);
 return r.filter(o=>o.hit>=need).sort((a,b)=>b.s-a.s||a.i-b.i).map(o=>o.x)}
// Words that describe a mood. They help when they match, but must not be what a shortened search is left with.
const SOFT=new Set('modern minimal minimalist simple clean beautiful aesthetic creative cute pretty elegant luxury premium trendy stylish vintage retro big small dark light'.split(' '));
/** Shorter and shorter versions of a search, for sources that need every word to match. */
export function rungs(q:string,drop:string[]=[]){const d=new Set(drop.map(stem));const raw=norm(q).split(/[^a-z0-9]+/).filter(Boolean);
 let k=raw.filter(w=>!FILL.has(stem(w))&&!d.has(stem(w)));if(!k.length)k=raw.filter(w=>!FILL.has(stem(w)));if(!k.length)k=raw;
 const o=[k.join(' ')];const hard=k.filter(w=>!SOFT.has(w));if(hard.length&&hard.length<k.length){o.push(hard.join(' '));k=hard}if(k.length>2)o.push(k.slice(-2).join(' '),k.slice(0,2).join(' '));if(k.length>1)o.push([...k].sort((a,b)=>b.length-a.length)[0]);return[...new Set(o)].filter(Boolean)}
