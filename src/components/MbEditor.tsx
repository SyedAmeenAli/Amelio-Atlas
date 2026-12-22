// The moodboard workspace: header, canvas (drag / resize / zoom / pan), Organise list, Add menu and the Details panel.
import {useEffect,useMemo,useRef,useState} from 'react';
import {softDelete} from '../lib/projectsHub';
import {createPortal} from 'react-dom';
import {ADD_MENU,Draft,ItemDialog,Modal,TagInput,previewItem} from './MbDialogs';
import {ItemStill,ItemView} from './MbItems';
import SendTo from './SendTo';
import FromWork,{FromSource} from './FromWork';
import {Work,mimeOf} from '../lib/shelf';
import {forDesign,moodItem} from '../lib/sendWork';
import {Board,Decision,Item,Kind,TYPES,addItem,arrange,boardJSON,copyItems,credits,deleteBoard,duplicateBoard,getBoard,hslStr,inkOn,patchBoard,retrySave,rgbStr,uid,useMB} from '../lib/moodboard';
import {ratio,grade} from '../lib/colour';
import {boardPng} from '../lib/mbExport';
import {download} from '../lib/io';
import {getAsset,saveAsset} from '../lib/moodboard';
import {setHandoff} from '../lib/trace';

const KIND_LABEL:Record<string,string>={color:'Colour',palette:'Palette',font:'Font',image:'Image',text:'Note',link:'Link',file:'File',logo:'Logo',pattern:'Pattern',section:'Section',label:'Label'};
const FILTERS:[string,string,Kind[]][]=[['all','All',[]],['color','Colours',['color','palette']],['font','Fonts',['font']],['image','Images',['image','pattern']],['link','Links',['link']],['text','Notes',['text']],['file','Files',['file']],['logo','Logos',['logo']],['section','Sections',['section']]];
const textOf=(i:Item)=>[i.title,i.note,i.tags.join(' '),i.type,JSON.stringify(i.data,(k,v)=>k==='remote'?undefined:v)].join(' ').toLowerCase();
const inSec=(it:Item,secs:Item[])=>{const cx=it.x+it.w/2,cy=it.y+it.h/2;return secs.filter(s=>s.id!==it.id&&cx>=s.x&&cx<=s.x+s.w&&cy>=s.y&&cy<=s.y+s.h).sort((a,c)=>a.w*a.h-c.w*c.h)[0]?.id};

export default function MbEditor({id}:{id:string}){
 const{state}=useMB();const b=getBoard(id)!;
 const[sel,setSel]=useState<string[]>([]);const[mode,setMode]=useState<'canvas'|'organise'>('canvas');const[tab,setTab]=useState<'board'|'assets'|'brief'|'decisions'>('board');const[panel,setPanel]=useState(()=>innerWidth>1100);
 const[dlg,setDlg]=useState<{kind:string;edit?:Item}|null>(null);const[menu,setMenu]=useState<''|'add'|'layout'|'export'|'more'>('');const[q,setQ]=useState('');const[flt,setFlt]=useState('all');const[toast,setToast]=useState('');const[printing,setPrinting]=useState(false);const[pngTitle,setPngTitle]=useState(true);
 const undo=useRef<string[]>([]);const redo=useRef<string[]>([]);const cvRef=useRef<HTMLDivElement>(null);const drag=useRef<any>(null);const[marq,setMarq]=useState<null|{x:number;y:number;w:number;h:number}>(null);const[,tick]=useState(0);
 const cam=b.cam;const items=b.items;const secs=items.filter(i=>i.type==='section');const selItems=items.filter(i=>sel.includes(i.id));
 const say=(m:string)=>{setToast(m);clearTimeout((say as any).t);(say as any).t=setTimeout(()=>setToast(''),3500)};
 useEffect(()=>{patchBoard(id,{opened:Date.now()},false)},[id]);
 useEffect(()=>{const f=(e:BeforeUnloadEvent)=>{if(state==='error'){e.preventDefault();e.returnValue=''}};addEventListener('beforeunload',f);return()=>removeEventListener('beforeunload',f)},[state]);
 const snap=()=>{undo.current.push(JSON.stringify(b.items));if(undo.current.length>60)undo.current.shift();redo.current=[];tick(x=>x+1)};
 const setItems=(next:Item[])=>patchBoard(id,{items:next});
 const upd=(iid:string,p:Partial<Item>)=>{const it=b.items.find(x=>x.id===iid);if(it){Object.assign(it,p,{at:Date.now()});patchBoard(id,{})}};
 const updData=(iid:string,p:any)=>{const it=b.items.find(x=>x.id===iid);if(it){it.data={...it.data,...p};patchBoard(id,{})}};
 const doUndo=()=>{const s=undo.current.pop();if(!s)return;redo.current.push(JSON.stringify(b.items));setItems(JSON.parse(s));setSel([])};
 const doRedo=()=>{const s=redo.current.pop();if(!s)return;undo.current.push(JSON.stringify(b.items));setItems(JSON.parse(s));setSel([])};
 const setCam=(c:{x:number;y:number;k:number})=>patchBoard(id,{cam:c},false);
 const view=()=>{const r=cvRef.current?.getBoundingClientRect();return{w:r?.width||800,h:r?.height||500}};
 const fit=(list=items)=>{const l=list.length?list:[];if(!l.length){setCam({x:40,y:40,k:1});return}const x0=Math.min(...l.map(i=>i.x)),y0=Math.min(...l.map(i=>i.y)),x1=Math.max(...l.map(i=>i.x+i.w)),y1=Math.max(...l.map(i=>i.y+i.h));const v=view();const k=Math.max(.1,Math.min(1.5,Math.min((v.w-80)/(x1-x0),(v.h-80)/(y1-y0))));setCam({k,x:(v.w-(x1-x0)*k)/2-x0*k,y:(v.h-(y1-y0)*k)/2-y0*k})};
 const zoomAt=(f:number,px?:number,py?:number)=>{const v=view();const cx=px??v.w/2,cy=py??v.h/2;const k=Math.max(.1,Math.min(3,cam.k*f));setCam({k,x:cx-(cx-cam.x)*(k/cam.k),y:cy-(cy-cam.y)*(k/cam.k)})};
 const centreOn=(it:Item)=>{const v=view();setCam({k:cam.k,x:v.w/2-(it.x+it.w/2)*cam.k,y:v.h/2-(it.y+it.h/2)*cam.k})};
 useEffect(()=>{const el=cvRef.current;if(!el)return;const f=(e:WheelEvent)=>{e.preventDefault();const r=el.getBoundingClientRect();const c=getBoard(id)!.cam;if(e.ctrlKey||e.metaKey){const k=Math.max(.1,Math.min(3,c.k*Math.exp(-e.deltaY*.0015)));const px=e.clientX-r.left,py=e.clientY-r.top;patchBoard(id,{cam:{k,x:px-(px-c.x)*(k/c.k),y:py-(py-c.y)*(k/c.k)}},false)}else patchBoard(id,{cam:{...c,x:c.x-e.deltaX,y:c.y-e.deltaY}},false)};el.addEventListener('wheel',f,{passive:false});return()=>el.removeEventListener('wheel',f)},[id,mode]);

 // ---- adding ----
 const place=(d:Draft):Item|undefined=>{snap();const v=view();const n=items.length;const w=d.w||undefined;const dd:any={...d};const size=w?[d.w!,d.h!]:undefined;
  const wx=(v.w/2-cam.x)/cam.k,wy=(v.h/2-cam.y)/cam.k;const it=addItem(id,{type:d.type,title:d.title,note:d.note,tags:d.tags,data:d.data,...(size?{w:size[0],h:size[1]}:{}),x:0,y:0});if(!it)return;
  const others=b.items.filter(o=>o!==it&&o.type!=='section'&&o.type!=='label');const hit=(x:number,y:number)=>others.some(o=>x<o.x+o.w+16&&x+it.w+16>o.x&&y<o.y+o.h+16&&y+it.h+16>o.y);
  let px=Math.round(wx-it.w/2),py=Math.round(wy-it.h/2);if(it.type!=='section'){outer:for(let r=0;r<14;r++)for(let c=-r;c<=r;c++)for(const rr of(Math.abs(c)===r?Array.from({length:2*r+1},(_,i)=>i-r):[-r,r])){const x=px+c*(it.w+24),y=py+rr*(it.h+24);if(!hit(x,y)){px=x;py=y;break outer}}}
  it.x=px;it.y=py;if(it.type!=='section'){const s=inSec(it,secs);if(s)it.sec=s}patchBoard(id,{});void dd;return it};
 const onSave=(d:Draft)=>{if(dlg?.edit){snap();const it=dlg.edit;Object.assign(it,{title:d.title,note:d.note,tags:d.tags,data:d.data,at:Date.now()});patchBoard(id,{});say('Saved changes.');setDlg(null);return}const it=place(d);if(it){setSel([it.id]);say('Added '+KIND_LABEL[it.type].toLowerCase()+'.')}setDlg(null)};
 const assetOf=async(w:Work)=>{const p=await forDesign(w);return{p,asset:await saveAsset(new File([p.blob],w.name+'.'+p.kind,{type:mimeOf(p.kind)}))}};
 const placeWork=async(w:Work)=>{const{p,asset}=await assetOf(w);const m=moodItem(p,asset);const it=place({...m,note:'',tags:[]} as Draft);if(it){setSel([it.id]);say(`Added “${w.name}”.`);setTimeout(()=>cvRef.current?.focus({preventScroll:true}),80)}};
 /** the newer picture in the same card. The old file is kept, so Undo brings it back. */
 const swapWork=async(iid:string,w:Work)=>{const{asset}=await assetOf(w);snap();updData(iid,{asset,ref:'upload',from:w.source})};
 const onMany=(ds:Draft[])=>{snap();let last:Item|undefined;ds.forEach(d=>{last=place(d)});setDlg(null);if(last)setSel([last.id]);say('Added '+ds.length+' item'+(ds.length===1?'':'s')+'.')};
 const remove=(ids:string[])=>{if(!ids.length)return;snap();const gone=new Set(ids);setItems(b.items.filter(i=>!gone.has(i.id)).map(i=>gone.has(i.sec||'')?{...i,sec:undefined}:i));setSel([]);say(ids.length+' removed from the board. Undo with Ctrl+Z. Original files and saved references are untouched.')};
 const dup=(ids:string[])=>{snap();const c=copyItems(b.items.filter(i=>ids.includes(i.id)),'keep').map(i=>({...i,x:i.x+30,y:i.y+30,z:Math.max(...b.items.map(o=>o.z))+1}));setItems([...b.items,...c]);setSel(c.map(i=>i.id))};
 const layer=(ids:string[],d:number)=>{snap();const zs=b.items.map(i=>i.z);ids.forEach(i=>{const it=b.items.find(o=>o.id===i);if(it)it.z=d>0?Math.max(...zs)+1:Math.min(...zs)-1});patchBoard(id,{})};
 const align=(m:string)=>{if(selItems.length<2)return;snap();const l=Math.min(...selItems.map(i=>i.x)),t=Math.min(...selItems.map(i=>i.y)),r=Math.max(...selItems.map(i=>i.x+i.w)),bt=Math.max(...selItems.map(i=>i.y+i.h));
  if(m==='left')selItems.forEach(i=>i.x=l);if(m==='top')selItems.forEach(i=>i.y=t);if(m==='hc')selItems.forEach(i=>i.x=Math.round((l+r)/2-i.w/2));if(m==='vc')selItems.forEach(i=>i.y=Math.round((t+bt)/2-i.h/2));
  if(m==='dh'||m==='dv'){const s=[...selItems].sort((a,c)=>m==='dh'?a.x-c.x:a.y-c.y);const tot=s.reduce((a,i)=>a+(m==='dh'?i.w:i.h),0);const span=m==='dh'?r-l:bt-t;const gap=(span-tot)/Math.max(1,s.length-1);let p=m==='dh'?l:t;s.forEach(i=>{if(m==='dh'){i.x=Math.round(p);p+=i.w+gap}else{i.y=Math.round(p);p+=i.h+gap}})}patchBoard(id,{})};
 const group=()=>{if(selItems.length<1)return;snap();const l=Math.min(...selItems.map(i=>i.x))-24,t=Math.min(...selItems.map(i=>i.y))-56,r=Math.max(...selItems.map(i=>i.x+i.w))+24,bt=Math.max(...selItems.map(i=>i.y+i.h))+24;const s=addItem(id,{type:'section',title:'Group',data:{desc:'',collapsed:false},x:l,y:t,w:r-l,h:bt-t});if(!s)return;s.z=Math.min(...b.items.map(i=>i.z))-1;selItems.forEach(i=>{if(i.type!=='section')i.sec=s.id});patchBoard(id,{});setSel([s.id]);say('Grouped into a section. Rename it in the Details panel.')};
 const preset=(m:string)=>{snap();setItems(arrange(b.items,m));patchBoard(id,{layout:m});setMenu('');requestAnimationFrame(()=>fit(getBoard(id)!.items));say('Arranged as '+({freeform:'freeform',grid:'an editorial grid',two:'two columns',masonry:'masonry',presentation:'a presentation'} as any)[m]+'. Undo to go back.')};

 // ---- pointer ----
 const toWorld=(cx:number,cy:number)=>{const r=cvRef.current!.getBoundingClientRect();return{x:(cx-r.left-cam.x)/cam.k,y:(cy-r.top-cam.y)/cam.k}};
 const down=(e:React.PointerEvent)=>{if(e.button!==0&&e.button!==1)return;const t=e.target as HTMLElement;if(t.closest('input,textarea,select,.mb-tools,.mb-zoom,.mb-tour'))return;const h=t.closest('[data-h]');const n=t.closest('[data-id]') as HTMLElement|null;cvRef.current?.focus();
  const it=n?b.items.find(x=>x.id===n.dataset.id):undefined;try{(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)}catch{}
  if(h&&it){drag.current={m:'resize',id:it.id,sx:e.clientX,sy:e.clientY,ow:it.w,oh:it.h,moved:false};return}
  if(it){let ids=sel;if(e.shiftKey)ids=sel.includes(it.id)?sel.filter(x=>x!==it.id):[...sel,it.id];else if(!sel.includes(it.id))ids=[it.id];setSel(ids);const mv=new Set(ids);b.items.forEach(x=>{if(x.sec&&mv.has(x.sec))mv.add(x.id)});drag.current={m:'move',sx:e.clientX,sy:e.clientY,orig:[...mv].map(i=>{const o=b.items.find(x=>x.id===i)!;return[i,o.x,o.y] as [string,number,number]}),moved:false,clicked:it.id,shift:e.shiftKey};return}
  if(e.shiftKey){drag.current={m:'marq',sx:e.clientX,sy:e.clientY};return}drag.current={m:'pan',sx:e.clientX,sy:e.clientY,ox:cam.x,oy:cam.y,moved:false}};
 const move=(e:React.PointerEvent)=>{const d=drag.current;if(!d)return;const dx=e.clientX-d.sx,dy=e.clientY-d.sy;if(!d.moved&&Math.hypot(dx,dy)<4&&d.m!=='marq')return;
  if(d.m==='pan'){d.moved=true;setCam({k:cam.k,x:d.ox+dx,y:d.oy+dy})}
  else if(d.m==='move'){if(!d.moved){snap();d.moved=true}d.orig.forEach(([i,x,y]:[string,number,number])=>{const it=b.items.find(o=>o.id===i);if(it){it.x=Math.round(x+dx/cam.k);it.y=Math.round(y+dy/cam.k)}});patchBoard(id,{})}
  else if(d.m==='resize'){if(!d.moved){snap();d.moved=true}const it=b.items.find(o=>o.id===d.id);if(it){it.w=Math.max(60,Math.round(d.ow+dx/cam.k));it.h=e.shiftKey?Math.round(it.w*d.oh/d.ow):Math.max(40,Math.round(d.oh+dy/cam.k));patchBoard(id,{})}}
  else if(d.m==='marq'){const r=cvRef.current!.getBoundingClientRect();setMarq({x:Math.min(d.sx,e.clientX)-r.left,y:Math.min(d.sy,e.clientY)-r.top,w:Math.abs(dx),h:Math.abs(dy)})}};
 const up=(e:React.PointerEvent)=>{const d=drag.current;drag.current=null;if(!d)return;
  if(d.m==='move'){if(d.moved){d.orig.forEach(([i]:[string])=>{const it=b.items.find(o=>o.id===i);if(it&&it.type!=='section'&&!(it.sec&&d.orig.some(([s]:[string])=>s===it.sec))){it.sec=inSec(it,secs)}});patchBoard(id,{})}else if(!d.shift&&sel.length>1)setSel([d.clicked])}
  else if(d.m==='pan'&&!d.moved)setSel([]);
  else if(d.m==='marq'&&marq){const a=toWorld(d.sx,d.sy),c=toWorld(e.clientX,e.clientY);const x0=Math.min(a.x,c.x),x1=Math.max(a.x,c.x),y0=Math.min(a.y,c.y),y1=Math.max(a.y,c.y);setSel(b.items.filter(i=>i.x<x1&&i.x+i.w>x0&&i.y<y1&&i.y+i.h>y0).map(i=>i.id));setMarq(null)}else setMarq(null)};
 const key=(e:React.KeyboardEvent)=>{const t=e.target as HTMLElement;if(t.closest('input,textarea,select'))return;const mod=e.ctrlKey||e.metaKey;
  if(mod&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?doRedo():doUndo()}else if(mod&&e.key.toLowerCase()==='y'){e.preventDefault();doRedo()}else if(mod&&e.key.toLowerCase()==='d'){e.preventDefault();dup(sel)}else if(mod&&e.key.toLowerCase()==='a'){e.preventDefault();setSel(items.map(i=>i.id))}
  else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove(sel)}else if(e.key==='Escape')setSel([]);
  else if(e.key==='Enter'&&sel.length===1){const it=items.find(i=>i.id===sel[0]);if(it&&it.type!=='label')setDlg({kind:it.type,edit:it})}
  else if(e.key.startsWith('Arrow')&&sel.length){e.preventDefault();snap();const s=e.shiftKey?10:1;selItems.forEach(i=>{if(e.key==='ArrowLeft')i.x-=s;if(e.key==='ArrowRight')i.x+=s;if(e.key==='ArrowUp')i.y-=s;if(e.key==='ArrowDown')i.y+=s});patchBoard(id,{})}
  else if(e.key==='+'||e.key==='=')zoomAt(1.2);else if(e.key==='-')zoomAt(1/1.2);else if(e.key==='0')fit()};
 const dbl=(e:React.MouseEvent)=>{const n=(e.target as HTMLElement).closest('[data-id]') as HTMLElement|null;if(!n)return;const it=items.find(x=>x.id===n.dataset.id);if(it&&it.type!=='label')setDlg({kind:it.type,edit:it})};

 // ---- search / filter ----
 const fk=FILTERS.find(f=>f[0]===flt)![2];const ql=q.trim().toLowerCase();
 const match=(i:Item)=>(!fk.length||fk.includes(i.type))&&(!ql||textOf(i).includes(ql));const active=!!ql||flt!=='all';

 const exportPng=async()=>{setMenu('');say('Drawing the board…');try{const r=await boardPng(b,{title:pngTitle});download(b.title.replace(/[^\w]+/g,'-')+'.png',r.blob,'image/png');say('PNG saved.'+(r.missing?' '+r.missing+' image'+(r.missing===1?' was':'s were')+' unavailable and drawn as empty boxes.':''))}catch(e:any){say('Export failed: '+(e.message||e))}};
 const exportPdf=()=>{setMenu('');setPrinting(true)};
 useEffect(()=>{if(!printing)return;document.body.classList.add('mb-printing');const done=()=>{setPrinting(false)};addEventListener('afterprint',done,{once:true});const t=setTimeout(()=>window.print(),900);return()=>{clearTimeout(t);document.body.classList.remove('mb-printing');removeEventListener('afterprint',done)}},[printing]);

 const one=selItems.length===1?selItems[0]:null;
 const secCollapsed=new Set(secs.filter(s=>s.data.collapsed).map(s=>s.id));
 const ordered=[...items].sort((a,c)=>(a.type==='section'?0:1)-(c.type==='section'?0:1)||a.z-c.z);
 const tools:[string,string,string][]=[['text','¶','Note'],['image','▣','Image'],['color','●','Colour'],['font','Aa','Font'],['link','↗','Link'],['section','▭','Section']];

 return <div className="mbp ed-page"><div className="mb-head">
  <a className="mb-back" href="#/moodboard" aria-label="Back to Moodboards">←</a>
  <input className="mb-title" aria-label="Moodboard name" value={b.title} onChange={e=>patchBoard(id,{title:e.target.value})} onBlur={e=>{if(!e.target.value.trim())patchBoard(id,{title:'Untitled moodboard'})}}/>
  <select aria-label="Project type" value={b.type} onChange={e=>patchBoard(id,{type:e.target.value})}>{TYPES.map(t=><option key={t}>{t}</option>)}</select>
  <span className={'mb-save '+state} role="status" aria-live="polite">{state==='saving'?'Saving…':state==='error'?'Save failed':'Saved'}{state==='error'&&<button className="mb-b sm" onClick={()=>retrySave()}>Retry</button>}</span>
  <div className="mb-spacer"/>
  <button className="mb-ic" aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!undo.current.length} onClick={doUndo}>↶</button><button className="mb-ic" aria-label="Redo" title="Redo (Ctrl+Y)" disabled={!redo.current.length} onClick={doRedo}>↷</button>
  <div className="mb-seg" role="group" aria-label="View"><button aria-pressed={mode==='canvas'} onClick={()=>setMode('canvas')}>Canvas</button><button aria-pressed={mode==='organise'} onClick={()=>setMode('organise')}>Organise</button></div>
  <div className="mb-pop"><button className="mb-b" aria-expanded={menu==='layout'} onClick={()=>setMenu(menu==='layout'?'':'layout')}>Layout</button>{menu==='layout'&&<div className="mb-menu" role="menu">{[['freeform','Freeform (keep as is)'],['grid','Editorial grid'],['two','Two-column board'],['masonry','Masonry images'],['presentation','Presentation']].map(([k,l])=><button role="menuitem" key={k} onClick={()=>preset(k)}>{l}</button>)}<small>Rearranging is undoable and never deletes anything.</small></div>}</div>
  <SendTo studio="Moodboard" id={id} cls="mb-b" disabled={!items.length}/>
  <div className="mb-pop"><button className="mb-b" aria-expanded={menu==='export'} onClick={()=>setMenu(menu==='export'?'':'export')}>Export</button>{menu==='export'&&<div className="mb-menu" role="menu"><label className="mb-chk"><input type="checkbox" checked={pngTitle} onChange={e=>setPngTitle(e.target.checked)}/> Include title in PNG</label><button role="menuitem" onClick={exportPng}>Board image (PNG)</button><button role="menuitem" onClick={exportPdf}>Project document (PDF)</button><button role="menuitem" onClick={()=>{setMenu('');download(b.title.replace(/[^\w]+/g,'-')+'.json',boardJSON(b),'application/json')}}>Project data (JSON)</button><small>PDF opens your browser's print window: choose “Save as PDF”. There is no share link: boards are private to this browser.</small></div>}</div>
  <div className="mb-pop"><button className="mb-ic" aria-label="More actions" aria-expanded={menu==='more'} onClick={()=>setMenu(menu==='more'?'':'more')}>⋯</button>{menu==='more'&&<div className="mb-menu right" role="menu"><button role="menuitem" onClick={()=>{setMenu('');const c=duplicateBoard(id);if(c)location.hash='#/moodboard/'+c.id}}>Duplicate board</button><button role="menuitem" onClick={()=>{setMenu('');patchBoard(id,{archived:true});location.hash='#/moodboard'}}>Archive board</button><button role="menuitem" onClick={()=>{setMenu('');patchBoard(id,{tourDone:false});setMode('canvas');say('Walkthrough reopened.')}}>Show walkthrough</button><button role="menuitem" className="dng" onClick={async()=>{setMenu('');await softDelete('Moodboard',id,b.title);location.hash='#/moodboard'}}>Delete board…</button><small>Saved in this browser only.</small></div>}</div>
  <button className="mb-b" aria-pressed={panel} onClick={()=>setPanel(!panel)}>Details</button>
 </div>
 <div className="mb-sub"><div className="mb-pop"><button className="mb-b pri" aria-haspopup="menu" aria-expanded={menu==='add'} onClick={()=>setMenu(menu==='add'?'':'add')}>+ Add</button>
   {menu==='add'&&<div className="mb-menu add" role="menu">{ADD_MENU.map(m=><button role="menuitem" key={m.k} onClick={()=>{setMenu('');setDlg({kind:m.k})}}><i aria-hidden="true">{m.icon}</i><span><b>{m.label}</b><small>{m.tip}</small></span></button>)}</div>}</div>
  <FromWork cls="mb-b" onPick={placeWork} not={{studio:'Moodboard',id}}/>
  <label className="mb-search"><span className="sr">Search this board</span><input type="search" placeholder="Search this board: titles, notes, HEX, fonts, URLs" value={q} onChange={e=>setQ(e.target.value)}/></label>
  <div className="mb-chips" role="group" aria-label="Filter by type">{FILTERS.map(([k,l])=><button key={k} className="mb-chip" aria-pressed={flt===k} onClick={()=>setFlt(k)}>{l}</button>)}</div>
  {active&&<span className="mb-count">{items.filter(match).length} of {items.length}</span>}</div>
 <div className={'mb-body'+(panel?' with-panel':'')}>
  {mode==='canvas'?<div className="mb-stage">
   <div className="mb-rail mb-tools" role="toolbar" aria-label="Quick add">{tools.map(([k,ic,l])=><button key={k} className="mb-ic" aria-label={'Add '+l.toLowerCase()} title={'Add '+l.toLowerCase()} onClick={()=>setDlg({kind:k})}>{ic}</button>)}</div>
   <div ref={cvRef} className="mb-cv" tabIndex={0} role="application" aria-label="Moodboard canvas. Arrow keys move the selected item, Delete removes it, plus and minus zoom." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key} onDoubleClick={dbl} style={{backgroundSize:24*cam.k+'px '+24*cam.k+'px',backgroundPosition:cam.x+'px '+cam.y+'px'}}>
    <div className="mb-world" style={{transform:`translate(${cam.x}px,${cam.y}px) scale(${cam.k})`}}>
     {ordered.map(it=>{if(it.sec&&secCollapsed.has(it.sec))return null;const s=sel.includes(it.id);const h=it.type==='section'&&it.data.collapsed?46:it.h;
      return <div key={it.id} data-id={it.id} className={'mb-it t-'+it.type+(s?' sel':'')+(active&&!match(it)?' dim':'')} style={{left:it.x,top:it.y,width:it.w,height:h,zIndex:it.type==='section'?0:1+it.z}} aria-label={KIND_LABEL[it.type]+': '+(it.title||it.data?.text||'')} aria-selected={s}>
       <ItemStill it={it} data={it.data} title={it.title}/>{it.type==='section'&&<button className="mb-fold" aria-label={it.data.collapsed?'Expand section':'Collapse section'} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();snap();updData(it.id,{collapsed:!it.data.collapsed})}}>{it.data.collapsed?'＋':'−'}</button>}
       {s&&sel.length===1&&<span data-h="se" className="mb-h" aria-hidden="true"/>}</div>})}
    </div>
    {marq&&<div className="mb-marq" style={{left:marq.x,top:marq.y,width:marq.w,height:marq.h}}/>}
    {!items.length&&<div className="mb-blank"><b>Your board is empty.</b><span>Press <kbd>+ Add</kbd> to add a colour, font, image, note or link. Drag the background to pan and scroll with Ctrl to zoom.</span></div>}
    {!b.tourDone&&<Tour b={b} open={k=>setDlg({kind:k})} organise={()=>setMode('organise')} done={()=>patchBoard(id,{tourDone:true},false)}/>}
    {sel.length>0&&<div className="mb-ctx mb-tools" role="toolbar" aria-label="Selected item actions">
     <b>{sel.length} selected</b>
     {one&&one.type!=='label'&&<button onClick={()=>setDlg({kind:one.type,edit:one})}>Edit</button>}
     {(one?.type==='image'||one?.type==='logo')&&<button title="Opens a copy as a faded reference in Logo Studio, ready to trace. This board item is not changed." onClick={async()=>{try{const d=one.data;const a=d.ref==='upload'?await getAsset(d.asset):null;await setHandoff({to:'logo',blob:a?.blob,url:a?undefined:(d.full||d.url||d.thumb),name:one.title||'image',title:(one.title||'Moodboard image')+' logo',source:d.source,creator:d.creator,license:d.license});location.hash='#/trace/handoff'}catch(e:any){say('Could not open in Logo Studio: '+String(e.message||e))}}}>Open in Logo Studio</button>}
     {(one?.type==='image'||one?.type==='logo')&&<button title="Opens a copy as a faded reference layer in Trace & Vector. This board item is not changed." onClick={async()=>{try{const d=one.data;const a=d.ref==='upload'?await getAsset(d.asset):null;await setHandoff({blob:a?.blob,url:a?undefined:(d.full||d.url||d.thumb),name:one.title||'image',title:(one.title||'Moodboard image')+' trace',source:d.source,creator:d.creator,license:d.license});location.hash='#/trace/handoff'}catch(e:any){say('Could not open in Trace & Vector: '+String(e.message||e))}}}>Open in Trace &amp; Vector</button>}
     {one?.type==='color'&&<button onClick={()=>navigator.clipboard?.writeText(one.data.hex).then(()=>say('Copied '+one.data.hex))}>Copy HEX</button>}
     {one?.type==='image'&&<button onClick={()=>{snap();updData(one.id,{fit:one.data.fit==='cover'?'contain':'cover'})}}>{one.data.fit==='cover'?'Fit':'Fill'}</button>}
     {one?.type==='link'&&<a href={one.data.url} target="_blank" rel="noreferrer noopener">Open ↗</a>}
     {sel.length>1&&<><button onClick={()=>align('left')}>Align left</button><button onClick={()=>align('top')}>Align top</button><button onClick={()=>align('hc')}>Centre H</button><button onClick={()=>align('vc')}>Centre V</button><button onClick={()=>align('dh')}>Space across</button><button onClick={()=>align('dv')}>Space down</button></>}
     <button onClick={group}>Group</button><button onClick={()=>layer(sel,1)}>Forward</button><button onClick={()=>layer(sel,-1)}>Back</button><button onClick={()=>dup(sel)}>Duplicate</button><button className="dng" onClick={()=>remove(sel)}>Remove</button></div>}
    <div className="mb-zoom mb-tools"><button aria-label="Zoom out" onClick={()=>zoomAt(1/1.2)}>−</button><span aria-live="polite">{Math.round(cam.k*100)}%</span><button aria-label="Zoom in" onClick={()=>zoomAt(1.2)}>＋</button><button aria-label="Fit board to view" onClick={()=>fit()}>Fit</button></div>
   </div></div>:<Organise b={b} match={match} sel={sel} setSel={setSel} edit={it=>setDlg({kind:it.type,edit:it})} remove={remove} dup={dup} upd={upd} snap={snap} active={active}/>}
  {panel&&<Details b={b} tab={tab} setTab={setTab} sel={selItems} one={one} items={items} match={match} active={active} pick={it=>{setSel([it.id]);setMode('canvas');centreOn(it)}} edit={it=>setDlg({kind:it.type,edit:it})} upd={upd} updData={updData} remove={remove} layer={layer} snap={snap} openAdd={k=>setDlg({kind:k})} say={say} swap={swapWork}/>}
 </div>
 {dlg&&<ItemDialog key={dlg.edit?.id||dlg.kind} kind={dlg.kind} initial={dlg.edit} existing={items} onSave={onSave} onMany={onMany} onClose={()=>setDlg(null)}/>}
 {toast&&<div className="mb-toast" role="status">{toast}</div>}
 {printing&&createPortal(<PrintSheet b={b}/>,document.body)}
 </div>}

function Tour({b,open,organise,done}:{b:Board;open:(k:string)=>void;organise:()=>void;done:()=>void}){
 const has=(t:string)=>b.items.some(i=>i.type===t);
 const steps:[string,boolean,()=>void][]=[['Add a colour',has('color')||has('palette'),()=>open('color')],['Choose a font',has('font'),()=>open('font')],['Add an image',has('image'),()=>open('image')],['Write a note',has('text'),()=>open('text')],['Organise the board',false,organise]];
 return <aside className="mb-tour" aria-label="Getting started"><div className="h"><b>Get started</b><button aria-label="Dismiss walkthrough" onClick={done}>×</button></div><ol>{steps.map(([l,ok,f],i)=><li key={l} className={ok?'ok':''}><button onClick={f}>{ok?'✓ ':i+1+'. '}{l}</button></li>)}</ol><button className="mb-b sm" onClick={done}>Skip</button></aside>}

function Organise({b,match,sel,setSel,edit,remove,dup,upd,snap,active}:{b:Board;match:(i:Item)=>boolean;sel:string[];setSel:(s:string[])=>void;edit:(i:Item)=>void;remove:(ids:string[])=>void;dup:(ids:string[])=>void;upd:(id:string,p:Partial<Item>)=>void;snap:()=>void;active:boolean}){
 const[group,setGroup]=useState<'type'|'section'|'none'>('section');const[sort,setSort]=useState('added');
 const rows=b.items.filter(i=>match(i)&&i.type!=='label'||(!active&&i.type==='label'));
 const sorted=[...rows].sort((a,c)=>sort==='title'?(a.title||'').localeCompare(c.title||''):sort==='type'?a.type.localeCompare(c.type):c.at-a.at);
 const secName=(i:Item)=>i.type==='section'?'Sections':(b.items.find(s=>s.id===i.sec)?.title||'Not in a section');
 const gk=(i:Item)=>group==='type'?KIND_LABEL[i.type]:group==='section'?secName(i):'All items';
 const groups=[...new Set(sorted.map(gk))];
 return <div className="mb-org"><div className="mb-row"><label>Group by <select value={group} onChange={e=>setGroup(e.target.value as any)}><option value="section">Section</option><option value="type">Type</option><option value="none">None</option></select></label><label>Sort <select value={sort} onChange={e=>setSort(e.target.value)}><option value="added">Newest</option><option value="title">Title</option><option value="type">Type</option></select></label></div>
  {!rows.length&&<p className="mb-empty">{active?'Nothing on this board matches your search.':'Nothing here yet. Use + Add to add your first item.'}</p>}
  {groups.map(g=><section key={g}><h3>{g}</h3><ul>{sorted.filter(i=>gk(i)===g).map(i=><li key={i.id} className={sel.includes(i.id)?'sel':''} onClick={()=>setSel([i.id])}>
   <span className="mb-tag">{KIND_LABEL[i.type]}</span>
   <input aria-label="Title" value={i.title} onClick={e=>e.stopPropagation()} onChange={e=>upd(i.id,{title:e.target.value})} placeholder={i.type==='color'?i.data.hex:'Untitled'}/>
   <TagInput aria-label="Tags, comma separated" tags={i.tags} onClick={e=>e.stopPropagation()} onTags={tags=>upd(i.id,{tags})} placeholder="tags"/>
   <input aria-label="Note" value={i.note} onClick={e=>e.stopPropagation()} onChange={e=>upd(i.id,{note:e.target.value})} placeholder="note"/>
   <span className="mb-row"><button className="mb-b sm" onClick={e=>{e.stopPropagation();edit(i)}}>Edit</button><button className="mb-b sm" onClick={e=>{e.stopPropagation();dup([i.id])}}>Duplicate</button><button className="mb-b sm dng" onClick={e=>{e.stopPropagation();remove([i.id])}}>Remove</button></span></li>)}</ul></section>)}
  {void snap}</div>}

function Details(p:{b:Board;tab:string;setTab:(t:any)=>void;sel:Item[];one:Item|null;items:Item[];match:(i:Item)=>boolean;active:boolean;pick:(i:Item)=>void;edit:(i:Item)=>void;upd:(id:string,x:Partial<Item>)=>void;updData:(id:string,x:any)=>void;remove:(ids:string[])=>void;layer:(ids:string[],d:number)=>void;snap:()=>void;openAdd:(k:string)=>void;say:(m:string)=>void;swap:(id:string,w:Work)=>Promise<void>}){
 const{b,tab,one}=p;const id=b.id;const brief=b.brief;const setBrief=(k:string,v:string)=>patchBoard(id,{brief:{...brief,[k]:v}});
 return <aside className="mb-panel" aria-label="Details"><div className="mb-tabs" role="tablist">{[['board','Board'],['assets','Assets'],['brief','Brief'],['decisions','Decisions']].map(([k,l])=><button role="tab" aria-selected={tab===k} key={k} onClick={()=>p.setTab(k)}>{l}</button>)}</div>
  <div className="mb-pb">{tab==='board'&&<BoardTab {...p}/>}
   {tab==='assets'&&<AssetsTab {...p}/>}
   {tab==='brief'&&<><label className="mb-f"><span>Client or brand</span><input value={b.client} onChange={e=>patchBoard(id,{client:e.target.value})}/></label><label className="mb-f"><span>Short description</span><input value={b.desc} onChange={e=>patchBoard(id,{desc:e.target.value})}/></label><label className="mb-f"><span>Status</span><select value={b.status} onChange={e=>patchBoard(id,{status:e.target.value as any})}><option>Draft</option><option>In progress</option><option>Approved</option></select></label>
    {([['goals','Project goals'],['audience','Target audience'],['keywords','Brand personality / keywords'],['feeling','Desired feeling'],['deliverables','Required deliverables'],['constraints','Constraints'],['competitors','Competitors / reference brands']] as [string,string][]).map(([k,l])=><label className="mb-f" key={k}><span>{l}</span><textarea rows={2} value={(brief as any)[k]} onChange={e=>setBrief(k,e.target.value)}/></label>)}
    <label className="mb-f"><span>Deadline</span><input type="date" value={brief.deadline} onChange={e=>setBrief('deadline',e.target.value)}/></label><p className="mb-hint">All optional. Fill them in over time; they appear in the PDF export.</p></>}
   {tab==='decisions'&&<Decisions b={b}/>}</div></aside>}

function BoardTab(p:any){
 const{b,one,items}=p;const cols=items.filter((i:Item)=>i.type==='color');const fonts=items.filter((i:Item)=>i.type==='font');const[other,setOther]=useState('');
 if(one){const d=one.data;const oc=cols.find((c:Item)=>c.id===other&&c.id!==one.id);const r=one.type==='color'&&oc?ratio(d.hex,oc.data.hex):0;
  return <><div className="mb-selhead"><span className="mb-tag">{KIND_LABEL[one.type]}</span><button className="mb-b sm" onClick={()=>p.edit(one)}>Edit</button></div>
   {d.from&&<FromSource from={d.from} onUpdate={w=>p.swap(one.id,w)}/>}
   <label className="mb-f"><span>Title</span><input value={one.title} onChange={e=>p.upd(one.id,{title:e.target.value})}/></label><label className="mb-f"><span>Project relevance note</span><textarea rows={2} value={one.note} onChange={e=>p.upd(one.id,{note:e.target.value})}/></label>
   <label className="mb-f"><span>Tags</span><TagInput key={one.id} tags={one.tags} onTags={tags=>p.upd(one.id,{tags})}/></label>
   {one.type==='color'&&<><div className="mb-vals"><code>{d.hex}</code><code>{rgbStr(d.hex)}</code><code>{hslStr(d.hex)}</code></div>{cols.length>1&&<><label className="mb-f"><span>Check contrast against</span><select value={other} onChange={e=>setOther(e.target.value)}><option value="">Choose a colour…</option>{cols.filter((c:Item)=>c.id!==one.id).map((c:Item)=><option key={c.id} value={c.id}>{c.data.name||c.data.hex} {c.data.hex}</option>)}</select></label>{oc&&<div className="mb-contrast" style={{background:oc.data.hex,color:d.hex}}><b>{r.toFixed(2)}:1</b> Sample text<small>Normal text: {grade(r)}. Large text: {grade(r,true)}. This is one pair only, not a rating of the whole palette.</small></div>}</>}</>}
   {one.type==='font'&&<p className="mb-hint">Role: {d.role}. {d.license||'Licence not verified'}. Open the <a href="#/typography">Typography lab</a> to test it further (the font is not passed across: search for it there).</p>}
   {one.type==='image'&&<p className="mb-hint">Removing it here never deletes the original.{d.from?'':<> To bring in something you made, use “From my work” above the canvas.</>}</p>}
   {one.type==='logo'&&<p className="mb-hint">{d.from?'Open the original from the link above to refine the mark, then update this card.':<>Make a mark in <a href="#/logo">Logo Studio</a>, then place it with “From my work” above the canvas.</>}</p>}
   <details className="mb-adv"><summary>Advanced: position and layer</summary><div className="mb-g2">{(['x','y','w','h'] as const).map(k=><label className="mb-f" key={k}><span>{({x:'X',y:'Y',w:'Width',h:'Height'})[k]}</span><input type="number" value={one[k]} onChange={e=>p.upd(one.id,{[k]:Math.max(k==='w'||k==='h'?40:-99999,+e.target.value)})}/></label>)}</div><div className="mb-row"><button className="mb-b sm" onClick={()=>p.layer([one.id],1)}>Bring to front</button><button className="mb-b sm" onClick={()=>p.layer([one.id],-1)}>Send to back</button></div></details>
   <button className="mb-b dng" onClick={()=>p.remove([one.id])}>Remove from board</button></>}
 if(p.sel.length>1)return <p className="mb-hint">{p.sel.length} items selected. Use the toolbar over the canvas to align, group, duplicate or remove them.</p>;
 const pal=items.filter((i:Item)=>i.type==='palette');
 return <><div className="mb-proj"><small>PROJECT</small><h3>{b.title}</h3>{b.desc&&<p>{b.desc}</p>}<div className="mb-meta"><span>{b.type}</span><span>{b.status}</span>{b.client&&<span>{b.client}</span>}</div></div>
  <h4>Colours ({cols.length+pal.reduce((n:number,i:Item)=>n+i.data.colors.length,0)})</h4>{cols.length+pal.length?<div className="mb-mini">{cols.map((c:Item)=><button key={c.id} style={{background:c.data.hex}} aria-label={c.data.name||c.data.hex} title={c.data.hex} onClick={()=>p.pick(c)}/>)}{pal.flatMap((i:Item)=>i.data.colors.map((c:any,n:number)=><button key={i.id+n} style={{background:c.hex}} aria-label={c.name||c.hex} title={c.hex} onClick={()=>p.pick(i)}/>))}<button className="add" aria-label="Add colour" onClick={()=>p.openAdd('color')}>＋</button></div>:<p className="mb-empty sm">Add a colour or build a palette from scratch.</p>}
  <h4>Typography ({fonts.length})</h4>{fonts.length?<ul className="mb-fl">{fonts.map((f:Item)=><li key={f.id}><button onClick={()=>p.pick(f)}><b>{f.data.family}</b><span>{f.data.role}</span></button></li>)}</ul>:<p className="mb-empty sm">Choose a typeface and preview it alongside your project colours.</p>}
  <Pairing fonts={fonts}/>
  <h4>Images ({items.filter((i:Item)=>i.type==='image').length})</h4>{!items.some((i:Item)=>i.type==='image')&&<p className="mb-empty sm">Add visual references from the Gallery or upload your own.</p>}
  <h4>Notes ({items.filter((i:Item)=>i.type==='text').length})</h4>{!items.some((i:Item)=>i.type==='text')&&<p className="mb-empty sm">Write down the direction, questions or decisions you want to remember.</p>}</>}
function Pairing({fonts}:{fonts:Item[]}){
 const pri=fonts.find(f=>f.data.role==='Primary'||f.data.role==='Display')||fonts[0];const sec=fonts.find(f=>f!==pri&&(f.data.role==='Secondary'||f.data.role==='Body'))||fonts.find(f=>f!==pri);const acc=fonts.find(f=>f!==pri&&f!==sec&&f.data.role==='Accent');
 if(!pri||!sec)return fonts.length===1?<p className="mb-hint">Add a second font to see a pairing preview.</p>:null;
 const mk=(f:Item|undefined,txt:string,sz:number,wt:number)=>f&&<PairLine f={f} txt={txt} sz={sz} wt={wt}/>;
 return <div className="mb-pair"><small>PAIRING PREVIEW · your fonts, your words</small>{mk(pri,'Primary: headings',28,700)}{mk(sec,'Secondary: body text reads like this across the project.',15,400)}{mk(acc,'Accent: 01 — labels',12,500)}</div>}
import {useFontFamily} from './MbItems';
function PairLine({f,txt,sz,wt}:{f:Item;txt:string;sz:number;wt:number}){const ff=useFontFamily(f.data,wt);return <div style={{fontFamily:ff,fontSize:sz,fontWeight:wt,lineHeight:1.25,margin:'6px 0'}}>{txt}</div>}

function AssetsTab(p:any){
 const rows=p.items.filter((i:Item)=>p.match(i)&&i.type!=='label');
 return <><p className="mb-hint">Every item on this board. Use the search and type chips above the canvas to narrow this list.</p>{!rows.length&&<p className="mb-empty sm">{p.active?'Nothing matches.':'No assets yet.'}</p>}
  <ul className="mb-inv">{rows.map((i:Item)=><li key={i.id}><button onClick={()=>p.pick(i)}><span className="mb-tag">{KIND_LABEL[i.type]}</span><b>{i.title||i.data?.hex||'Untitled'}</b>{i.type==='color'&&<i style={{background:i.data.hex}}/>}</button></li>)}</ul></>}

function Decisions({b}:{b:Board}){
 const id=b.id;const[nt,setNt]=useState('');const[nc,setNc]=useState('');
 const setD=(l:Decision[])=>patchBoard(id,{decisions:l});const setC=(l:Board['checks'])=>patchBoard(id,{checks:l});
 const addD=()=>{if(!nt.trim())return;setD([{id:uid('d'),title:nt.trim(),selected:'',reason:'',status:'Proposed',date:new Date().toISOString().slice(0,10),related:''},...b.decisions]);setNt('')};
 const SUG=['Brand identity','Homepage','About page','Services','Contact','Mobile screens','Design system','Social assets','Export files'];
 return <><h4>Decision log</h4><form className="mb-row" onSubmit={e=>{e.preventDefault();addD()}}><input aria-label="Decision title" placeholder="e.g. Primary typeface" value={nt} onChange={e=>setNt(e.target.value)}/><button className="mb-b sm" type="submit">Add</button></form>
  {!b.decisions.length&&<p className="mb-empty sm">Keep track of why design choices were made. Dates are set when you add a decision.</p>}
  {b.decisions.map(d=><div className="mb-dec" key={d.id}><div className="mb-row"><b>{d.title}</b><select aria-label="Status" value={d.status} onChange={e=>setD(b.decisions.map(x=>x.id===d.id?{...x,status:e.target.value as any}:x))}>{['Proposed','Selected','Approved','Rejected'].map(s=><option key={s}>{s}</option>)}</select><button className="mb-b sm dng" aria-label={'Delete decision '+d.title} onClick={()=>setD(b.decisions.filter(x=>x.id!==d.id))}>×</button></div>
   <input aria-label="Selected option" placeholder="Selected option" value={d.selected} onChange={e=>setD(b.decisions.map(x=>x.id===d.id?{...x,selected:e.target.value}:x))}/><textarea rows={2} aria-label="Reason" placeholder="Reason" value={d.reason} onChange={e=>setD(b.decisions.map(x=>x.id===d.id?{...x,reason:e.target.value}:x))}/><input aria-label="Related assets" placeholder="Related assets (names)" value={d.related} onChange={e=>setD(b.decisions.map(x=>x.id===d.id?{...x,related:e.target.value}:x))}/><small>Added {d.date}</small></div>)}
  <h4>Deliverables checklist</h4><form className="mb-row" onSubmit={e=>{e.preventDefault();if(nc.trim()){setC([...b.checks,{id:uid('c'),text:nc.trim(),done:false}]);setNc('')}}}><input aria-label="Checklist item" placeholder="Add a deliverable" value={nc} onChange={e=>setNc(e.target.value)}/><button className="mb-b sm" type="submit">Add</button></form>
  <ul className="mb-chkl">{b.checks.map(c=><li key={c.id}><label><input type="checkbox" checked={c.done} onChange={e=>setC(b.checks.map(x=>x.id===c.id?{...x,done:e.target.checked}:x))}/> <span className={c.done?'done':''}>{c.text}</span></label><button aria-label={'Remove '+c.text} onClick={()=>setC(b.checks.filter(x=>x.id!==c.id))}>×</button></li>)}</ul>
  {b.checks.length===0&&<div className="mb-sugs"><small>Quick add:</small>{SUG.map(s=><button key={s} className="mb-chip" onClick={()=>setC([...b.checks,{id:uid('c'),text:s,done:false}])}>{s}</button>)}</div>}</>}

function PrintSheet({b}:{b:Board}){
 const by=(t:Kind)=>b.items.filter(i=>i.type===t);const cr=credits(b);const br=b.brief;
 return <div className="mb-print"><section className="cover"><small>{b.type.toUpperCase()}{b.client?' · '+b.client:''}</small><h1>{b.title}</h1>{b.desc&&<p>{b.desc}</p>}<small>Status: {b.status} · Exported {new Date().toLocaleDateString()}</small></section>
  {Object.values(br).some(Boolean)&&<section><h2>Project brief</h2>{([['goals','Goals'],['audience','Audience'],['keywords','Keywords'],['feeling','Desired feeling'],['deliverables','Deliverables'],['constraints','Constraints'],['competitors','Competitors'],['deadline','Deadline']] as [keyof typeof br,string][]).filter(([k])=>br[k]).map(([k,l])=><p key={k}><b>{l}:</b> {br[k]}</p>)}</section>}
  {(by('color').length>0||by('palette').length>0)&&<section><h2>Colour</h2><div className="pc">{by('color').map(i=><div key={i.id}><i style={{background:i.data.hex}}/><b>{i.data.name||i.data.hex}</b><code>{i.data.hex}</code><code>{rgbStr(i.data.hex)}</code>{i.data.role&&<span>{i.data.role}</span>}</div>)}</div>{by('palette').map(i=><div key={i.id}><h3>{i.title}</h3><div className="pc">{i.data.colors.map((c:any,n:number)=><div key={n}><i style={{background:c.hex,color:inkOn(c.hex)}}/><b>{c.name||c.hex}</b><code>{c.hex}</code></div>)}</div></div>)}</section>}
  {by('font').length>0&&<section><h2>Typography</h2>{by('font').map(i=><div className="pf" key={i.id}><ItemView it={i}/></div>)}</section>}
  {by('image').length+by('logo').length+by('pattern').length>0&&<section><h2>Imagery and assets</h2><div className="pi">{[...by('image'),...by('logo'),...by('pattern')].map(i=><div key={i.id}><ItemView it={i}/></div>)}</div></section>}
  {by('text').length>0&&<section><h2>Notes</h2>{by('text').map(i=><div className="pn" key={i.id}><ItemView it={i}/></div>)}</section>}
  {by('link').length>0&&<section><h2>Links</h2>{by('link').map(i=><p key={i.id}><b>{i.title}</b> — {i.data.url}{i.data.why?' ('+i.data.why+')':''}</p>)}</section>}
  {b.decisions.length>0&&<section><h2>Decisions</h2>{b.decisions.map(d=><p key={d.id}><b>{d.title}</b> [{d.status}] {d.selected&&'→ '+d.selected}{d.reason&&'. '+d.reason} <small>({d.date})</small></p>)}</section>}
  {b.checks.length>0&&<section><h2>Deliverables</h2>{b.checks.map(c=><p key={c.id}>{c.done?'☑':'☐'} {c.text}</p>)}</section>}
  {cr.length>0&&<section><h2>Sources and credits</h2>{cr.map((c,i)=><p key={i}>{c}</p>)}<p><small>Fonts and images keep their own licences. Check the source before reuse.</small></p></section>}</div>}
export {previewItem,Modal};
