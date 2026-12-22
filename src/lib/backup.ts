import {idbAll,idbBatch} from './io';
import {zip,unzip,crc32} from './pack';
import {settled} from './autosave';
import {fromFirst} from './shapeProjects';
import {traceStore} from './trace';
import {mbStore} from './moodboard';
import {pullCols} from './collections';
import {refreshTrash} from './trash';
import {refreshDecks} from './clientDecks';
import {keep,read,sig} from './ls';
import {FLAG,movedKey} from './recStore';
// Back up everything / Restore. One ZIP: amelio-backup.json (all records and settings) + files/ (every uploaded picture and file, as is).
// Restoring only ADDS. A project that exists here and is different comes back as a separate copy, so nothing here is ever replaced.
export const LAST='atlas.backup.last';
const MAIN='amelio-backup.json';
type Row=[string,any];type Main={app:'amelio-atlas';kind:'backup';v:1;at:number;idb:Row[];ls:Record<string,string>};
const KINDS=[{pre:'poster-proj:',one:'poster-project',idx:'poster-index'},{pre:'ui-proj:',one:'uikit-project',idx:'ui-index'},{pre:'image-proj:',one:'image-project',idx:'image-index'},{pre:'shape-proj:',one:'shape-project',idx:'shape-index'},{pre:'board-proj:',one:'board-project',idx:'board-index'},{pre:'drawing-proj:',idx:'drawing-index'},{pre:'plan-proj:',idx:'plan-index'},{pre:'trace-proj:'},{pre:'mb-proj:'}] as {pre:string;one?:string;idx?:string}[];
const OLD=['atlas.trace.v1','atlas.mb.v1','atlas.boards'];
/** Left out on purpose: temporary hand-overs, bookkeeping, and the private keys for image services. */
const skipDb=(k:string)=>k.startsWith('moved:')||k.endsWith('-handoff');
const skipLs=(k:string)=>!(k.startsWith('atlas.')||k==='poster.tour')||k==='atlas.keys'||k===LAST||k.startsWith(FLAG)||OLD.includes(k);
// ---- records <-> plain JSON. Pictures and binary data become files; anything we do not recognise stops the backup instead of being dropped quietly.
const tag=(v:unknown)=>Object.prototype.toString.call(v).slice(8,-1);
type Bin={mime:string;blob?:Blob;bytes?:Uint8Array};
function pack(v:any,bin:(b:Bin)=>number):any{
 if(v===undefined)return{$:'u'};if(v===null||typeof v==='string'||typeof v==='boolean')return v;
 if(typeof v==='number')return Number.isFinite(v)?v:{$:'n',v:String(v)};
 if(Array.isArray(v))return v.map(x=>pack(x,bin));const t=tag(v);
 if(t==='Blob'||t==='File')return{$:'b',f:bin({mime:v.type,blob:v}),t:v.type,...(t==='File'?{n:v.name}:{})};
 if(t==='ArrayBuffer')return{$:'a',c:t,f:bin({mime:'',bytes:new Uint8Array(v)})};
 if(ArrayBuffer.isView(v))return{$:'a',c:t,f:bin({mime:'',bytes:new Uint8Array(v.buffer,v.byteOffset,v.byteLength)})};
 if(t==='Date')return{$:'d',v:v.getTime()};if(t==='Map')return{$:'m',v:pack([...v],bin)};if(t==='Set')return{$:'s',v:pack([...v],bin)};
 if(t==='Object'){const o:any={};for(const k of Object.keys(v))o[k]=pack(v[k],bin);return'$' in v?{$:'o',v:o}:o}
 throw new Error('A record could not be backed up ('+t+').')}
const TA:Record<string,any>={Uint8Array,Uint8ClampedArray,Int8Array,Uint16Array,Int16Array,Uint32Array,Int32Array,Float32Array,Float64Array};
async function open(v:any,file:(n:number)=>Promise<Uint8Array>):Promise<any>{
 if(v===null||typeof v!=='object')return v;if(Array.isArray(v)){const o:any[]=[];for(const x of v)o.push(await open(x,file));return o}
 const plain=async(q:any)=>{const o:any={};for(const k of Object.keys(q))if(k!=='__proto__')o[k]=await open(q[k],file);return o};
 if(!('$' in v))return plain(v);
 switch(v.$){case'u':return undefined;case'n':return Number(v.v);case'd':return new Date(v.v);case'm':return new Map(await open(v.v,file));case's':return new Set(await open(v.v,file));case'o':return plain(v.v);
  case'b':{const u=await file(v.f) as Uint8Array<ArrayBuffer>;return v.n!==undefined?new File([u],v.n,{type:v.t}):new Blob([u],{type:v.t})}
  case'a':{const u=await file(v.f);const buf=u.slice().buffer;if(v.c==='ArrayBuffer')return buf;if(v.c==='DataView')return new DataView(buf);if(TA[v.c])return new TA[v.c](buf)}}
 throw new Error('This backup holds something this version does not know.')}
// ---- back up
const EXT:Record<string,string>={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/svg+xml':'svg','image/gif':'gif','application/pdf':'pdf'};
export type Step=(done:number,all:number)=>void;
export async function makeBackup(step?:Step):Promise<{blob:Blob;name:string;projects:number;files:number}>{
 await settled();
 const rows=(await idbAll<any>()).filter(([k])=>!skipDb(k));const bins:Bin[]=[];const bin=(b:Bin)=>bins.push(b)-1;
 const main:Main={app:'amelio-atlas',kind:'backup',v:1,at:Date.now(),idb:rows.map(([k,v])=>[k,pack(v,bin)]),ls:{}};
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i)!;if(!skipLs(k))main.ls[k]=localStorage.getItem(k)!}
 const enc=new TextEncoder();const out:Parameters<typeof zip>[0]=[{name:MAIN,data:enc.encode(JSON.stringify(main))},
  {name:'READ ME.txt',data:enc.encode('AMELIO Atlas backup\r\n\r\nTo use it: open the Atlas, go to My Projects and choose Restore, then pick this ZIP file.\r\nKeep the file as it is. The files folder holds your uploaded pictures.\r\n')}];
 let size=0;for(let i=0;i<bins.length;i++){const b=bins[i];step?.(i,bins.length);const u=b.bytes||new Uint8Array(await b.blob!.arrayBuffer());size+=u.length;out.push({name:'files/'+i+'.'+(EXT[b.mime]||'bin'),data:b.blob||u,crc:crc32(u)})}
 if(size>3.9e9||out.length>65000)throw new Error('There is more here than one backup file can hold (about 4 GB). Empty Trash or remove large projects, then try again.');
 const d=new Date(),p=(n:number)=>String(n).padStart(2,'0');
 return{blob:zip(out),name:`amelio-atlas-backup-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.zip`,projects:countProjects(rows.map(r=>r[0])),files:bins.length}}
const kindOf=(k:string)=>KINDS.find(x=>k.startsWith(x.pre)||k===x.one);
const countProjects=(keys:string[])=>keys.filter(kindOf).length;
// ---- restore
/** Same content? Ignores where you were looking and when it was last touched. */
const LOOK=['view','cam','opened','updated','tourDone'];
async function print(v:any,top=true):Promise<string>{const bins:Bin[]=[];let o=v;if(top&&tag(v)==='Object'){o={...v};LOOK.forEach(k=>delete o[k])}
 const sort=(x:any):any=>Array.isArray(x)?x.map(sort):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sort(x[k])])):x;
 const j=JSON.stringify(sort(pack(o,b=>bins.push(b)-1)));let s='';for(const b of bins){const u=b.bytes||new Uint8Array(await b.blob!.arrayBuffer());s+='|'+u.length+':'+crc32(u)}return sig(j+s)}
const same=(a:any,b:any)=>JSON.stringify(a)===JSON.stringify(b);
const ident=(x:any)=>x&&typeof x==='object'?String(x.id??x.pid??JSON.stringify(x)):JSON.stringify(x);
/** Adds what is missing. What is here always stays. */
export function merge(here:any,back:any):any{
 if(Array.isArray(here)&&Array.isArray(back)){const have=new Set(here.map(ident));return[...here,...back.filter(x=>!have.has(ident(x)))]}
 if(here&&back&&tag(here)==='Object'&&tag(back)==='Object'){const o={...here};for(const k of Object.keys(back))if(k!=='__proto__')o[k]=k in here?merge(here[k],back[k]):back[k];return o}
 return here}
const TITLE=' (from backup)';
/** For lists of whole works (decks, design systems): a different version with the same id comes back as a copy. */
async function mergeWorks(here:any[],back:any[]){const o=[...here];let add=0,copy=0,skip=0;
 for(const b of back){const h=o.find(x=>x.id===b.id);if(!h){o.push(b);add++;continue}const p=await print(b);if(p===await print(h)){skip++;continue}
  const id=b.id+'-'+p.split(':')[1];if(o.some(x=>x.id===id)){skip++;continue}o.push({...b,id,name:b.name+TITLE});copy++}
 return{list:o,add,copy,skip}}
export type Plan={at:number;add:number;copy:number;skip:number;saved:number;kept:string[]};
type Work={plan:Plan;put:Row[];ls:[string,string][]};
export type Opened={plan:Plan;apply:()=>Promise<Plan>};
async function work(idb:Row[],ls:Record<string,string>,at:number):Promise<Work>{
 const here=new Map<string,any>(await idbAll<any>());const back=new Map<string,any>(idb);const put:Row[]=[];const plan:Plan={at,add:0,copy:0,skip:0,saved:0,kept:[]};const metas=new Map<string,any[]>();
 const meta=(idx:string,m:any)=>metas.set(idx,[...(metas.get(idx)||[]),m]);
 for(const[k,v]of idb){if(skipDb(k)||KINDS.some(x=>x.idx===k))continue;const kind=kindOf(k),h=here.get(k);
  if(kind){const id=k===kind.one?'legacy':k.slice(kind.pre.length);const m=kind.idx?(back.get(kind.idx)||[]).find((x:any)=>x.id===id):null;
   if(h===undefined){put.push([k,v]);if(m)meta(kind.idx!,m);plan.add++;continue}
   const p=await print(v);if(p===await print(h)){plan.skip++;continue}
   const nid=(id==='legacy'?'old':id)+'-'+p.split(':')[1];const nk=kind.pre+nid;if(here.has(nk)){plan.skip++;continue}
   const rec=k==='shape-project'?fromFirst(v):v;if(!rec){plan.kept.push('Earlier saved shape');continue}
   const title=(m?.title||v.title||'Earlier saved project')+TITLE;put.push([nk,{...rec,title,...(kind.idx?{}:{id:nid})}]);
   if(kind.idx)meta(kind.idx,{updated:at,created:at,w:v.w||0,h:v.h||0,fmt:'custom',presetId:'custom',pages:v.pages?.length||1,screens:v.frames?.length||1,links:0,objs:v.objs?.length||0,conns:v.conns?.length||0,mode:'grid',src:'grid',info:'Shape',...m,id:nid,title});
   plan.copy++;continue}
  if(k==='client-decks'){const r=await mergeWorks(h?.decks||[],v?.decks||[]);plan.add+=r.add;plan.copy+=r.copy;plan.skip+=r.skip;if(r.add+r.copy)put.push([k,{v:1,decks:r.list}]);continue}
  if(k==='client-deck'&&(here.has('client-decks')||back.has('client-decks')))continue;
  if(h===undefined){put.push([k,v]);if(k==='logo-project')plan.add++;continue}
  if(k==='collections'||k==='poster-fams'||k==='atlas-trash'||k==='shelf-index'){const n=merge(h,v);if(!same(n,h)){put.push([k,n]);if(k==='collections')plan.saved+=refs(n)-refs(h)}continue}
  if(k==='logo-project'&&await print(h)!==await print(v))plan.kept.push('Logo Studio Classic mark')}
 if(!here.has('collections'))plan.saved+=refs(back.get('collections'));
 for(const[idx,l]of metas)put.push([idx,merge(here.get(idx)||[],l)]);
 const lsp:[string,string][]=[];
 for(const[k,v]of Object.entries(ls)){if(skipLs(k)||typeof v!=='string')continue;const cur=read(k);if(cur===null){lsp.push([k,v]);plan.saved+=count(k,v);continue}
  try{const a=JSON.parse(cur),b=JSON.parse(v);if(k==='atlas.dsystems'){const r=await mergeWorks(a,b);if(r.add+r.copy){lsp.push([k,JSON.stringify(r.list)]);plan.add+=r.add;plan.copy+=r.copy}continue}
   const n=JSON.stringify(merge(a,b));if(n!==JSON.stringify(a)){lsp.push([k,n]);plan.saved+=count(k,n)-count(k,cur)}}catch{/* a plain setting: yours stays */}}
 return{plan,put,ls:lsp}}
const refs=(c:any):number=>Object.values(c?.boards||{}).reduce((n:number,l:any)=>n+(l?.length||0),0);
const count=(k:string,s:string)=>{try{const j=JSON.parse(s);if(k==='atlas.v1')return['bookmarks','resBookmarks','palettes','pairs'].reduce((n,x)=>n+(j[x]?.length||0),0);return['atlas.fxpresets','atlas.tplfav','atlas.glossfav'].includes(k)?j.length:0}catch{return 0}};
/** Reads and checks the whole file first. Nothing changes until apply(), and apply() does everything or nothing. */
export async function openBackup(f:Blob,step?:Step):Promise<Opened>{
 let z:Awaited<ReturnType<typeof unzip>>;try{z=await unzip(f)}catch{throw new Error('That file could not be read. Choose the ZIP file made by “Back up everything”.')}
 const m=z.get(MAIN);if(!m)throw new Error('That ZIP is not an AMELIO Atlas backup.');
 let main:Main;try{main=JSON.parse(new TextDecoder().decode(await m()))}catch{throw new Error('This backup is damaged, so nothing was restored.')}
 if(main?.app!=='amelio-atlas'||!Array.isArray(main.idb))throw new Error('That ZIP is not an AMELIO Atlas backup.');
 if(main.v!==1)throw new Error('This backup was made by a newer version of the Atlas. Update the Atlas, then try again.');
 const names=new Map<number,string>();for(const n of z.keys()){const q=/^files\/(\d+)\./.exec(n);if(q)names.set(+q[1],n)}
 let done=0;const file=async(n:number)=>{const nm=names.get(n);if(!nm)throw new Error('missing');step?.(done++,names.size);return z.get(nm)!()};
 const idb:Row[]=[];try{for(const[k,v]of main.idb)idb.push([String(k),await open(v,file)])}catch{throw new Error('Part of this backup is damaged or missing, so nothing was restored.')}
 await settled();const plan=(await work(idb,main.ls||{},main.at)).plan;
 return{plan,apply:async()=>{await settled();const w=await work(idb,main.ls||{},main.at);const undo=w.ls.map(([k])=>[k,read(k)] as const);
  const back=()=>undo.forEach(([k,v])=>{if(v===null)localStorage.removeItem(k);else keep(k,v)});
  if(!w.ls.every(([k,v])=>keep(k,v))){back();throw new Error('small')}
  try{await idbBatch(w.put)}catch(e){back();throw e}
  refreshTrash();refreshDecks();await Promise.all([traceStore.pull(),mbStore.pull(),pullCols()]).catch(()=>{});
  window.dispatchEvent(new Event('atlas-store'));window.dispatchEvent(new Event('atlas-projflags'));return w.plan}}}
// ---- the older copies that the move to IndexedDB left in place
export async function oldCopies():Promise<{keys:string[];bytes:number}>{const keys:string[]=[];let bytes=0;const all=new Map(await idbAll<{sig:string;n:number}>('moved:'));
 for(const k of OLD){const raw=read(k);const m=all.get(movedKey(k));/* an empty old list is not worth mentioning */if(raw&&m?.n&&m.sig===sig(raw)){keys.push(k);bytes+=raw.length*2}}return{keys,bytes}}
export async function dropOldCopies(){for(const k of(await oldCopies()).keys)localStorage.removeItem(k)}
