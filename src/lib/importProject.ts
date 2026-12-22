// Import one project file on My Projects. Each studio already writes its own backup file; this recognises which one it is and
// adds a copy to this browser. Nothing existing is replaced. Image Studio has no project file, so it is not covered.
import * as PO from './posterProjects';
import * as UI from './uiProjects';
import {blankDoc,cloneShape,D3,createShape} from './shapeProjects';
import {createBoard} from './boardProjects';
import {adoptProject} from './trace';
import {restoreBoard,uid} from './moodboard';
import {known} from './uiRender';
import {bump} from './uiTemplates';
import {adoptPlan} from './plannerStore';
import type {Studio} from './projectsHub';
export type Imported={studio:Studio;title:string;open:string;note?:string};
const MAX=60*1048576,KINDS=['text','rect','ellipse','image','poly'];
const num=(...v:unknown[])=>v.every(x=>typeof x==='number'&&Number.isFinite(x));
export async function importProject(file:{name:string;size:number;text:()=>Promise<string>}):Promise<Imported>{
 if(file.size>MAX)throw new Error('That file is larger than 60 MB, so it was not imported.');
 let j:any;try{j=JSON.parse(await file.text())}catch{throw new Error('That file is not valid JSON, so nothing was imported.')}
 const stem=file.name.replace(/(\.amelio-trace)?\.json$/i,'')||'Imported project';
 const name=(t:unknown)=>(typeof t==='string'&&t.trim()?t.trim():stem).slice(0,60);
 if(j?.kind==='amelio-trace'){const p=await adoptProject(j.project,j.assets||{});const studio:Studio=p.kind==='logo'?'Logo':'Trace';return{studio,title:p.title,open:(p.kind==='logo'?'/logo/':'/trace/')+p.id}}
 if(j?.kind==='amelio-plan'){const p=await adoptPlan(j,name);return{studio:'Plan',title:p.title,open:'/planner/'+p.id}}
 if(j?.board&&Array.isArray(j.board.items)){const b=j.board,now=Date.now(),id=uid('b');let lost=0;
  const items=b.items.filter((i:any)=>i&&typeof i.type==='string'&&i.data&&num(i.x,i.y,i.w,i.h)).map((i:any)=>{const data={...i.data};if(data.asset){lost++;delete data.asset}return{...i,data}});
  const title=name(b.title);restoreBoard({...b,id,title,items,created:now,updated:now,opened:now,archived:false});
  return{studio:'Moodboard',title,open:'/moodboard/'+id,note:lost?`${lost} uploaded file${lost===1?' is':'s are'} not inside a moodboard export, so ${lost===1?'that item is':'those items are'} empty.`:undefined}}
 if(Array.isArray(j?.pages)){const ok=j.pages.length&&num(j.w,j.h)&&j.w>0&&j.h>0&&j.pages.every((p:any)=>p&&p.bg&&Array.isArray(p.objs)&&p.objs.every((o:any)=>o&&KINDS.includes(o.k)&&num(o.x,o.y,o.w)));
  if(!ok)throw new Error('That looks like a poster file, but parts of it are damaged, so it was not imported.');
  const title=name(j.title);const id=await PO.createDoc(title,j.fmt||'custom',PO.cloneDoc({...j,famId:undefined,linked:undefined}));return{studio:'Poster',title,open:'/poster/'+id}}
 const ui=j?.v===2&&Array.isArray(j.frames)&&j.frames.length?j:Array.isArray(j?.blocks)&&j.theme?{v:2,aid:1,frames:[{id:1,name:'Screen 1',vp:j.vp,cw:j.cw,ch:j.ch,blocks:j.blocks,tpl:j.tpl,al:j.al}],theme:j.theme,comps:j.comps||[]}:null;
 if(ui){if(!ui.theme||ui.frames.some((f:any)=>!Array.isArray(f?.blocks)||f.blocks.some((b:any)=>!known(b?.c))))throw new Error('That UI / UX project uses parts this version does not have, so it was not imported.');
  const title=name(ui.title),id=UI.newId(),now=Date.now();bump(Math.max(0,...ui.frames.flatMap((f:any)=>f.blocks.map((b:any)=>b.id||0))));
  await UI.savePay(id,{...ui,title,comps:ui.comps||[]});await UI.putMeta({id,title,desc:ui.desc,platform:ui.platform,created:now,updated:now,screens:ui.frames.length,links:UI.countLinks(ui.frames)});return{studio:'UI / UX',title,open:'/uibuilder/'+id}}
 if(j?.v===2&&Array.isArray(j.g)&&Array.isArray(j.vec)||Array.isArray(j?.cells)&&Array.isArray(j.cells[0])){
  const doc=j.cells?{...blankDoc(j.cells.length),g:j.cells.map((r:unknown[])=>r.map(Boolean))}:{...blankDoc(),...j,o3:{...D3,...j.o3}};
  const title=name(j.title);const id=await createShape(title,cloneShape(doc));return{studio:'Shape',title,open:'/shape/'+id}}
 if(Array.isArray(j?.objs)&&Array.isArray(j.conns)){const title=name(j.title);const id=await createBoard(title,{...j});return{studio:'Whiteboard',title,open:'/board/'+id}}
 throw new Error('This is not a project file from an AMELIO studio. Saved-item exports are imported on the Saved page.')}
