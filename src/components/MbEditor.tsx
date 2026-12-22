// The moodboard workspace: header, canvas (drag / resize / zoom / pan), Organise list, Add menu and the Details panel.
import {useEffect,useMemo,useRef,useState} from 'react';
import {softDelete} from '../lib/projectsHub';
import {createPortal} from 'react-dom';
import {Draft,ItemDialog,Modal,TagInput,previewItem} from './MbDialogs';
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
import MbAdd,{DND,Tab} from './MbAdd';
import {fileShape,fromText,palDraft,starter,textDraft,tidy,pack,PW} from '../lib/mbQuick';
import {extractFrom,rolesFrom} from '../lib/extract';
import {readable} from '../lib/palette';
import {ACCEPT_IMG,assetUrl} from '../lib/moodboard';
import Icon from './Icons';

const KIND_LABEL:Record<string,string>={color:'Colour',palette:'Palette',font:'Font',image:'Image',text:'Note',link:'Link',file:'File',logo:'Logo',pattern:'Pattern',section:'Section',label:'Label'};
const FILTERS:[string,string,Kind[]][]=[['all','All',[]],['color','Colours',['color','palette']],['font','Fonts',['font']],['image','Images',['image','pattern']],['link','Links',['link']],['text','Notes',['text']],['file','Files',['file']],['logo','Logos',['logo']],['section','Sections',['section']]];
const textOf=(i:Item)=>[i.title,i.note,i.tags.join(' '),i.type,JSON.stringify(i.data,(k,v)=>k==='remote'?undefined:v)].join(' ').toLowerCase();
const inSec=(it:Item,secs:Item[])=>{const cx=it.x+it.w/2,cy=it.y+it.h/2;return secs.filter(s=>s.id!==it.id&&cx>=s.x&&cx<=s.x+s.w&&cy>=s.y&&cy<=s.y+s.h).sort((a,c)=>a.w*a.h-c.w*c.h)[0]?.id};

export default function MbEditor({id}:{id:string}){
 const{state}=useMB();const b=getBoard(id)!;
 const[sel,setSel]=useState<string[]>([]);const[mode,setMode]=useState<'canvas'|'organise'>('canvas');const[tab,setTab]=useState<'board'|'assets'|'brief'|'decisions'>('board');const[panel,setPanel]=useState(false);const[shelf,setShelf]=useState(()=>innerWidth>900);const[at,setAt]=useState<Tab>('pics');const[editing,setEditing]=useState<string|null>(null);const[over,setOver]=useState(false);const[find,setFind]=useState(false);
 const[dlg,setDlg]=useState<{kind:string;edit?:Item}|null>(null);const[menu,setMenu]=useState<''|'export'|'more'|'sel'>('');const[q,setQ]=useState('');const[flt,setFlt]=useState('all');const[toast,setToast]=useState('');const[printing,setPrinting]=useState(false);const[pngTitle,setPngTitle]=useState(true);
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
 // a board that was never moved opens with everything in sight
 useEffect(()=>{const n=getBoard(id);if(n&&n.items.length&&n.cam.k===1&&n.cam.x===40&&n.cam.y===40)requestAnimationFrame(()=>fit(getBoard(id)?.items||[]))},[id]);// eslint-disable-line react-hooks/exhaustive-deps
 const zoomAt=(f:number,px?:number,py?:number)=>{const v=view();const cx=px??v.w/2,cy=py??v.h/2;const k=Math.max(.1,Math.min(3,cam.k*f));setCam({k,x:cx-(cx-cam.x)*(k/cam.k),y:cy-(cy-cam.y)*(k/cam.k)})};
 const centreOn=(it:Item)=>{const v=view();setCam({k:cam.k,x:v.w/2-(it.x+it.w/2)*cam.k,y:v.h/2-(it.y+it.h/2)*cam.k})};
 useEffect(()=>{const el=cvRef.current;if(!el)return;const f=(e:WheelEvent)=>{e.preventDefault();const r=el.getBoundingClientRect();const c=getBoard(id)!.cam;if(e.ctrlKey||e.metaKey){const k=Math.max(.1,Math.min(3,c.k*Math.exp(-e.deltaY*.0015)));const px=e.clientX-r.left,py=e.clientY-r.top;patchBoard(id,{cam:{k,x:px-(px-c.x)*(k/c.k),y:py-(py-c.y)*(k/c.k)}},false)}else patchBoard(id,{cam:{...c,x:c.x-e.deltaX,y:c.y-e.deltaY}},false)};el.addEventListener('wheel',f,{passive:false});return()=>el.removeEventListener('wheel',f)},[id,mode]);

 // ---- adding ----
 const place=(d:Draft,spot?:{x:number;y:number},quiet=false):Item|undefined=>{if(!quiet)snap();const v=view();const n=items.length;const w=d.w||undefined;const dd:any={...d};const size=w?[d.w!,d.h!]:undefined;
  const wx=(v.w/2-cam.x)/cam.k,wy=(v.h/2-cam.y)/cam.k;const it=addItem(id,{type:d.type,title:d.title,note:d.note,tags:d.tags,data:d.data,...(size?{w:size[0],h:size[1]}:{}),x:0,y:0});if(!it)return;
  const others=b.items.filter(o=>o!==it&&o.type!=='label'&&(o.type!=='section'));const hit=(x:number,y:number)=>others.some(o=>x<o.x+o.w+16&&x+it.w+16>o.x&&y<o.y+o.h+16&&y+it.h+16>o.y);
  let px=Math.round(wx-it.w/2),py=Math.round(wy-it.h/2);if(spot){px=Math.round(spot.x-it.w/2);py=Math.round(spot.y-it.h/2)}else if(it.type!=='section'){outer:for(let r=0;r<14;r++)for(let c=-r;c<=r;c++)for(const rr of(Math.abs(c)===r?Array.from({length:2*r+1},(_,i)=>i-r):[-r,r])){const x=px+c*(it.w+24),y=py+rr*(it.h+24);if(!hit(x,y)){px=x;py=y;break outer}}}
  it.x=px;it.y=py;if(it.type!=='section'){const s=inSec(it,secs);if(s)it.sec=s}patchBoard(id,{});void dd;const sx=it.x*cam.k+cam.x,sy=it.y*cam.k+cam.y;if(!spot&&(sx<0||sy<0||sx+it.w*cam.k>v.w||sy+it.h*cam.k>v.h))requestAnimationFrame(()=>fit(getBoard(id)!.items));return it};
 const add=(d:Draft,spot?:{x:number;y:number})=>{const it=place(d,spot);if(!it)return;setSel([it.id]);if(it.type==='text'&&!it.data.content)setEditing(it.id);if(innerWidth<=900)setShelf(false)};
 /** pictures become cards in their own shape; any other file is kept as a file card */
 const addFiles=async(fs:File[],spot?:{x:number;y:number})=>{if(!fs.length)return;snap();const errs:string[]=[];let n=0;for(const f of fs)try{const pic=ACCEPT_IMG.includes(f.type);const asset=await saveAsset(f);const r=pic?await fileShape(f):1;const nm=f.name.replace(/\.[^.]+$/,'');
   place(pic?{type:'image',title:nm,note:'',tags:[],w:PW,h:Math.round(PW/r),data:{ref:'upload',quick:true,asset,alt:f.name,caption:'',fit:'cover',use:'reference'}}:{type:'file',title:f.name,note:'',tags:[],data:{asset,name:f.name,size:f.size,mime:f.type}},spot&&{x:spot.x+n*30,y:spot.y+n*30},true);n++}catch(e){errs.push((e as Error).message||f.name+' could not be added.')}
  if(n>2&&!spot)requestAnimationFrame(()=>fit(getBoard(id)!.items));say(errs[0]||(n===1?'Added.':n+' files added.'));if(innerWidth<=900)setShelf(false)};
 const drop=(e:React.DragEvent)=>{e.preventDefault();setOver(false);const w=toWorld(e.clientX,e.clientY);if(e.dataTransfer.files.length){void addFiles([...e.dataTransfer.files],w);return}const c=e.dataTransfer.getData(DND);if(c){try{add(JSON.parse(c),w)}catch{/* not one of our cards */}return}const d=fromText(e.dataTransfer.getData('text/uri-list').split('\n')[0]||e.dataTransfer.getData('text/plain'));if(d)add(d,w)};
 const pasteR=useRef<(e:ClipboardEvent)=>void>(()=>{});pasteR.current=e=>{if(dlg||editing||mode!=='canvas'||(e.target as HTMLElement)?.closest?.('input,textarea,select,[contenteditable]')||document.querySelector('[role=dialog]'))return;const fs=[...(e.clipboardData?.files||[])];if(fs.length){e.preventDefault();void addFiles(fs);return}const d=fromText(e.clipboardData?.getData('text/plain')||'');if(d){e.preventDefault();add(d);say('Pasted.')}};
 useEffect(()=>{const f=(e:ClipboardEvent)=>pasteR.current(e);window.addEventListener('paste',f);return()=>window.removeEventListener('paste',f)},[]);
 const tidyAll=()=>{if(!items.length)return;snap();setItems(tidy(b.items));requestAnimationFrame(()=>fit(getBoard(id)!.items));say('Tidied up. Undo brings the old places back.')};
 const tidySel=()=>{if(selItems.length<2)return;snap();const l=selItems.filter(i=>i.type!=='section');const x=Math.min(...l.map(i=>i.x)),y=Math.min(...l.map(i=>i.y));const m=new Map(pack([...l].sort((a,c)=>Math.round((a.y-c.y)/200)||a.x-c.x),Math.min(4,Math.max(2,Math.ceil(Math.sqrt(l.length)))),x,y).map(i=>[i.id,i]));setItems(b.items.map(i=>m.get(i.id)||i))};
 const picColours=async(it:Item)=>{try{const d=it.data;const u=d.asset?await assetUrl(d.asset):(d.thumb||d.full||d.url);if(!u)throw 0;const im=await new Promise<HTMLImageElement>((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=u});const r=extractFrom(im,{count:10,skipWhite:true,skipBlack:false});if(!r.length)throw 0;const n=place(palDraft('From “'+(it.title||'picture').slice(0,28)+'”',readable(rolesFrom(r))),{x:it.x+it.w+24+PW/2,y:it.y+95});if(n)setSel([n.id]);say('Colours added next to the picture.')}catch{say('The website of this picture does not allow its colours to be read. Download the picture and upload it here.')}};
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
 const down=(e:React.PointerEvent)=>{if(e.button!==0&&e.button!==1)return;const t=e.target as HTMLElement;if(t.closest('input,textarea,select,.mb-tools,.mb-zoom,.mb-blank'))return;if(menu)setMenu('');const h=t.closest('[data-h]');const n=t.closest('[data-id]') as HTMLElement|null;cvRef.current?.focus();
  const it=n?b.items.find(x=>x.id===n.dataset.id):undefined;try{(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)}catch{}
  if(h&&it){drag.current={m:'resize',id:it.id,sx:e.clientX,sy:e.clientY,ow:it.w,oh:it.h,moved:false};return}
  if(it){let ids=sel;if(e.shiftKey)ids=sel.includes(it.id)?sel.filter(x=>x!==it.id):[...sel,it.id];else if(!sel.includes(it.id))ids=[it.id];setSel(ids);const mv=new Set(ids);b.items.forEach(x=>{if(x.sec&&mv.has(x.sec))mv.add(x.id)});drag.current={m:'move',sx:e.clientX,sy:e.clientY,orig:[...mv].map(i=>{const o=b.items.find(x=>x.id===i)!;return[i,o.x,o.y] as [string,number,number]}),moved:false,clicked:it.id,shift:e.shiftKey};return}
  if(e.shiftKey){drag.current={m:'marq',sx:e.clientX,sy:e.clientY};return}drag.current={m:'pan',sx:e.clientX,sy:e.clientY,ox:cam.x,oy:cam.y,moved:false}};
 const move=(e:React.PointerEvent)=>{const d=drag.current;if(!d)return;const dx=e.clientX-d.sx,dy=e.clientY-d.sy;if(!d.moved&&Math.hypot(dx,dy)<4&&d.m!=='marq')return;
  if(d.m==='pan'){d.moved=true;setCam({k:cam.k,x:d.ox+dx,y:d.oy+dy})}
  else if(d.m==='move'){if(!d.moved){snap();d.moved=true}d.orig.forEach(([i,x,y]:[string,number,number])=>{const it=b.items.find(o=>o.id===i);if(it){it.x=Math.round(x+dx/cam.k);it.y=Math.round(y+dy/cam.k)}});patchBoard(id,{})}
  else if(d.m==='resize'){if(!d.moved){snap();d.moved=true}const it=b.items.find(o=>o.id===d.id);if(it){it.w=Math.max(60,Math.round(d.ow+dx/cam.k));it.h=e.shiftKey!==(it.type==='image')?Math.max(40,Math.round(it.w*d.oh/d.ow)):Math.max(40,Math.round(d.oh+dy/cam.k));patchBoard(id,{})}}
  else if(d.m==='marq'){const r=cvRef.current!.getBoundingClientRect();setMarq({x:Math.min(d.sx,e.clientX)-r.left,y:Math.min(d.sy,e.clientY)-r.top,w:Math.abs(dx),h:Math.abs(dy)})}};
 const up=(e:React.PointerEvent)=>{const d=drag.current;drag.current=null;if(!d)return;
  if(d.m==='move'){if(d.moved){d.orig.forEach(([i]:[string])=>{const it=b.items.find(o=>o.id===i);if(it&&it.type!=='section'&&!(it.sec&&d.orig.some(([s]:[string])=>s===it.sec))){it.sec=inSec(it,secs)}});patchBoard(id,{})}else if(!d.shift&&sel.length>1)setSel([d.clicked])}
  else if(d.m==='pan'&&!d.moved)setSel([]);
  else if(d.m==='marq'&&marq){const a=toWorld(d.sx,d.sy),c=toWorld(e.clientX,e.clientY);const x0=Math.min(a.x,c.x),x1=Math.max(a.x,c.x),y0=Math.min(a.y,c.y),y1=Math.max(a.y,c.y);setSel(b.items.filter(i=>i.x<x1&&i.x+i.w>x0&&i.y<y1&&i.y+i.h>y0).map(i=>i.id));setMarq(null)}else setMarq(null)};
 const key=(e:React.KeyboardEvent)=>{const t=e.target as HTMLElement;if(t.closest('input,textarea,select'))return;const mod=e.ctrlKey||e.metaKey;
  if(mod&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?doRedo():doUndo()}else if(mod&&e.key.toLowerCase()==='y'){e.preventDefault();doRedo()}else if(mod&&e.key.toLowerCase()==='d'){e.preventDefault();dup(sel)}else if(mod&&e.key.toLowerCase()==='a'){e.preventDefault();setSel(items.map(i=>i.id))}
  else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove(sel)}else if(e.key==='Escape')setSel([]);
  else if(e.key==='Enter'&&sel.length===1){e.preventDefault();const it=items.find(i=>i.id===sel[0]);if(it)edit(it)}
  else if(e.key.startsWith('Arrow')&&sel.length){e.preventDefault();snap();const s=e.shiftKey?10:1;selItems.forEach(i=>{if(e.key==='ArrowLeft')i.x-=s;if(e.key==='ArrowRight')i.x+=s;if(e.key==='ArrowUp')i.y-=s;if(e.key==='ArrowDown')i.y+=s});patchBoard(id,{})}
  else if(e.key==='+'||e.key==='=')zoomAt(1.2);else if(e.key==='-')zoomAt(1/1.2);else if(e.key==='0')fit()};
 const edit=(it:Item)=>{if(it.type==='text')setEditing(it.id);else setDlg({kind:it.type,edit:it})};
 /** two clicks on a card edit it; two clicks on empty space start a note there */
 const dbl=(e:React.MouseEvent)=>{const t=e.target as HTMLElement;if(t.closest('.mb-tools,.mb-zoom,.mb-blank,textarea,button,a'))return;const n=t.closest('[data-id]') as HTMLElement|null;const it=n&&items.find(x=>x.id===n.dataset.id);if(it&&it.type!=='section')edit(it);else if(it)setDlg({kind:it.type,edit:it});else add(textDraft('note'),toWorld(e.clientX,e.clientY))};

 // ---- search / filter ----
 const fk=FILTERS.find(f=>f[0]===flt)![2];const ql=q.trim().toLowerCase();
 const match=(i:Item)=>(!fk.length||fk.includes(i.type))&&(!ql||textOf(i).includes(ql));const active=!!ql||flt!=='all';

 const exportPng=async()=>{setMenu('');say('Drawing the board…');try{const r=await boardPng(b,{title:pngTitle});download(b.title.replace(/[^\w]+/g,'-')+'.png',r.blob,'image/png');say('PNG saved.'+(r.missing?' '+r.missing+' image'+(r.missing===1?' was':'s were')+' unavailable and drawn as empty boxes.':''))}catch(e:any){say('Export failed: '+(e.message||e))}};
 const exportPdf=()=>{setMenu('');setPrinting(true)};
 const toTrace=async(it:Item,logo:boolean)=>{setMenu('');try{const d=it.data;const a=d.ref==='upload'||it.type==='logo'?await getAsset(d.asset):null;await setHandoff({...(logo?{to:'logo' as const}:{}),blob:a?.blob,url:a?undefined:(d.full||d.url||d.thumb),name:it.title||'image',title:(it.title||'Moodboard image')+(logo?' logo':' trace'),source:d.source,creator:d.creator,license:d.license});location.hash='#/trace/handoff'}catch(e:any){say('It could not be opened there: '+String(e.message||e))}};
 useEffect(()=>{if(!printing)return;document.body.classList.add('mb-printing');const done=()=>{setPrinting(false)};addEventListener('afterprint',done,{once:true});const t=setTimeout(()=>window.print(),900);return()=>{clearTimeout(t);document.body.classList.remove('mb-printing');removeEventListener('afterprint',done)}},[printing]);

 const one=selItems.length===1?selItems[0]:null;
 const secCollapsed=new Set(secs.filter(s=>s.data.collapsed).map(s=>s.id));
 const ordered=[...items].sort((a,c)=>(a.type==='section'?0:1)-(c.type==='section'?0:1)||a.z-c.z);
 const M=({on,children,dng}:{on:()=>void;children:any;dng?:boolean})=><button role="menuitem" className={dng?'dng':''} onClick={()=>{setMenu('');on()}}>{children}</button>;
 return <div className="mbp ed-page" onKeyDown={e=>{if(e.key==='Escape'&&menu){e.stopPropagation();setMenu('')}}}><div className="mb-head">
  <a className="mb-back" href="#/moodboard" aria-label="Back to Moodboards">←</a>
  <input className="mb-title" aria-label="Moodboard name" value={b.title} onChange={e=>patchBoard(id,{title:e.target.value})} onBlur={e=>{if(!e.target.value.trim())patchBoard(id,{title:'Untitled moodboard'})}}/>
  <span className={'mb-save '+state} role="status" aria-live="polite">{state==='saving'?'Saving…':state==='error'?'Save failed':'Saved'}{state==='error'&&<button className="mb-b sm" onClick={()=>retrySave()}>Retry</button>}</span>
  <div className="mb-spacer"/>
  <button className="mb-ic" aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!undo.current.length} onClick={doUndo}>↶</button><button className="mb-ic" aria-label="Redo" title="Redo (Ctrl+Y)" disabled={!redo.current.length} onClick={doRedo}>↷</button>
  {mode==='organise'?<button className="mb-b" onClick={()=>setMode('canvas')}>Back to the board</button>:<button className="mb-b" disabled={items.length<2} title="Puts every loose card into neat columns" onClick={tidyAll}><Icon n="grid" s={15}/> <span>Tidy up</span></button>}
  <SendTo studio="Moodboard" id={id} cls="mb-b" disabled={!items.length}/>
  <div className="mb-pop"><button className="mb-b pri" aria-haspopup="menu" aria-expanded={menu==='export'} disabled={!items.length} onClick={()=>setMenu(menu==='export'?'':'export')}>Download</button>{menu==='export'&&<div className="mb-menu right" role="menu"><button role="menuitem" onClick={exportPng}><b>Picture (PNG)</b><small>The whole board as one image</small></button><button role="menuitem" onClick={exportPdf}><b>Document (PDF)</b><small>Opens the print window. Choose “Save as PDF”</small></button><button role="menuitem" onClick={()=>{setMenu('');download(b.title.replace(/[^\w]+/g,'-')+'.json',boardJSON(b),'application/json')}}><b>Project data (JSON)</b><small>For backup or developers</small></button><label className="mb-chk"><input type="checkbox" checked={pngTitle} onChange={e=>setPngTitle(e.target.checked)}/> Show the title in the picture</label></div>}</div>
  <div className="mb-pop"><button className="mb-ic" aria-label="More actions" aria-haspopup="menu" aria-expanded={menu==='more'} onClick={()=>setMenu(menu==='more'?'':'more')}>⋯</button>{menu==='more'&&<div className="mb-menu right" role="menu">
   <M on={()=>{setTab('brief');setPanel(true)}}>Project brief and notes</M><M on={()=>{setTab('decisions');setPanel(true)}}>Decisions and checklist</M><M on={()=>{setTab('board');setPanel(true)}}>Board overview</M><M on={()=>setFind(f=>!f)}>{find?'Hide search':'Search this board'}</M><M on={()=>setMode(mode==='canvas'?'organise':'canvas')}>{mode==='canvas'?'Show as a list':'Show the board'}</M><hr/>
   <small>Arrange</small>{[['grid','Even grid'],['two','Two columns'],['presentation','One below the other']].map(([k,l])=><M key={k} on={()=>preset(k)}>{l}</M>)}<hr/>
   <M on={()=>{const c=duplicateBoard(id);if(c)location.hash='#/moodboard/'+c.id}}>Duplicate board</M><M on={()=>{patchBoard(id,{archived:true});location.hash='#/moodboard'}}>Archive board</M><M dng on={()=>{void softDelete('Moodboard',id,b.title).then(()=>{location.hash='#/moodboard'})}}>Move to Trash</M></div>}</div>
 </div>
 {(find||mode==='organise')&&<div className="mb-sub"><label className="mb-search"><span className="sr">Search this board</span><input type="search" autoFocus={find} placeholder="Search titles, notes, colours, fonts" value={q} onChange={e=>setQ(e.target.value)}/></label>
  <div className="mb-chips" role="group" aria-label="Filter by type">{FILTERS.filter(([k,,ks])=>k==='all'||items.some(i=>ks.includes(i.type))).map(([k,l])=><button key={k} className="mb-chip" aria-pressed={flt===k} onClick={()=>setFlt(k)}>{l}</button>)}</div>
  {active&&<span className="mb-count">{items.filter(match).length} of {items.length}</span>}</div>}
 <div className={'mb-body'+(panel?' with-panel':'')+(shelf&&mode==='canvas'?' with-shelf':'')}>
  {mode==='canvas'&&shelf&&<MbAdd id={id} tab={at} setTab={setAt} add={d=>add(d)} files={f=>void addFiles(f)} open={k=>setDlg({kind:k})} placeWork={placeWork} close={()=>setShelf(false)} first=""/>}
  {mode==='canvas'?<div className="mb-stage" onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';if(!over)setOver(true)}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setOver(false)}} onDrop={drop}>
   {!shelf&&<button className="mb-b pri mb-fab" onClick={()=>setShelf(true)}>+ Add</button>}{over&&<div className="mb-over" aria-hidden="true">Drop it here</div>}
   <div ref={cvRef} className="mb-cv" tabIndex={0} role="application" aria-label="Moodboard canvas. Arrow keys move the selected item, Delete removes it, plus and minus zoom." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key} onDoubleClick={dbl} style={{backgroundSize:24*cam.k+'px '+24*cam.k+'px',backgroundPosition:cam.x+'px '+cam.y+'px'}}>
    <div className="mb-world" style={{transform:`translate(${cam.x}px,${cam.y}px) scale(${cam.k})`}}>
     {ordered.map(it=>{if(it.sec&&secCollapsed.has(it.sec))return null;const s=sel.includes(it.id);const h=it.type==='section'&&it.data.collapsed?46:it.h;
      return <div key={it.id} data-id={it.id} className={'mb-it t-'+it.type+(s?' sel':'')+(active&&!match(it)?' dim':'')} style={{left:it.x,top:it.y,width:it.w,height:h,zIndex:it.type==='section'?0:1+it.z}} role="group" aria-label={KIND_LABEL[it.type]+': '+(it.title||it.data?.text||it.data?.content?.slice(0,60)||'')+(s?', selected':'')}>
       <ItemStill it={it} data={it.data} title={it.title}/>{editing===it.id&&<Write it={it} done={t=>{if(t!==(it.data.content||'')){snap();updData(it.id,{content:t});const n=getBoard(id)!.items.find(x=>x.id===it.id);if(n&&n.data.block!=='heading'){const need=Math.min(700,70+t.split('\n').reduce((a,l)=>a+Math.max(1,Math.ceil(l.length/(it.w/7.4))),0)*21);if(need>n.h)upd(it.id,{h:need})}}setEditing(null);cvRef.current?.focus({preventScroll:true})}}/>}{it.type==='section'&&<button className="mb-fold" aria-label={it.data.collapsed?'Expand section':'Collapse section'} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();snap();updData(it.id,{collapsed:!it.data.collapsed})}}>{it.data.collapsed?'＋':'−'}</button>}
       {s&&sel.length===1&&<span data-h="se" className="mb-h" aria-hidden="true"/>}</div>})}
    </div>
    {marq&&<div className="mb-marq" style={{left:marq.x,top:marq.y,width:marq.w,height:marq.h}}/>}
    {!items.length&&<Blank id={id} title={b.title} upload={f=>void addFiles(f)} browse={()=>{setShelf(true);setAt('pics')}} done={()=>requestAnimationFrame(()=>fit(getBoard(id)!.items))}/>}
    {sel.length>0&&!editing&&<div className="mb-ctx mb-tools" role="toolbar" aria-label="Selected card actions">
     {sel.length>1&&<b>{sel.length} selected</b>}
     {one&&<button onClick={()=>edit(one)}>{one.type==='text'?'Write':'Edit'}</button>}
     {(one?.type==='image'||one?.type==='logo')&&<button onClick={()=>void picColours(one)} title="Makes a palette from this picture">Get colours</button>}
     {one?.type==='color'&&<button onClick={()=>navigator.clipboard?.writeText(one.data.hex).then(()=>say('Copied '+one.data.hex))}>Copy code</button>}
     {one?.type==='link'&&<a href={one.data.url} target="_blank" rel="noreferrer noopener">Open ↗</a>}
     {sel.length>1&&<><button onClick={tidySel}>Tidy these</button><button onClick={group}>Put in a frame</button></>}
     <button onClick={()=>dup(sel)}>Duplicate</button><button className="dng" onClick={()=>remove(sel)}>Delete</button>
     <div className="mb-pop"><button aria-label="More for this card" aria-haspopup="menu" aria-expanded={menu==='sel'} onClick={()=>setMenu(menu==='sel'?'':'sel')}>⋯</button>{menu==='sel'&&<div className="mb-menu right" role="menu">
      {one&&<M on={()=>{setTab('board');setPanel(true)}}>Notes, tags and exact size</M>}{one?.type==='image'&&<M on={()=>{snap();updData(one.id,{fit:one.data.fit==='cover'?'contain':'cover'})}}>{one.data.fit==='cover'?'Show the whole picture':'Fill the card'}</M>}
      <M on={()=>layer(sel,1)}>Bring to front</M><M on={()=>layer(sel,-1)}>Send to back</M>{one&&one.type!=='section'&&<M on={group}>Put in a frame</M>}
      {(one?.type==='image'||one?.type==='logo')&&<><M on={()=>void toTrace(one,true)}>Trace it in Logo Studio</M><M on={()=>void toTrace(one,false)}>Trace it in Trace &amp; Vector</M></>}
      {sel.length>1&&<><hr/><M on={()=>align('left')}>Line up left</M><M on={()=>align('top')}>Line up top</M><M on={()=>align('hc')}>Centre in a column</M><M on={()=>align('vc')}>Centre in a row</M><M on={()=>align('dh')}>Equal gaps across</M><M on={()=>align('dv')}>Equal gaps down</M></>}</div>}</div></div>}
    <div className="mb-zoom mb-tools"><button aria-label="Zoom out" onClick={()=>zoomAt(1/1.2)}>−</button><span aria-live="polite">{Math.round(cam.k*100)}%</span><button aria-label="Zoom in" onClick={()=>zoomAt(1.2)}>＋</button><button aria-label="Fit board to view" onClick={()=>fit()}>Fit</button></div>
   </div></div>:<Organise b={b} match={match} sel={sel} setSel={setSel} edit={it=>setDlg({kind:it.type,edit:it})} remove={remove} dup={dup} upd={upd} snap={snap} active={active}/>}
  {panel&&<Details close={()=>setPanel(false)} b={b} tab={tab} setTab={setTab} sel={selItems} one={one} items={items} match={match} active={active} pick={it=>{setSel([it.id]);setMode('canvas');centreOn(it)}} edit={it=>setDlg({kind:it.type,edit:it})} upd={upd} updData={updData} remove={remove} layer={layer} snap={snap} openAdd={k=>setDlg({kind:k})} say={say} swap={swapWork}/>}
 </div>
 {dlg&&<ItemDialog key={dlg.edit?.id||dlg.kind} kind={dlg.kind} initial={dlg.edit} existing={items} onSave={onSave} onMany={onMany} onClose={()=>setDlg(null)}/>}
 {toast&&<div className="mb-toast" role="status">{toast}</div>}
 {printing&&createPortal(<PrintSheet b={b}/>,document.body)}
 </div>}

/** Typing straight on a card. */
function Write({it,done}:{it:Item;done:(t:string)=>void}){const[t,setT]=useState<string>(it.data.content||'');const gone=useRef(false);const end=()=>{if(!gone.current){gone.current=true;done(t)}};
 return <textarea className={'mb-write b-'+it.data.block} autoFocus aria-label="Write on this card" value={t} placeholder={it.data.block==='heading'?'Your heading':it.data.block==='bullets'?'- first point':'Write here…'} onFocus={e=>{if(it.data.block==='bullets'&&!t)setT('- ');const n=e.target.value.length;e.target.setSelectionRange(n,n)}} onPointerDown={e=>e.stopPropagation()} onDoubleClick={e=>e.stopPropagation()} onChange={e=>setT(e.target.value)} onBlur={end}
  onKeyDown={e=>{e.stopPropagation();if(e.key==='Escape'||(e.key==='Enter'&&(e.ctrlKey||e.metaKey||it.data.block==='heading'))){e.preventDefault();end()}else if(e.key==='Enter'&&it.data.block==='bullets'&&!e.shiftKey){e.preventDefault();const el=e.currentTarget,p=el.selectionStart;const n=t.slice(0,p)+'\n- '+t.slice(el.selectionEnd);setT(n);requestAnimationFrame(()=>el.setSelectionRange(p+3,p+3))}}}/>}
/** An empty board asks one question. The answer becomes a real starting board; nothing on it is locked. */
function Blank({id,title,upload,browse,done}:{id:string;title:string;upload:(f:File[])=>void;browse:()=>void;done:()=>void}){const[t,setT]=useState(/^untitled/i.test(title)?'':title);const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const up=useRef<HTMLInputElement>(null);
 const go=async(e:React.FormEvent)=>{e.preventDefault();const w=t.trim();if(!w||busy)return;setBusy(true);setErr('');try{const r=await starter(w,id);if(/^untitled/i.test(getBoard(id)?.title||''))patchBoard(id,{title:w.charAt(0).toUpperCase()+w.slice(1,60)});if(!r.pics)setErr('No pictures came back.');done()}catch(x){setErr((x as Error).message||'It could not be made. Try again.')}finally{setBusy(false)}};
 return <div className="mb-blank"><h2>What is this board about?</h2><form onSubmit={go}><input aria-label="What is this board about?" value={t} onChange={e=>setT(e.target.value)} placeholder="cosy coffee shop" autoFocus={innerWidth>900}/><button className="mb-b pri" disabled={busy||!t.trim()}>{busy?'Collecting…':'Make me a board'}</button></form>
  <p role="status">{err||(busy?'Finding free pictures, colours and fonts.':'You get pictures, colours and fonts to start with. Change or delete anything.')}</p>
  <div className="mb-row"><span>Or</span><button className="mb-b sm" onClick={()=>up.current?.click()}>Upload pictures</button><button className="mb-b sm" onClick={browse}>Choose pictures myself</button></div><small>You can also drop or paste pictures, links and colour codes here. Double-click to write.</small>
  <input ref={up} type="file" hidden multiple accept={ACCEPT_IMG.join(',')} onChange={e=>{upload([...(e.target.files||[])]);e.target.value=''}}/></div>}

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

function Details(p:{close:()=>void;b:Board;tab:string;setTab:(t:any)=>void;sel:Item[];one:Item|null;items:Item[];match:(i:Item)=>boolean;active:boolean;pick:(i:Item)=>void;edit:(i:Item)=>void;upd:(id:string,x:Partial<Item>)=>void;updData:(id:string,x:any)=>void;remove:(ids:string[])=>void;layer:(ids:string[],d:number)=>void;snap:()=>void;openAdd:(k:string)=>void;say:(m:string)=>void;swap:(id:string,w:Work)=>Promise<void>}){
 const{b,tab,one}=p;const id=b.id;const brief=b.brief;const setBrief=(k:string,v:string)=>patchBoard(id,{brief:{...brief,[k]:v}});
 return <aside className="mb-panel" aria-label="Details"><div className="mb-ptop"><div className="mb-tabs" role="tablist">{[['board','Board'],['assets','Assets'],['brief','Brief'],['decisions','Decisions']].map(([k,l])=><button role="tab" aria-selected={tab===k} key={k} onClick={()=>p.setTab(k)}>{l}</button>)}</div><button className="mb-pclose" aria-label="Close this panel" onClick={p.close}>×</button></div>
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
