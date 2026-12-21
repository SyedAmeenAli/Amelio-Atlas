import {CATALOG,defPreset,makeDoc} from './posterCatalog';
import {PRESETS} from './posterData';
import {TPLS} from './uiTemplates';
import {VPS} from './uiKit';
import {TEMPLATES as LOGOS,createLogo,tplById} from './logoTemplates';
import {TEMPLATES as SHAPES,} from './shapePresets';
import {docFromTemplate,createShape} from './shapeProjects';
import {TEMPLATES as BOARDS} from '../pages/Whiteboard';
import {BOARD_TPL_NAMES,createBoard} from './boardProjects';
import {BOARD} from './startConfigs';
import {createDoc} from './posterProjects';
import {tplPay,newId,savePay,putMeta,countLinks} from './uiProjects';
// ONE template catalogue, built from each studio's own template source. Counts anywhere on the site come from this list.
export type Studio='Poster'|'UI / UX'|'Logo'|'Whiteboard'|'Shape';
export const STUDIOS:Studio[]=['Poster','UI / UX','Logo','Whiteboard','Shape'];
export const STUDIO_NAME:Record<Studio,string>={Poster:'Poster Studio','UI / UX':'UI / UX Studio',Logo:'Logo Studio',Whiteboard:'Whiteboard',Shape:'Shape & Vector Lab'};
export type TRec={key:string;studio:Studio;id:string;name:string;note:string;style:string;format:string;pages:number;order:number};
const vp=(id:string)=>VPS.find(v=>v.id===id);
export const CATALOG_T:TRec[]=[
 ...CATALOG.map(e=>{const p=PRESETS.find(x=>x.id===defPreset(e));return{key:'p:'+e.id,studio:'Poster' as Studio,id:e.id,name:e.name,note:e.desc,style:e.cat,format:p?`${e.fmt} · ${p.w} × ${p.h} px`:e.fmt,pages:e.pages||1}}),
 ...TPLS.map(t=>{const v=vp(t.vp);return{key:'u:'+t.id,studio:'UI / UX' as Studio,id:t.id,name:t.name,note:t.note,style:t.dark?'Dark':'Light',format:v?`${t.vp==='iphone'||v.w<500?'Mobile':'Web'} · ${v.w} × ${v.h} px`:t.vp,pages:1}}),
 ...LOGOS.map(t=>({key:'l:'+t.id,studio:'Logo' as Studio,id:t.id,name:t.name,note:t.desc,style:t.cat,format:`Vector · ${t.w} × ${t.h}`,pages:1})),
 ...Object.keys(BOARD_TPL_NAMES).filter(id=>BOARDS[id]).map(id=>{const d=BOARDS[id]();return{key:'b:'+id,studio:'Whiteboard' as Studio,id,name:BOARD_TPL_NAMES[id],note:BOARD.samples.find(s=>s.id===id)?.note||'',style:'Board',format:`Infinite canvas · ${d.objs.length} object${d.objs.length===1?'':'s'}, ${d.conns.length} connector${d.conns.length===1?'':'s'}`,pages:1}}),
 ...SHAPES.map(t=>({key:'s:'+t.id,studio:'Shape' as Studio,id:t.id,name:t.name,note:t.desc,style:t.cat,format:t.info,pages:1}))
].map((t,i)=>({...t,order:i}));
export const byKey=(k:string)=>CATALOG_T.find(t=>t.key===k);
/** Creates a real, editable project from a template, leaving the template itself untouched. Returns the hash route to open. */
export async function createFromTemplate(t:TRec):Promise<string>{
 switch(t.studio){
  case'Poster':{const e=CATALOG.find(x=>x.id===t.id);if(!e)throw new Error('missing');const id=await createDoc(e.name,e.fmt,makeDoc(e,defPreset(e),e.pal));sessionStorage.setItem('poster-open',JSON.stringify({fresh:true}));return '/poster/'+id}
  case'UI / UX':{const u=TPLS.find(x=>x.id===t.id);if(!u)throw new Error('missing');const pay=tplPay(u.name,u.vp==='iphone'?'mobile':'desktop',[u.id]);const id=newId();const now=Date.now();await savePay(id,pay);await putMeta({id,title:pay.title||u.name,desc:pay.desc,platform:pay.platform,created:now,updated:now,screens:pay.frames.length,links:countLinks(pay.frames)});sessionStorage.setItem('ui-open',JSON.stringify({fresh:true}));return '/uibuilder/'+id}
  case'Logo':{const l=tplById(t.id);if(!l)throw new Error('missing');const p=createLogo({title:l.name,brand:'Your brand',tpl:l});return '/logo/'+p.id}
  case'Whiteboard':{const mk=BOARDS[t.id];if(!mk)throw new Error('missing');return '/board/'+await createBoard(t.name,mk())}
  case'Shape':{const s=SHAPES.find(x=>x.id===t.id);if(!s)throw new Error('missing');const d=docFromTemplate(s);const id=await createShape(s.name,{...d,title:s.name});sessionStorage.setItem('shape-open',JSON.stringify({fresh:true}));return '/shape/'+id}}}
