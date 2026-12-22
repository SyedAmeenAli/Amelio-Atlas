// Moodboard Studio data layer. Everything a project needs lives in one board record; uploaded files live in IndexedDB (never inside the JSON).
// Storage: IndexedDB 'mb-proj:<id>' = Board (this browser only, no sync). The older localStorage entry 'atlas.mb.v1' is copied over once.  IndexedDB 'mbasset:<id>' = { blob, name, type, size }.
import {useEffect,useState} from 'react';
import {idbDel,idbGet,idbSet} from './io';
import {recStore} from './recStore';
import {hex2rgb,ratio,rgb2hsl} from './colour';

export type Kind='color'|'palette'|'font'|'image'|'text'|'link'|'file'|'logo'|'pattern'|'section'|'label';
export type Item={id:string;type:Kind;title:string;x:number;y:number;w:number;h:number;z:number;sec?:string;tags:string[];note:string;at:number;data:any};
// data shapes, by type:
//  color   {hex,name,role}                          palette {colors:{hex,name,role}[],desc}
//  font    {family,css,cat?,weights?,license,source?,remote?,role,text,size,weight,ls,lh,upper,align,fg,bg}
//  image   {ref:'upload'|'url'|'gallery',asset?,url?,thumb?,full?,creator?,license?,licenseUrl?,source?,srcId?,alt,caption,fit:'cover'|'contain',use:'reference'|'layout',layoutLabel?}
//  text    {block,content,status?}                  link {url,domain,desc,why,cat,like,avoid,study,apply}
//  file    {asset,name,size,mime}                   logo {asset,variant,usage,dark?}   pattern {asset,scale,use,source}
//  section {desc,collapsed}                         label {text,line}
export type Brief={goals:string;audience:string;keywords:string;feeling:string;constraints:string;deliverables:string;competitors:string;deadline:string};
export type Decision={id:string;title:string;selected:string;reason:string;status:'Proposed'|'Selected'|'Approved'|'Rejected';date:string;related:string};
export type Check={id:string;text:string;done:boolean};
export type Board={id:string;title:string;type:string;desc:string;client:string;status:'Draft'|'In progress'|'Approved';cover?:string;created:number;updated:number;opened:number;archived?:boolean;layout:string;items:Item[];brief:Brief;decisions:Decision[];checks:Check[];cam:{x:number;y:number;k:number};tourDone?:boolean};

export const TYPES=['Website','Brand identity','Mobile app','Product','Campaign','Poster / Print','Social media','Presentation','Interior / Spatial','Event','Portfolio','Custom project'];
export const uid=(p='i')=>p+Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
const K='atlas.mb.v1';
export const emptyBrief=():Brief=>({goals:'',audience:'',keywords:'',feeling:'',constraints:'',deliverables:'',competitors:'',deadline:''});

// ---- store (one in-memory copy, shared by every component, saved with a short delay; see recStore) ----
const migrate=(b:any):Board=>({layout:'freeform',decisions:[],checks:[],items:[],cam:{x:40,y:40,k:1},status:'Draft',...b,brief:{...emptyBrief(),...(b.brief||{})}});
export const mbStore=recStore<Board>({pre:'mb-proj:',old:K,list:'boards',norm:migrate});
export const commit=mbStore.commit;export const retrySave=mbStore.retry;
export function useMB(){const{items,state}=mbStore.use();return{boards:items,state}}
export const getAllBoards=()=>mbStore.all();
export const getBoard=(id:string)=>mbStore.all().find(b=>b.id===id);
export function patchBoard(id:string,p:Partial<Board>,touch=true){const b=getBoard(id);if(!b)return;Object.assign(b,p);if(touch)b.updated=Date.now();commit()}
export function createBoard(o:{title:string;type?:string;desc?:string;client?:string;template?:string}):Board{
 const now=Date.now();const b:Board={id:uid('b'),title:o.title.trim(),type:o.type||'Custom project',desc:o.desc||'',client:o.client||'',status:'Draft',created:now,updated:now,opened:now,layout:'freeform',items:[],brief:emptyBrief(),decisions:[],checks:[],cam:{x:40,y:40,k:1}};
 const t=TEMPLATES[o.template||'blank'];if(t)applyTemplate(b,t);mbStore.set([b,...mbStore.all()]);return b}
/** Deep copies of items with new ids. A link to a section that is copied too points at the copied section; `outside` says what happens to other links. */
export function copyItems(items:Item[],outside:'keep'|'drop',ids=new Map<string,string>()):Item[]{items.forEach(i=>ids.set(i.id,uid()));
 return items.map(i=>{const c:Item=JSON.parse(JSON.stringify(i));c.id=ids.get(i.id)!;const sec=i.sec&&(ids.get(i.sec)||(outside==='keep'?i.sec:undefined));if(sec)c.sec=sec;else delete c.sec;return c})}
/** A separate copy of a board. Its section links and its chosen cover point inside the copy, never back at the original. */
export function copyBoard(s:Board,now=Date.now()):Board{const ids=new Map<string,string>();const items=copyItems(s.items,'drop',ids);const c:Board=JSON.parse(JSON.stringify({...s,items:[]}));
 return{...c,items,id:uid('b'),title:s.title+' copy',created:now,updated:now,opened:now,archived:false,cover:s.cover&&(ids.get(s.cover)||s.cover)}}
export function duplicateBoard(id:string){const s=getBoard(id);if(!s)return;const c=copyBoard(s);mbStore.set([c,...mbStore.all()]);return c}
export async function deleteBoard(id:string){const b=getBoard(id);if(!b)return;mbStore.set(mbStore.all().filter(x=>x.id!==id));for(const a of assetIds(b))if(!mbStore.all().some(o=>assetIds(o).includes(a)))await idbDel('mbasset:'+a).catch(()=>{})}
export const assetKeys=(b:Board)=>assetIds(b);
export function restoreBoard(b:Board){if(getBoard(b.id))return;mbStore.set([migrate(b),...mbStore.all()])}
const assetIds=(b:Board)=>b.items.map(i=>i.data?.asset).filter(Boolean) as string[];
export const addItem=(bid:string,it:Partial<Item>&{type:Kind;data:any})=>{const b=getBoard(bid);if(!b)return;const z=Math.max(0,...b.items.map(i=>i.z))+1;const d=DEFSIZE[it.type];const n:Item={id:uid(),title:'',tags:[],note:'',at:Date.now(),x:0,y:0,w:d[0],h:d[1],z,...it} as Item;b.items.push(n);b.updated=Date.now();commit();return n};
export const DEFSIZE:Record<Kind,[number,number]>={color:[180,200],palette:[360,230],font:[360,240],image:[320,240],text:[280,180],link:[320,200],file:[260,110],logo:[260,200],pattern:[240,240],section:[760,520],label:[260,56]};

// ---- uploaded files (IndexedDB) ----
export const ACCEPT_IMG=['image/png','image/jpeg','image/webp','image/svg+xml'];
export const MAXMB=25;
export async function saveAsset(f:File):Promise<string>{if(f.size>MAXMB*1048576)throw new Error('“'+f.name+'” is '+(f.size/1048576).toFixed(1)+' MB. The limit is '+MAXMB+' MB per file.');const id=uid('a');await idbSet('mbasset:'+id,{blob:f,name:f.name,type:f.type,size:f.size});return id}
// One address per file, shared by everything that shows it. It is given back half a minute after the last one stops, so opened boards do not pile up in memory.
const urlCache=new Map<string,string>(),shown=new Map<string,number>();
const letGo=(id:string)=>{setTimeout(()=>{const u=urlCache.get(id);if(u&&!shown.get(id)){URL.revokeObjectURL(u);urlCache.delete(id)}},30000)};
export async function assetUrl(id:string):Promise<string|null>{if(urlCache.has(id))return urlCache.get(id)!;const r=await idbGet<{blob:Blob}>('mbasset:'+id);if(!r)return null;if(urlCache.has(id))return urlCache.get(id)!;const u=URL.createObjectURL(r.blob);urlCache.set(id,u);letGo(id);return u}
export const getAsset=(id:string)=>idbGet<{blob:Blob;name:string;type:string;size:number}>('mbasset:'+id);
export function useAssetUrl(id?:string){const[u,setU]=useState<string|null>(null);useEffect(()=>{let on=true;if(!id){setU(null);return}shown.set(id,(shown.get(id)||0)+1);assetUrl(id).then(x=>on&&setU(x),()=>{});return()=>{on=false;shown.set(id,shown.get(id)!-1);letGo(id)}},[id]);return u}

// ---- tags ----
export const parseTags=(t:string)=>t.split(',').map(x=>x.trim()).filter(Boolean);
/** What a tags field shows: the typed text while it still means the same tags (so a comma or space stays put), otherwise the tags written out. */
export const tagsField=(typed:string|null,tags:string[])=>typed!=null&&JSON.stringify(parseTags(typed))===JSON.stringify(tags)?typed:tags.join(', ');

// ---- colour ----
export const normHex=(s:string):string|null=>{let h=s.trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(h))h=h.split('').map(c=>c+c).join('');return /^[0-9a-f]{6}$/i.test(h)?'#'+h.toUpperCase():null};
export const rgbStr=(hex:string)=>{const[r,g,b]=hex2rgb(hex);return`rgb(${r}, ${g}, ${b})`};
export const hslStr=(hex:string)=>{const[h,s,l]=rgb2hsl(hex2rgb(hex));return`hsl(${h}, ${s}%, ${l}%)`};
export const parseColour=(s:string):string|null=>{const t=s.trim();const h=normHex(t);if(h)return h;
 const m=t.match(/^rgb\(?\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*\)?$/i);if(m){const v=[+m[1],+m[2],+m[3]];if(v.every(x=>x<=255))return'#'+v.map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()}
 const n=t.match(/^hsl\(?\s*(\d{1,3})[\s,]+(\d{1,3})%?[\s,]+(\d{1,3})%?\s*\)?$/i);if(n){const H=+n[1]%360,S=+n[2]/100,L=+n[3]/100;if(S<=1&&L<=1){const a=S*Math.min(L,1-L);const f=(k:number)=>{const q=(k+H/30)%12;return L-a*Math.max(-1,Math.min(q-3,9-q,1))};return'#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('').toUpperCase()}}
 return null};
export const ROLES=['Primary','Secondary','Background','Surface','Text','Accent','Semantic','Other'];
/** Dark or light letters, whichever reads better; plain black or white when the softer pair is not strong enough. */
export const inkOn=(hex:string)=>{const d=ratio(hex,'#171513'),l=ratio(hex,'#F8F0E7');return Math.max(d,l)>=4.5?(d>=l?'#171513':'#F8F0E7'):ratio(hex,'#000000')>=ratio(hex,'#FFFFFF')?'#000000':'#FFFFFF'};
export const cssVars=(cols:{hex:string;name?:string;role?:string}[])=>':root{\n'+cols.map((c,i)=>`  --${(c.name||c.role||'colour-'+(i+1)).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'colour-'+(i+1)}: ${c.hex};`).join('\n')+'\n}';
export const jsonCols=(cols:{hex:string;name?:string;role?:string}[])=>JSON.stringify(cols.map(c=>({name:c.name||'',role:c.role||'',hex:c.hex,rgb:rgbStr(c.hex),hsl:hslStr(c.hex)})),null,2);

// ---- URLs ----
export function cleanUrl(s:string):URL|null{try{const t=/^https?:\/\//i.test(s.trim())?s.trim():'https://'+s.trim();const u=new URL(t);return(u.protocol==='http:'||u.protocol==='https:')&&u.hostname.includes('.')?u:null}catch{return null}}

// ---- templates (structure only: empty sections with a one-line instruction, never made-up content) ----
type Tpl={sections:[string,string][];brief?:boolean};
const S=(a:[string,string][]):Tpl=>({sections:a});
export const TEMPLATES:Record<string,Tpl>={
 blank:{sections:[]},
 website:S([['Project Brief','Goals, audience and constraints: use the Brief tab, and pin key notes here.'],['Brand Direction','Words, tone and references for the overall feeling.'],['Colour Palette','Add a palette or single colours with roles.'],['Typography','Add heading and body fonts and test them.'],['Photography & Imagery','Upload images or add from the Gallery.'],['Hero References','Hero sections you want to study.'],['Navigation','Menus and header patterns.'],['Page Layouts','Whole-page layout references.'],['UI Components','Buttons, cards, forms.'],['Motion & Interaction','Notes and links to interactions.'],['Content & Copy','Required pages and copy notes.'],['Competitor / Website Links','Add links with what to like and avoid.'],['Decisions','Pin decisions here; the full log is in the Decisions tab.'],['Final Direction','The chosen direction.']]),
 brand:S([['Brand Brief','What the brand is and needs.'],['Audience','Who it is for.'],['Personality & Voice','Tone, keywords, how it speaks.'],['Logo References','Marks you admire.'],['Logo Concepts','Your own directions.'],['Colour System','Palette with roles.'],['Typography','Typefaces and pairing.'],['Image Direction','Photography and art direction.'],['Graphic Devices','Shapes, lines and motifs.'],['Patterns & Textures','Upload patterns or textures.'],['Applications','Packaging, signage, stationery.'],['Competitor References','Brands in the same space.'],['Decisions','Pin decisions here.'],['Final Identity Direction','The chosen identity.']]),
 app:S([['Brief','What the app does and for whom.'],['Colour & Type','Palette and fonts.'],['Key Screens','Screen references.'],['Navigation & Flows','Patterns and flows.'],['Components','Buttons, lists, inputs.'],['Motion','Interaction notes.'],['Decisions','Pin decisions here.']]),
 product:S([['Brief','What the product is.'],['Materials & Textures','Surfaces and finishes.'],['Colour','Palette.'],['Typography','Fonts for labels and packaging.'],['Packaging References','Shape and structure.'],['Decisions','Pin decisions here.']]),
 poster:S([['Concept','The idea in words.'],['Colour','Palette.'],['Typography','Headline and supporting fonts.'],['Imagery','Image and illustration references.'],['Layout References','Composition studies.'],['Decisions','Pin decisions here.']]),
 social:S([['Campaign Idea','What are we saying.'],['Colour & Type','Palette and fonts.'],['Formats','Story, square, carousel.'],['Visual References','Images and layouts.'],['Copy Notes','Tone and lines.'],['Decisions','Pin decisions here.']]),
 interior:S([['Brief','The space and its use.'],['Colour & Materials','Palette and samples.'],['Furniture & Fixtures','Product references.'],['Lighting','Light references.'],['Layout Notes','Plans and flow.'],['Decisions','Pin decisions here.']]),
 portfolio:S([['About','Who you are.'],['Selected Work','Projects to feature.'],['Colour & Type','Palette and fonts.'],['Layout References','Portfolio layouts.'],['Content','Copy and case-study notes.'],['Decisions','Pin decisions here.']])};
export const TEMPLATE_LIST:[string,string,string][]=[['blank','Custom blank board','An empty board. Add anything.'],['website','Website','14 sections from brief to final direction.'],['brand','Brand identity','14 sections from brand brief to final identity.'],['app','Mobile app','Screens, flows, components.'],['product','Product / Packaging','Materials, colour, packaging.'],['poster','Poster / Campaign','Concept, type, layouts.'],['social','Social media','Formats, visuals, copy.'],['interior','Interior / Spatial','Colour, materials, lighting.'],['portfolio','Portfolio','Work, layout, content.']];
const TYPE_FOR:Record<string,string>={website:'Website',brand:'Brand identity',app:'Mobile app',product:'Product',poster:'Poster / Print',social:'Social media',interior:'Interior / Spatial',portfolio:'Portfolio'};
export const typeForTemplate=(t:string)=>TYPE_FOR[t]||'Custom project';
function applyTemplate(b:Board,t:Tpl){const cols=3,W=640,H=420,G=40;t.sections.forEach(([title,desc],i)=>{b.items.push({id:uid(),type:'section',title,x:(i%cols)*(W+G),y:Math.floor(i/cols)*(H+G),w:W,h:H,z:i,tags:[],note:'',at:Date.now(),data:{desc,collapsed:false}})})}

// ---- arrangement presets (never destructive: the caller snapshots for undo) ----
export function arrange(items:Item[],mode:string):Item[]{
 const body=items.filter(i=>i.type!=='section');const secs=items.filter(i=>i.type==='section');if(mode==='freeform')return items;
 const out=items.map(i=>({...i}));const by=new Map(out.map(i=>[i.id,i]));const baseY=secs.length?Math.max(...secs.map(s=>s.y+s.h))+80:0;const base=body.filter(i=>!i.sec);
 const put=(list:Item[],cols:number,w:number,gap:number,y0:number,mason=false)=>{const hs=new Array(cols).fill(y0);list.forEach((it,n)=>{const o=by.get(it.id)!;const c=mason?hs.indexOf(Math.min(...hs)):n%cols;const ratio=it.h/it.w;o.w=w;o.h=mason&&it.type==='image'?Math.round(w*ratio):Math.max(it.type==='color'?w:80,Math.round(w*ratio));if(!mason&&(it.type==='color'||it.type==='pattern'))o.h=w;o.x=c*(w+gap);o.y=hs[c];hs[c]+=o.h+gap})};
 if(mode==='grid')put(base,4,260,24,baseY);else if(mode==='two')put(base,2,420,28,baseY);else if(mode==='masonry')put(base,4,260,20,baseY,true);
 else if(mode==='presentation'){let y=baseY;base.forEach(it=>{const o=by.get(it.id)!;o.w=960;o.h=Math.round(960*Math.min(0.62,Math.max(.3,it.h/it.w)));o.x=0;o.y=y;y+=o.h+60})}
 return out}

// ---- exports ----
export const boardJSON=(b:Board)=>JSON.stringify({exportedFrom:'AMELIO Atlas · Moodboard Studio',version:1,exportedAt:new Date().toISOString(),board:{...b,items:b.items.map(i=>({...i,data:{...i.data,asset:i.data?.asset?{id:i.data.asset,note:'uploaded file, stored in this browser; not included in this JSON'}:undefined}}))}},null,2);
export const credits=(b:Board)=>b.items.filter(i=>i.type==='image'&&i.data.ref!=='upload'&&(i.data.creator||i.data.source)).map(i=>`${i.title||i.data.caption||'Image'}${i.data.creator?' by '+i.data.creator:''}${i.data.license?', '+i.data.license:''}${i.data.source?'. Source: '+i.data.source:''}`);
