import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {HItem,LAUNCH,STUDIO_LIST,Studio,duplicate,getFlags,listAll,moveToTrash,rename,restoreFromTrash,setFlag} from '../lib/projectsHub';
import {daysLeft,emptyTrash,takeTrash,useTrash} from '../lib/trash';
import {confirmDialog,toast} from '../lib/feedback';
import {useTrace} from '../lib/trace';
import {useMB,useAssetUrl} from '../lib/moodboard';
import {loadDoc as loadPoster} from '../lib/posterProjects';
import {loadPay} from '../lib/uiProjects';
import {loadShape,docFromTemplate as _u} from '../lib/shapeProjects';
import {loadBoard} from '../lib/boardProjects';
import {getProject} from '../lib/trace';
import {getBoard} from '../lib/moodboard';
import UiThumb,{vpDims} from '../components/UiThumb';
import {Art} from './LogoHome';
import {BoardPreview,Lazy,PosterPage,ShapePreview} from '../components/Previews';
import Icon from '../components/Icons';
void _u;
// My Projects: one registry over every studio's own saved work. Everything is stored in this browser; nothing is uploaded.
type Tab='all'|'star'|'arch'|'trash';
const ago=(t:number)=>{if(!t)return 'Earlier work';const s=(Date.now()-t)/1000;if(s<60)return 'Just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400)return Math.floor(s/3600)+' h ago';if(s<86400*30)return Math.floor(s/86400)+' d ago';return new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})};
function Thumb({it}:{it:HItem}){
 const[v,setV]=useState<React.ReactNode>(null);const mbCover=useAssetUrl(it.studio==='Moodboard'?(()=>{const b=getBoard(it.id);const c=b?.cover?.startsWith('asset:')?b.cover.slice(6):undefined;if(c)return c;const im=b?.items.find(i=>i.type==='image'&&i.data?.asset);return im?.data.asset}) ():undefined);
 useEffect(()=>{let on=true;(async()=>{
  try{
   if(it.studio==='Poster'){const d=await loadPoster(it.id);if(d&&on)setV(<PosterPage page={d.pages[0]} W={d.w} H={d.h} label={'Preview of '+it.title}/>)}
   else if(it.studio==='UI / UX'){const p=await loadPay(it.id);const f=p?.frames?.[0];if(f&&on){const d=vpDims(f.vp,f.cw,f.ch);const k=Math.min(260/d.w,170/d.h);setV(<div className="pj-ui"><UiThumb blocks={f.blocks} comps={p.comps||[]} al={f.al} cw={f.cw} ch={f.ch} theme={p.theme} vp={f.vp} width={Math.round(d.w*k)} label={'Preview of '+it.title} lazy={false}/></div>)}}
   else if(it.studio==='Shape'){const d=await loadShape(it.id);if(d&&on)setV(<ShapePreview doc={d} px={200} label={'Preview of '+it.title}/>)}
   else if(it.studio==='Whiteboard'){const d=await loadBoard(it.id);if(d&&on)setV(<BoardPreview doc={d} label={'Preview of '+it.title}/>)}
   else if(it.studio==='Logo'||it.studio==='Trace'){const p=getProject(it.id);if(p&&on){const vis=new Set(p.layers.filter(l=>l.type==='vector'&&l.visible).map(l=>l.id));const o=p.objs.filter(x=>vis.has(x.layer));if(o.length)setV(<Art objs={o} w={p.w} h={p.h} pad={.06} bg="#F8F0E7"/>)}}
   else if(it.studio==='Image'&&it.thumb&&on)setV(<img src={it.thumb} alt={'Preview of '+it.title}/>);
  }catch{}})();return()=>{on=false}},[it.uid,it.updated]);// eslint-disable-line
 if(it.studio==='Moodboard'){const b=getBoard(it.id);const cols=(b?.items||[]).flatMap(i=>i.type==='color'?[i.data.hex]:i.type==='palette'?(i.data.colors||[]).map((c:any)=>c.hex):[]).slice(0,6);
  if(mbCover)return <img src={mbCover} alt={'Cover of '+it.title}/>;if(cols.length)return <div className="pj-sw" role="img" aria-label={'Palette of '+it.title}>{cols.map((c:string,i:number)=><i key={i} style={{background:c}}/>)}</div>}
 return v?<>{v}</>:<div className="pj-ph" aria-hidden="true"><Icon n={it.studio==='Image'?'gallery':'grid'} s={26}/><span>{it.studio}</span></div>}
export default function Projects(){
 const[items,setItems]=useState<HItem[]|null>(null);const[failed,setFailed]=useState<Studio[]>([]);const[flags,setFlags]=useState(getFlags());
 const[tab,setTab]=useState<Tab>('all');const[st,setSt]=useState<string>('All');const[q,setQ]=useState('');const[sort,setSort]=useState<'recent'|'az'|'created'>('recent');const[view,setView]=useState<'grid'|'list'>(()=>localStorage.getItem('atlas.proj.view')==='list'?'list':'grid');
 const[ren,setRen]=useState('');const[rv,setRv]=useState('');const[menu,setMenu]=useState('');const[newOpen,setNewOpen]=useState(false);const[quota,setQuota]=useState<string>('');
 const trace=useTrace(),mb=useMB();const trash=useTrash('project');const busy=useRef(false);
 const reload=useCallback(async()=>{const r=await listAll();setItems(r.items);setFailed(r.failed)},[]);
 useEffect(()=>{reload()},[reload,trace.projects,mb.boards]);
 useEffect(()=>{const f=()=>reload(),g=()=>setFlags(getFlags());window.addEventListener('atlas:saved',f);window.addEventListener('atlas-projflags',g);return()=>{window.removeEventListener('atlas:saved',f);window.removeEventListener('atlas-projflags',g)}},[reload]);
 useEffect(()=>{navigator.storage?.estimate?.().then(e=>{if(e.usage!=null&&e.quota)setQuota(`${(e.usage/1048576).toFixed(1)} MB used of about ${e.quota>1e9?(e.quota/1e9).toFixed(0)+' GB':(e.quota/1048576).toFixed(0)+' MB'} available to this site`)}).catch(()=>{})},[items]);
 useEffect(()=>{localStorage.setItem('atlas.proj.view',view)},[view]);
 useEffect(()=>{if(!menu)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenu('')},c=(e:MouseEvent)=>{if(!(e.target as HTMLElement).closest('.pj-menu,.pj-more'))setMenu('')};window.addEventListener('keydown',k);window.addEventListener('mousedown',c);return()=>{window.removeEventListener('keydown',k);window.removeEventListener('mousedown',c)}},[menu]);
 const live=(items||[]).filter(i=>!flags[i.uid]?.arch);
 const base=useMemo(()=>(items||[]).filter(i=>{const f=flags[i.uid]||{};if(tab==='arch')return !!f.arch;if(f.arch)return false;if(tab==='star'&&!f.star)return false;return (st==='All'||i.studio===st)&&(!q.trim()||(i.title+' '+i.studio+' '+i.sub).toLowerCase().includes(q.trim().toLowerCase()))}),[items,flags,tab,st,q]);
 const list=useMemo(()=>[...base].sort((a,b)=>sort==='az'?a.title.localeCompare(b.title):sort==='created'?b.created-a.created:b.updated-a.updated),[base,sort]);
 const cnt=(s:string)=>live.filter(i=>(s==='All'||i.studio===s)&&(!q.trim()||(i.title+' '+i.studio).toLowerCase().includes(q.trim().toLowerCase()))).length;
 const act=async(f:()=>Promise<void>)=>{if(busy.current)return;busy.current=true;try{await f()}finally{busy.current=false}};
 const doTrash=(it:HItem)=>act(async()=>{setMenu('');try{const t=await moveToTrash(it);await reload();toast({msg:`“${it.title}” moved to Trash`,action:{label:'Undo',run:async()=>{try{await restoreFromTrash(t);await reload()}catch{toast({msg:'We couldn’t restore it. It is still in Trash.',kind:'error'})}}},ms:8000})}catch{toast({msg:'We couldn’t move this project to Trash. Nothing was changed.',kind:'error'})}});
 const doDup=(it:HItem)=>act(async()=>{setMenu('');try{const id=await duplicate(it);if(!id)throw 0;await reload();toast({msg:'Duplicated as “'+it.title+' copy”'})}catch{toast({msg:'We couldn’t duplicate this project. Nothing was changed.',kind:'error'})}});
 const doRen=(it:HItem)=>act(async()=>{const t=rv.trim();setRen('');if(!t||t===it.title)return;try{await rename(it,t);await reload();toast({msg:'Renamed to “'+t+'”'})}catch{toast({msg:'We couldn’t rename it. The old name is kept.',kind:'error'})}});
 const[imsg,setImsg]=useState<{err?:string}>({});
 const imp=(e:React.ChangeEvent<HTMLInputElement>)=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;act(async()=>{setImsg({});try{const{importProject}=await import('../lib/importProject');const r=await importProject(f);await reload();setTab('all');setSt('All');toast({msg:`Imported “${r.title}” into ${r.studio}.`+(r.note?' '+r.note:''),action:{label:'Open',run:()=>{location.hash='#'+r.open}},ms:r.note?12000:8000})}catch(x:any){if(x?.name==='QuotaExceededError')setImsg({err:'This browser’s storage is full, so the project was not imported.'});else setImsg({err:String(x?.message||x)})}})};
 const restore=(t:any)=>act(async()=>{try{await restoreFromTrash(t);await reload();toast({msg:`Restored “${t.title}”`,action:{label:'Open',run:()=>{location.hash='#/'+({Poster:'poster',['UI / UX']:'uibuilder',Image:'image',Shape:'shape',Whiteboard:'board',Logo:'logo',Trace:'trace',Moodboard:'moodboard'} as any)[t.kind]+'/'+t.payload.id}}})}catch{toast({msg:'We couldn’t restore this project. It is still in Trash.',kind:'error'})}});
 const delForever=(t:any)=>confirmDialog({title:`Delete “${t.title}” permanently?`,body:'This removes the project and its files from this browser. It cannot be undone.',confirmLabel:'Delete permanently',danger:true,onConfirm:async()=>{await takeTrash(t.id);toast({msg:'Deleted permanently'})},failMsg:'We couldn’t delete it. It is still in Trash.'});
 const empty=()=>confirmDialog({title:`Empty Trash (${trash.length} project${trash.length===1?'':'s'})?`,body:'Everything in Trash is removed from this browser for good. It cannot be undone.',confirmLabel:'Empty Trash',danger:true,onConfirm:async()=>{await emptyTrash('project');toast({msg:'Trash emptied'})},failMsg:'We couldn’t empty Trash. Nothing was removed.'});
 const nStar=live.filter(i=>flags[i.uid]?.star).length,nArch=(items||[]).filter(i=>flags[i.uid]?.arch).length;
 const card=(it:HItem)=>{const f=flags[it.uid]||{};const editing=ren===it.uid;return <article key={it.uid} className={'n9-card pj-card'+(view==='list'?' list':'')}>
  <a className="pj-th" href={'#'+it.open} tabIndex={-1} aria-hidden="true"><Lazy h={150}>{()=><Thumb it={it}/>}</Lazy></a>
  <div className="pj-b"><div className="pj-t"><span className="n9-tag">{it.studio}</span>{it.legacy&&<span className="n9-tag">Earlier</span>}{f.arch&&<span className="n9-tag">Archived</span>}
   <button className="n9-icon pj-star" aria-pressed={!!f.star} aria-label={(f.star?'Unstar ':'Star ')+it.title} onClick={()=>setFlag(it.uid,'star',!f.star)}><Icon n="bookmark" s={15}/></button></div>
   {editing?<form onSubmit={e=>{e.preventDefault();doRen(it)}}><input className="n9-in" autoFocus aria-label="Project name" value={rv} maxLength={80} onChange={e=>setRv(e.target.value)} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setRen('')}}} onBlur={()=>doRen(it)}/></form>
   :<h3><a href={'#'+it.open}>{it.title}</a></h3>}
   <p className="n9-note">{it.sub}</p><p className="n9-note">Edited {ago(it.updated)}</p>
   <div className="pj-act"><a className="n9-btn n9-sm n9-pri" href={'#'+it.open}>Open</a>
    <div className="pj-mw"><button className="n9-icon pj-more" aria-haspopup="menu" aria-expanded={menu===it.uid} aria-label={'More actions for '+it.title} onClick={()=>setMenu(menu===it.uid?'':it.uid)}><Icon n="dots" s={16}/></button>
    {menu===it.uid&&<div className="n9-menu pj-menu" role="menu"><button role="menuitem" onClick={()=>{setRv(it.title);setRen(it.uid);setMenu('')}}>Rename</button><button role="menuitem" onClick={()=>doDup(it)}>Duplicate</button><button role="menuitem" onClick={()=>{setFlag(it.uid,'arch',!f.arch);setMenu('');toast({msg:f.arch?'Moved back to My Projects':'Archived “'+it.title+'”',action:{label:'Undo',run:()=>setFlag(it.uid,'arch',!!f.arch)}})}}>{f.arch?'Unarchive':'Archive'}</button><button role="menuitem" className="dng" onClick={()=>doTrash(it)}>Move to Trash</button></div>}</div></div></div></article>};
 return <div className="wrap n9 pj">
  <header className="n9-head"><div><p className="n9-eye">Work / Projects</p><h1 className="n9-h1">Everything you’ve <em>made.</em></h1>
   <p className="n9-lead">One list for every studio. Your work is saved in this browser only: nothing is uploaded, and clearing site data would remove it.</p></div>
   <div className="pj-new"><label className="n9-btn pj-imp"><Icon n="upload" s={14}/> Import project<input type="file" accept="application/json,.json" onChange={imp}/></label><button className="n9-btn n9-pri" aria-haspopup="menu" aria-expanded={newOpen} onClick={()=>setNewOpen(!newOpen)}><Icon n="plus" s={14}/> New project</button>
    {newOpen&&<div className="n9-menu pj-menu" role="menu" style={{right:0}}>{LAUNCH.map(l=><a key={l.studio} role="menuitem" href={'#'+l.to} onClick={()=>setNewOpen(false)}><b>{l.studio}</b><small>{l.note}</small></a>)}</div>}</div></header>
  {imsg.err&&<div className="n9-err" role="alert">{imsg.err}</div>}
  {failed.length>0&&<div className="n9-err" role="alert">We couldn’t read saved work for: {failed.join(', ')}. The rest is shown. <button className="n9-btn n9-sm" onClick={reload}>Try again</button></div>}
  <div className="n9-tabs" role="tablist" aria-label="Project views">{([['all','All projects',live.length],['star','Starred',nStar],['arch','Archived',nArch],['trash','Trash',trash.length]] as [Tab,string,number][]).map(([k,l,n])=><button key={k} role="tab" aria-selected={tab===k} className="n9-tab" onClick={()=>setTab(k)}>{l} <span className="n9-mono">{n}</span></button>)}</div>
  {tab==='trash'?<section aria-label="Trash"><div className="pj-trh"><p className="n9-note" role="status">Projects stay in Trash for 30 days, then are removed for good. {trash.length?`${trash.length} in Trash.`:''}</p>{trash.length>0&&<button className="n9-btn n9-danger n9-sm" onClick={empty}>Empty Trash</button>}</div>
   {!trash.length?<div className="n9-empty"><b>Trash is empty.</b><p>Projects you move to Trash wait here so you can restore them.</p></div>
   :<ul className="pj-tl">{trash.map(t=><li key={t.id} className="n9-card"><div><span className="n9-tag">{t.kind}</span><b>{t.title}</b><p className="n9-note">{t.sub} · {daysLeft(t)} day{daysLeft(t)===1?'':'s'} left</p></div><div className="pj-act"><button className="n9-btn n9-sm" onClick={()=>restore(t)}><Icon n="undo" s={13}/> Restore</button><button className="n9-btn n9-sm n9-danger" onClick={()=>delForever(t)}>Delete permanently</button></div></li>)}</ul>}</section>
  :<>
  <div className="n9-bar"><div className="n9-search"><Icon n="search" s={16}/><input className="n9-in" type="search" aria-label="Search projects" placeholder="Search by name or studio" value={q} onChange={e=>setQ(e.target.value)}/>{q&&<button className="n9-icon" aria-label="Clear search" onClick={()=>setQ('')}><Icon n="close" s={14}/></button>}</div>
   <label className="n9-note">Sort <select className="n9-in" value={sort} onChange={e=>setSort(e.target.value as any)} aria-label="Sort projects"><option value="recent">Recently edited</option><option value="created">Newest first</option><option value="az">A to Z</option></select></label>
   <div className="n9-seg" role="group" aria-label="View"><button aria-pressed={view==='grid'} onClick={()=>setView('grid')} aria-label="Grid view"><Icon n="grid" s={15}/></button><button aria-pressed={view==='list'} onClick={()=>setView('list')} aria-label="List view"><Icon n="list" s={15}/></button></div></div>
  {tab!=='arch'&&<div className="n9-chips" role="group" aria-label="Studio filter"><button className="n9-chip" aria-pressed={st==='All'} onClick={()=>setSt('All')}>All <span className="n9-mono">{cnt('All')}</span></button>{STUDIO_LIST.map(s=>{const n=cnt(s);return n||st===s?<button key={s} className="n9-chip" aria-pressed={st===s} onClick={()=>setSt(st===s?'All':s)}>{s} <span className="n9-mono">{n}</span></button>:null})}</div>}
  {items===null?<div className="pj-grid">{Array.from({length:6}).map((_,i)=><div key={i} className="n9-skel" style={{height:260}}/>)}</div>
  :!(items||[]).length?<section className="n9-empty pj-first"><b>No projects yet.</b><p>Start in any studio. Your work shows up here after its first autosave.</p><div className="pj-launch">{LAUNCH.map(l=><a key={l.studio} className="n9-card" href={'#'+l.to}><b>{l.studio}</b><small>{l.note}</small></a>)}</div><p className="n9-note">Or <a href="#/templates">start from a template</a>.</p></section>
  :!list.length?<div className="n9-empty"><b>{tab==='star'?'Nothing starred yet.':tab==='arch'?'Nothing archived.':'No project matches.'}</b><p>{tab==='star'?'Use the bookmark on a project to keep it handy.':tab==='arch'?'Archive a project from its ⋯ menu to tuck it away without deleting it.':'Try another word or studio.'}</p>{(q||st!=='All')&&<button className="n9-btn" onClick={()=>{setQ('');setSt('All')}}>Clear filters</button>}</div>
  :<><p className="n9-note" role="status" style={{margin:'10px 0'}}>{list.length} project{list.length===1?'':'s'}</p><div className={view==='grid'?'pj-grid':'pj-rows'}>{list.map(card)}</div></>}
  </>}
  <footer className="pj-foot n9-note"><Icon n="folder" s={14}/> <span>Saved in this browser only{quota?' · '+quota:''}. Export from each studio to keep a copy elsewhere.</span></footer>
 </div>}
