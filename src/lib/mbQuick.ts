// The quick ways to fill a moodboard: picture search, one-click cards, a starter board from a sentence, and Tidy up.
import type {Draft} from '../components/MbDialogs';
import {Item,Kind,addItem,cleanUrl,createBoard,getBoard,patchBoard,parseColour,DEFSIZE} from './moodboard';
import {Found,blend,imageSources,ranksItself,unsplashUsed} from './openSources';
import {SrcId,ask,blunt,exact} from './gallerySupply';
import {Cat,loadCat,sourceLinks} from './fontcat';
import {build,mood,readable} from './palette';
import {PRE} from './readyPalettes';
// The V&A allows its pictures to be looked at, not copied into other work, so it is not asked here.
const FROM:SrcId[]=['unsplash','pexels','best','openverse','commons','cleveland','met','wellcome'];
// Words that say how it should feel or what is being made. Free collections only know what is in the picture.
const STYLE=new Set('cosy cozy calm warm cool modern minimal minimalist simple clean bold loud quiet soft beautiful aesthetic creative cute elegant luxury luxurious premium trendy stylish vintage retro playful fun friendly organic natural sustainable eco fresh young bright dark light small big local new best my our a an the for of with and in app apps website websites site web landing page poster posters flyer logo logos brand branding identity packaging package design designs redesign concept project moodboard board ui ux dashboard campaign social media post startup shop store business company studio'.split(' '));
/** What should be in the pictures: “cosy coffee shop website” becomes “coffee shop”. */
export const subject=(q:string)=>{const w=q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);const k=w.filter((x,i)=>!STYLE.has(x)||((x==='shop'||x==='store'||x==='studio')&&i>0&&!STYLE.has(w[i-1])));return k.join(' ')||w.join(' ')};
const DULL=/\b(screenshot|diagram|chart|graph|flowchart|map|logo|pdf|slide|software|certificate|coat of arms|flag|signature)\b/i;
/** Free pictures for a board. `part` hands over what has arrived so far, best first. */
export async function findPics(q:string,page:number,part:(l:Found[])=>void,live:()=>boolean):Promise<{more:boolean;failed:boolean}>{
 const have=new Set(imageSources().map(s=>s.id));const lists:Found[][]=[];let more=false,bad=0;const src=FROM.filter(s=>s==='best'||have.has(s));const core=subject(q);const jobs=src.flatMap(s=>core===q.trim().toLowerCase()||s==='unsplash'||s==='pexels'?[[s,q]]:[[s,core]]) as [SrcId,string][];
 const rank=(f:Found)=>(ranksItself(f.kind)?0:f.type==='photo'?1:2)-exact(q,f)*.5;const dull=DULL.test(q);
 await Promise.all(jobs.map(async([s,w])=>{try{const r=await ask(s,w,page);if(!live())return;more=more||r.more;lists.push(r.items);
  part(blend(core,lists).filter(f=>f.thumb&&!blunt(f,q)&&(ranksItself(f.kind)||(exact(core,f)>=.6&&(dull||!DULL.test(f.title))))).map((f,i)=>[f,rank(f)+i/400] as const).sort((a,b)=>a[1]-b[1]).map(x=>x[0]))}catch{bad++}}));
 return{more,failed:bad===src.length}}
const ratioOf=(w?:number,h?:number)=>w&&h?Math.min(2.2,Math.max(.5,w/h)):1.3;
export const PW=280;
export const picDraft=(f:Found,w=PW):Draft=>({type:'image',title:f.title,note:'',tags:[],w,h:Math.round(w/ratioOf(f.w,f.h))+26,data:{ref:'gallery',quick:true,srcId:f.id,thumb:f.thumb,full:ranksItself(f.kind)?f.full||f.thumb:f.thumb,url:f.full||f.thumb,creator:f.creator,by:f.by,kind:f.kind,license:f.license,licenseUrl:f.licenseUrl,source:f.source,alt:f.title,caption:'',fit:'cover',use:'reference'}});
/** Tells Unsplash that its photo was placed, as it asks. Does nothing for other sources. */
export const placed=(f:Found)=>unsplashUsed(f.id,f.dl);
const JOB=['Page','Card','Text','Quiet text','Main','Second'];
export const palDraft=(name:string,p:string[]):Draft=>({type:'palette',title:name,note:'',tags:[],w:PW,h:190,data:{desc:'',colors:[4,5,2,1,0].map(i=>({hex:p[i].toUpperCase(),name:JOB[i],role:['Background','Surface','Text','Text','Primary','Secondary'][i]}))}});
export const colDraft=(hex:string):Draft=>({type:'color',title:hex,note:'',tags:[],w:160,h:190,data:{hex,name:'',role:''}});
export const textDraft=(block:string,content=''):Draft=>({type:'text',title:'',note:'',tags:[],w:block==='heading'?PW*2:PW,h:block==='heading'?110:block==='bullets'?160:150,data:{block,content}});
export const fontDraft=(c:Cat,role:'Display'|'Body',text?:string):Draft=>({type:'font',title:c.family,note:'',tags:[],w:PW,h:190,data:{family:c.family,css:'',remote:c,license:c.license||'Licence not verified',source:sourceLinks(c)[0]?.[1]||'',role,text:text||(role==='Display'?'Aa Bb Cc':'The quick brown fox jumps over the lazy dog.'),size:role==='Display'?44:18,weight:role==='Display'?(c.weights.includes(700)?700:c.weights[c.weights.length-1]||400):(c.weights.includes(400)?400:c.weights[0]||400),ls:0,lh:role==='Display'?1.05:1.5,upper:false,align:'left',fg:'#171513',bg:'#F8F0E7'}});
export const linkDraft=(url:string):Draft|null=>{const u=cleanUrl(url);return u?{type:'link',title:u.hostname.replace(/^www\./,''),note:'',tags:[],w:PW,h:140,data:{url:u.href,domain:u.hostname.replace(/^www\./,''),desc:'',why:'',cat:'Inspiration',like:'',avoid:'',study:'',apply:''}}:null};
/** What pasted or dropped text should become: a colour, a picture, a link or a note. */
export function fromText(raw:string):Draft|null{const t=raw.trim();if(!t)return null;const hex=/^#|^rgb|^hsl/i.test(t)||/^[0-9a-f]{6}$/i.test(t)?parseColour(t):null;if(hex)return colDraft(hex);
 if(!/\s/.test(t)&&/^(https?:\/\/|www\.)/i.test(t)){const u=cleanUrl(t);if(u&&/\.(png|jpe?g|webp|gif|svg|avif)$/i.test(u.pathname))return{type:'image',title:decodeURIComponent(u.pathname.split('/').pop()||'Picture').replace(/\.\w+$/,''),note:'',tags:[],w:PW,h:220,data:{ref:'url',url:u.href,full:u.href,source:u.href,alt:'',caption:'',fit:'cover',use:'reference'}};if(u)return linkDraft(t)}
 const many=t.split('\n').length;return{...textDraft('note',t.slice(0,4000)),h:Math.min(420,Math.max(120,60+Math.ceil(t.length/36+many)*20))}}
/** The size of a picture file, so its card has the right shape. */
export const fileShape=(f:Blob)=>new Promise<number>(r=>{const u=URL.createObjectURL(f),i=new Image();const end=(n:number)=>{URL.revokeObjectURL(u);r(n)};i.onload=()=>end(ratioOf(i.naturalWidth,i.naturalHeight));i.onerror=()=>end(1.3);i.src=u});
/** Packs cards into even columns. Widths are made equal; pictures keep their shape. */
export function pack<T extends{type:Kind;w:number;h:number}>(list:T[],cols:number,x0:number,y0:number,w=PW,gap=20):(T&{x:number;y:number})[]{
 const hs:number[]=new Array(cols).fill(y0);return list.map(it=>{const wide=it.type==='text'&&(it as any).data?.block==='heading'&&cols>1;const span=wide?Math.min(cols,2):1;
  let c=0;if(span===2){let best=Infinity;for(let i=0;i<cols-1;i++){const t=Math.max(hs[i],hs[i+1]);if(t<best){best=t;c=i}}}else c=hs.indexOf(Math.min(...hs));
  const nw=w*span+gap*(span-1);const h=it.type==='image'||it.type==='logo'?Math.round((it.h-26)*(nw/it.w))+26:it.type==='text'?Math.round(it.h*Math.max(1,it.w/nw)):it.type==='pattern'?nw:it.h;const y=Math.max(...hs.slice(c,c+span));for(let i=c;i<c+span;i++)hs[i]=y+h+gap;return{...it,w:nw,h,x:x0+c*(w+gap),y}})}
/** Tidy up: everything that is not inside a frame is packed into columns. Frames and what is in them stay where they are. */
export function tidy(items:Item[]):Item[]{const free=items.filter(i=>i.type!=='section'&&i.type!=='label'&&!i.sec);if(!free.length)return items;const rest=items.filter(i=>!free.includes(i));
 const rank=(i:Item)=>i.type==='text'&&i.data.block==='heading'?0:1;const l=[...free].sort((a,b)=>rank(a)-rank(b)||Math.round((a.y-b.y)/200)||a.x-b.x);
 const x0=rest.length?Math.min(...rest.map(i=>i.x)):0,y0=rest.length?Math.max(...rest.map(i=>i.y+i.h))+60:0;const by=new Map(pack(l,Math.min(6,Math.max(2,Math.ceil(Math.sqrt(l.length*1.6)))),x0,y0).map(i=>[i.id,i]));return items.map(i=>by.get(i.id)||i)}
const PAIR:[RegExp,string,string][]=[[/luxur|premium|elegant|jewel|gold|refined|fashion|beauty|cosmetic|boutique|wedding/,'cormorant-garamond','jost'],[/tech|saas|startup|software|\bai\b|digital|app|dashboard/,'space-grotesk','inter'],[/play|kid|fun|toy|child|candy|game|gaming/,'baloo-2','figtree'],[/sport|bold|loud|power|fitness|active|music|club|festival/,'archivo','work-sans'],[/calm|serene|spa|well|peace|quiet|soft|yoga|health|clinic|medical/,'lora','figtree'],[/nature|organic|eco|garden|botanic|sustain|forest|farm/,'fraunces','work-sans'],[/food|restaurant|cafe|coffee|bakery|cosy|warm|tea|bar\b/,'dm-serif-display','jost'],[/editorial|culture|museum|gallery|book|magazine|paper|architect/,'playfair-display','inter']];
const loads=(u:string)=>new Promise<boolean>(r=>{const i=new Image();const t=setTimeout(()=>r(false),7000);i.onload=()=>{clearTimeout(t);r(i.naturalWidth>40)};i.onerror=()=>{clearTimeout(t);r(false)};i.src=u});
export const fontsFor=(text:string):[string,string]=>{const p=PAIR.find(([r])=>r.test(text.toLowerCase()));return p?[p[1],p[2]]:['archivo','work-sans']};
/** A palette for a sentence: by its mood words when there are some, otherwise the same ready-made one each time for the same words. */
export function colsFor(text:string):{name:string;p:string[]}{const m=mood(text);if(m)return{name:'Colours',p:readable(build(m.base,m.kind,m.dark))};const k=Object.keys(PRE);const n=[...text].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)%k.length;return{name:k[n],p:PRE[k[n]]}}
/** Makes a board from a sentence: your words as the heading, free pictures, a palette and two fonts. No text is invented. */
export async function starter(text:string,into?:string):Promise<{id:string;pics:number}>{const t=text.trim();const found:{l:Found[]}={l:[]};const until=Date.now()+9000;
 await Promise.race([findPics(t,1,l=>{found.l=l},()=>Date.now()<until),new Promise(r=>setTimeout(r,9000))]);
 const pick:Found[]=[];const per=new Map<string,number>();const k3=(f:Found)=>f.title.toLowerCase().split(/\s+/).slice(0,3).join(' ');for(const cap of[1,2,9])for(const f of found.l){if(pick.length>=13||pick.includes(f))continue;const n=Math.max(per.get(f.creator)||0,per.get(k3(f))||0);if(!ranksItself(f.kind)&&n>=cap)continue;per.set(f.creator,(per.get(f.creator)||0)+1);per.set(k3(f),(per.get(k3(f))||0)+1);pick.push(f)}
 const ok=(await Promise.all(pick.map(async f=>await loads(f.thumb)?f:null))).filter((f):f is Found=>!!f).slice(0,9);
 const cat=await loadCat().catch(()=>[] as Cat[]);const[a,b]=fontsFor(t).map(id=>cat.find(c=>c.id===id));const pal=colsFor(t);const ds:Draft[]=[textDraft('heading',t.charAt(0).toUpperCase()+t.slice(1))];
 const pics=ok.map(f=>picDraft(f));ds.push(...pics.slice(0,2),palDraft(pal.name,pal.p),...pics.slice(2,5));if(a)ds.push(fontDraft(a,'Display'));ds.push(...pics.slice(5,7));if(b)ds.push(fontDraft(b,'Body'));ds.push(...pics.slice(7));
 const board=into?getBoard(into):createBoard({title:t.slice(0,60)});if(!board)throw new Error('This board is not here any more.');
 const old=board.items;const y0=old.length?Math.max(...old.map(i=>i.y+i.h))+60:0,x0=old.length?Math.min(...old.map(i=>i.x)):0;
 for(const d of pack(ds as (Draft&{w:number;h:number})[],4,x0,y0))addItem(board.id,{type:d.type,title:d.title,note:'',tags:[],data:d.data,x:d.x,y:d.y,w:d.w,h:d.h});
 patchBoard(board.id,{tourDone:true});ok.forEach(placed);return{id:board.id,pics:ok.length}}
export {DEFSIZE};
