import {Plan} from '../../lib/planner';
import {planFromFile} from '../../lib/plannerStore';
import {imgName,mdToPlan,toMd} from '../../lib/plannerText';
import {unzip,zip} from '../../lib/pack';
// Files in and out: Markdown on its own, or a ZIP with the pictures next to it.
export const slug=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'').slice(0,60)||'plan';
export async function mdFile(p:Plan):Promise<{name:string;blob:Blob}>{
 const n=slug(p.title),md=toMd(p);const pics=[...new Set(p.blocks.map(b=>b.img).filter((k):k is string=>!!k&&!!p.images[k]))];if(!pics.length)return{name:n+'.md',blob:new Blob([md],{type:'text/markdown'})};
 const out=[{name:n+'.md',data:new TextEncoder().encode(md)}];for(const k of pics)out.push({name:imgName(p,k),data:new Uint8Array(await p.images[k].arrayBuffer())});return{name:n+'.zip',blob:zip(out)}}
const TYPE:Record<string,string>={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',svg:'image/svg+xml',avif:'image/avif'};
/** Opens a Markdown file, a ZIP made by this Planner, or a plan project file. Throws a sentence that can be shown as it is. */
export async function readPlanFile(f:File):Promise<{plan:Plan;note?:string}>{
 const stem=f.name.replace(/\.[^.]+$/,'')||'Imported plan';if(f.size>120*1048576)throw new Error('That file is larger than 120 MB, so it was not imported.');
 if(/\.json$/i.test(f.name)){let j;try{j=JSON.parse(await f.text())}catch{throw new Error('That file is not valid JSON, so nothing was imported.')}if(j?.kind!=='amelio-plan')throw new Error('That is not a plan. Import other projects in My Projects.');return{plan:planFromFile(j)}}
 if(/\.zip$/i.test(f.name)){let z:Map<string,()=>Promise<Uint8Array>>;try{z=await unzip(f)}catch{throw new Error('That ZIP could not be read. It may be damaged.')}
  const md=[...z.keys()].find(k=>/\.(md|markdown)$/i.test(k)&&!k.startsWith('__MACOSX'));if(!md)throw new Error('There is no Markdown file inside that ZIP.');
  const files=new Map<string,Blob>();const text=new TextDecoder().decode(await z.get(md)!());const base=md.replace(/[^/]*$/,'');for(const[k,get]of z){const t=TYPE[k.split('.').pop()!.toLowerCase()];if(t&&k.startsWith(base)&&text.includes(k.slice(base.length)))files.set(k.slice(base.length),new Blob([await get() as BlobPart],{type:t}))}
  return{plan:mdToPlan(text,stem,files)}}
 const text=await f.text();if(text.slice(0,4000).includes('\0'))throw new Error('That is not a text file, so nothing was imported.');
 const plan=mdToPlan(text,stem);const lost=plan.blocks.filter(b=>b.text.startsWith('Picture not included: ')).length;return{plan,note:lost?`Imported. ${lost} picture${lost===1?' is':'s are'} not inside a Markdown file, so ${lost===1?'its place is':'their places are'} marked in the notes.`:undefined}}
