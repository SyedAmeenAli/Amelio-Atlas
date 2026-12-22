import {getCols} from '../lib/collections';
// Add / edit forms for every moodboard item type. One dialog is used for both adding and editing, so what you add is exactly what you can change later.
import {useEffect,useMemo,useRef,useState} from 'react';
import {Cat,CATLABEL,getShort,loadCat,sourceLinks} from '../lib/fontcat';
import {getActive} from '../lib/activePalette';
import {KINDS,Kind as HK,harmony} from '../lib/palette';
import {ACCEPT_IMG,Item,Kind,ROLES,cleanUrl,cssVars,hslStr,inkOn,jsonCols,normHex,parseColour,parseTags,rgbStr,saveAsset,tagsField,uid,useAssetUrl} from '../lib/moodboard';
import {ItemView,TEXT_BLOCKS,useFontFamily} from './MbItems';
import {download} from '../lib/io';

/** Tags separated by commas. Keeps the text as typed and tidies it when you leave the field. */
export function TagInput({tags,onTags,...rest}:{tags:string[];onTags:(t:string[])=>void}&Omit<React.InputHTMLAttributes<HTMLInputElement>,'value'|'onChange'>){const[typed,setTyped]=useState<string|null>(null);
 return <input {...rest} value={tagsField(typed,tags)} onChange={e=>{setTyped(e.target.value);onTags(parseTags(e.target.value))}} onBlur={()=>setTyped(null)}/>}
export type Draft={type:Kind;title:string;note:string;tags:string[];data:any;w?:number;h?:number};
export const ADD_MENU:{k:string;label:string;tip:string;icon:string}[]=[
 {k:'color',label:'Colour',tip:'One colour with HEX, RGB and HSL',icon:'●'},{k:'palette',label:'Palette',tip:'A set of colours with roles',icon:'▦'},
 {k:'font',label:'Font',tip:'Search fonts, test a live specimen',icon:'Aa'},{k:'image',label:'Image',tip:'Upload, link, or reuse a saved reference',icon:'▣'},
 {k:'gallery',label:'Gallery reference',tip:'Pick from images saved in your Collections',icon:'◫'},{k:'file',label:'Upload file',tip:'Keep any file with the project (up to 25 MB)',icon:'⇪'},
 {k:'text',label:'Text / Note',tip:'Notes, decisions, questions, tasks',icon:'¶'},{k:'link',label:'Link / Website',tip:'A reference site with why it matters',icon:'↗'},
 {k:'logo',label:'Logo / Brand asset',tip:'Logo files with variant and usage',icon:'◆'},{k:'pattern',label:'Pattern / Texture',tip:'A tile with scale and intended use',icon:'▨'},
 {k:'section',label:'Section / Group',tip:'A frame that groups items',icon:'▭'},{k:'label',label:'Divider / Label',tip:'A heading label or a dividing line',icon:'—'}];

export function Modal({title,onClose,children,wide}:{title:string;onClose:()=>void;children:any;wide?:boolean}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const prev=document.activeElement as HTMLElement|null;const first=ref.current?.querySelector<HTMLElement>('input,select,textarea,button');first?.focus();const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();onClose()}};document.addEventListener('keydown',k,true);return()=>{document.removeEventListener('keydown',k,true);prev?.focus?.()}},[]);
 return <div className="mb-scrim" onPointerDown={e=>{if(e.target===e.currentTarget)onClose()}}><div ref={ref} className={'mb-modal'+(wide?' wide':'')} role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button className="mb-x" aria-label="Close dialog" onClick={onClose}>×</button></header><div className="mb-mb">{children}</div></div></div>}
const Field=({l,children,hint}:{l:string;children:any;hint?:string})=><label className="mb-f"><span>{l}</span>{children}{hint&&<small>{hint}</small>}</label>;
const copy=(t:string)=>navigator.clipboard?.writeText(t).catch(()=>{});

// ---- colour ----
function ColourRow({c,set,del,up,down,full}:{c:any;set:(p:any)=>void;del?:()=>void;up?:()=>void;down?:()=>void;full?:boolean}){
 const[txt,setTxt]=useState(c.hex);useEffect(()=>setTxt(c.hex),[c.hex]);const ok=parseColour(txt);
 return <div className="mb-crow"><input type="color" aria-label="Pick colour" value={c.hex.toLowerCase()} onChange={e=>set({hex:e.target.value.toUpperCase()})}/>
  <input aria-label="HEX, RGB or HSL value" className={ok?'':'bad'} value={txt} onChange={e=>{setTxt(e.target.value);const p=parseColour(e.target.value);if(p)set({hex:p})}} placeholder="#F04E18 · rgb(240,78,24) · hsl(15,89%,51%)"/>
  <input aria-label="Colour name" placeholder="Name" value={c.name||''} onChange={e=>set({name:e.target.value})}/>
  <select aria-label="Role" value={c.role||''} onChange={e=>set({role:e.target.value})}><option value="">Role…</option>{ROLES.map(r=><option key={r}>{r}</option>)}</select>
  {full&&<span className="vals"><code>{c.hex}</code><code>{rgbStr(c.hex)}</code><code>{hslStr(c.hex)}</code></span>}
  {up&&<button type="button" aria-label="Move earlier" onClick={up}>↑</button>}{down&&<button type="button" aria-label="Move later" onClick={down}>↓</button>}{del&&<button type="button" aria-label="Remove colour" onClick={del}>×</button>}</div>}

function ColourForm({d,set}:{d:any;set:(d:any)=>void}){
 const[txt,setTxt]=useState(d.hex);const ok=parseColour(txt);
 return <><div className="mb-sw" style={{background:d.hex,color:inkOn(d.hex)}}><b>{d.name||d.hex}</b><span>{d.hex}</span></div>
  <ColourRow c={d} set={p=>set({...d,...p})} full/>
  <div className="mb-row"><button type="button" className="mb-b" onClick={()=>copy(d.hex)}>Copy HEX</button><button type="button" className="mb-b" onClick={()=>copy(rgbStr(d.hex))}>Copy RGB</button><button type="button" className="mb-b" onClick={()=>copy(hslStr(d.hex))}>Copy HSL</button></div>
  <p className="mb-hint">Type a HEX, RGB or HSL value, or use the picker. RGB and HSL are calculated from the colour you chose.</p>{void txt}{void ok}</>}

function PaletteForm({d,set}:{d:any;set:(d:any)=>void}){
 const act=getActive();const[base,setBase]=useState(d.colors[0]?.hex||'#F04E18');const[kind,setKind]=useState<HK>('analogous');
 const sug=useMemo(()=>{try{return harmony(base,kind).map(h=>h.toUpperCase())}catch{return[]}},[base,kind]);
 const cols=d.colors;const upd=(i:number,p:any)=>set({...d,colors:cols.map((c:any,j:number)=>j===i?{...c,...p}:c)});
 const mv=(i:number,k:number)=>{const a=[...cols];[a[i],a[i+k]]=[a[i+k],a[i]];set({...d,colors:a})};
 return <><Field l="Palette description"><input value={d.desc||''} onChange={e=>set({...d,desc:e.target.value})} placeholder="What is this palette for?"/></Field>
  <div className="mb-list">{cols.map((c:any,i:number)=><ColourRow key={i} c={c} set={p=>upd(i,p)} del={()=>set({...d,colors:cols.filter((_:any,j:number)=>j!==i)})} up={i>0?()=>mv(i,-1):undefined} down={i<cols.length-1?()=>mv(i,1):undefined}/>)}</div>
  <div className="mb-row"><button type="button" className="mb-b" onClick={()=>set({...d,colors:[...cols,{hex:'#888888',name:'',role:''}]})}>+ Add colour</button>
   {act&&<button type="button" className="mb-b" title="Copies the colours from the Colour Theory lab. Later changes there do not alter this palette." onClick={()=>set({...d,colors:act.light.slice(0,10).map((h,i)=>({hex:h.toUpperCase(),name:['Background','Surface','Text','Muted text','Accent','Accent 2','Success','Warning','Danger','Border'][i]||'',role:['Background','Surface','Text','Text','Accent','Secondary','Semantic','Semantic','Semantic','Other'][i]}))})}>Copy palette from Colour Theory</button>}
   <button type="button" className="mb-b" disabled={!cols.length} onClick={()=>copy(cols.map((c:any)=>c.hex).join(', '))}>Copy all HEX</button>
   <button type="button" className="mb-b" disabled={!cols.length} onClick={()=>download('palette.css',cssVars(cols),'text/css')}>Export CSS</button>
   <button type="button" className="mb-b" disabled={!cols.length} onClick={()=>download('palette.json',jsonCols(cols),'application/json')}>Export JSON</button></div>
  <details className="mb-adv"><summary>Colour relationships (suggestions only)</summary><div className="mb-row"><input type="color" aria-label="Base colour" value={base.toLowerCase()} onChange={e=>setBase(e.target.value.toUpperCase())}/><select aria-label="Relationship" value={kind} onChange={e=>setKind(e.target.value as HK)}>{KINDS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></div>
   <div className="mb-sug">{sug.map((h,i)=><button type="button" key={i} style={{background:h,color:inkOn(h)}} onClick={()=>set({...d,colors:[...cols,{hex:h,name:'',role:''}]})} title="Suggestion: click to add">{h}</button>)}</div><p className="mb-hint">These are suggestions. Nothing changes until you click one.</p></details></>}

// ---- font ----
const PRESETS:[string,Partial<any>][]=[['Heading',{size:44,weight:700,lh:1.05,ls:-.02,upper:false,text:'Design with intent'}],['Subheading',{size:26,weight:600,lh:1.2,ls:0,upper:false,text:'A clear second level'}],['Body',{size:16,weight:400,lh:1.55,ls:0,upper:false,text:'The quick brown fox jumps over the lazy dog.'}],['Caption',{size:12,weight:400,lh:1.4,ls:.02,upper:false,text:'Figure 1. A short caption.'}],['Navigation',{size:13,weight:600,lh:1.2,ls:.08,upper:true,text:'Explore  Learn  Create'}],['Display',{size:72,weight:800,lh:.95,ls:-.03,upper:false,text:'Aa'}]];
export const blankFont=()=>({family:'',css:'',remote:undefined as Cat|undefined,license:'',source:'',role:'Primary',text:'The quick brown fox jumps over the lazy dog.',size:34,weight:400,ls:0,lh:1.2,upper:false,align:'left',fg:'#171513',bg:'#F8F0E7'});
function FontForm({d,set}:{d:any;set:(d:any)=>void}){
 const[all,setAll]=useState<Cat[]|null>(null);const[err,setErr]=useState('');const[q,setQ]=useState('');
 useEffect(()=>{loadCat().then(setAll).catch(e=>setErr(String(e.message||e)))},[]);
 const short=getShort();const list=useMemo(()=>{if(!all)return[];const s=q.trim().toLowerCase();return(s?all.filter(c=>c.family.toLowerCase().includes(s)):all.filter(c=>short.includes(c.id)).concat(all.filter(c=>!short.includes(c.id)))).slice(0,36)},[all,q]);
 const pick=(c:Cat)=>set({...d,family:c.family,remote:c,css:'',license:c.license||'Licence not verified',source:sourceLinks(c)[0]?.[1]||'',weight:c.weights.includes(d.weight)?d.weight:(c.weights.includes(400)?400:c.weights[0])});
 const ff=useFontFamily(d,d.weight);const w=d.remote?.weights||[100,200,300,400,500,600,700,800,900];
 return <><Field l="Search the font library" hint={all?`${all.length} fonts. Your Typography shortlist is shown first.`:err?'Font catalogue unavailable: '+err+'. You can still type a family name below.':'Loading catalogue…'}><input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="e.g. Archivo, DM Sans, Playfair"/></Field>
  <div className="mb-fonts" role="listbox" aria-label="Fonts">{list.map(c=><button type="button" role="option" aria-selected={d.remote?.id===c.id} key={c.id} className={d.remote?.id===c.id?'on':''} onClick={()=>pick(c)}><b>{c.family}</b><small>{CATLABEL[c.category]||c.category}{short.includes(c.id)?' · shortlisted':''}</small></button>)}</div>
  <div className="mb-g2"><Field l="Or type a family name (installed or from your own file)"><input value={d.remote?'':d.family} onChange={e=>set({...d,family:e.target.value,css:e.target.value?`'${e.target.value}', system-ui, sans-serif`:'',remote:undefined,license:'Licence not verified',source:d.source})} placeholder="Family name"/></Field>
   <Field l="Role"><select value={d.role} onChange={e=>set({...d,role:e.target.value})}>{['Primary','Secondary','Accent','Display','Body'].map(r=><option key={r}>{r}</option>)}</select></Field></div>
  <Field l="Source link (optional)"><input value={d.source||''} onChange={e=>set({...d,source:e.target.value})} placeholder="https://"/></Field>
  <p className="mb-hint">Licence: <b>{d.license||'Licence not verified'}</b>. {d.remote?'Preview loads from the Fontsource CDN and needs an internet connection. Check the licence at the source before using it commercially.':'AMELIO cannot check a typed family name, so its licence stays unverified.'}</p>
  <div className="mb-spec" style={{background:d.bg,color:d.fg}}><div style={{fontFamily:ff,fontSize:d.size,fontWeight:d.weight,letterSpacing:d.ls+'em',lineHeight:d.lh,textTransform:d.upper?'uppercase':'none',textAlign:d.align}}>{d.text}</div></div>
  <div className="mb-row">{PRESETS.map(([n,p])=><button type="button" className="mb-b sm" key={n} onClick={()=>set({...d,...p})}>{n}</button>)}</div>
  <Field l="Specimen text"><input value={d.text} onChange={e=>set({...d,text:e.target.value})}/></Field>
  <div className="mb-g3"><Field l={'Size '+d.size+'px'}><input type="range" min={10} max={120} value={d.size} onChange={e=>set({...d,size:+e.target.value})}/></Field><Field l={'Weight '+d.weight}><select value={d.weight} onChange={e=>set({...d,weight:+e.target.value})}>{w.map((x:number)=><option key={x}>{x}</option>)}</select></Field>
   <Field l={'Letter spacing '+d.ls}><input type="range" min={-.1} max={.4} step={.01} value={d.ls} onChange={e=>set({...d,ls:+e.target.value})}/></Field><Field l={'Line height '+d.lh}><input type="range" min={.8} max={2} step={.05} value={d.lh} onChange={e=>set({...d,lh:+e.target.value})}/></Field>
   <Field l="Case"><select value={d.upper?'u':'n'} onChange={e=>set({...d,upper:e.target.value==='u'})}><option value="n">As typed</option><option value="u">Uppercase</option></select></Field><Field l="Alignment"><select value={d.align} onChange={e=>set({...d,align:e.target.value})}><option>left</option><option>center</option><option>right</option></select></Field>
   <Field l="Text colour"><input type="color" value={d.fg} onChange={e=>set({...d,fg:e.target.value})}/></Field><Field l="Background"><input type="color" value={d.bg} onChange={e=>set({...d,bg:e.target.value})}/></Field></div></>}

// ---- images, logos, patterns, files ----
type Saved={id:string;kind:string;title:string;creator:string;license:string;licenseUrl?:string;source:string;thumb:string;full?:string};
const readBoards=():Record<string,Saved[]>=>getCols();
function UploadPick({accept,multiple,onFiles,label}:{accept:string;multiple?:boolean;onFiles:(f:File[])=>void;label:string}){
 const[over,setOver]=useState(false);
 return <label className={'mb-drop'+(over?' on':'')} onDragOver={e=>{e.preventDefault();setOver(true)}} onDragLeave={()=>setOver(false)} onDrop={e=>{e.preventDefault();setOver(false);onFiles([...e.dataTransfer.files])}}><span>{label}</span><small>Drop here or choose from your device</small><input type="file" accept={accept} multiple={multiple} onChange={e=>{onFiles([...(e.target.files||[])]);e.target.value=''}}/></label>}
function ImageForm({kind,d,set,onMany,existing}:{kind:'image'|'logo'|'pattern'|'gallery';d:any;set:(d:any)=>void;onMany:(drafts:Draft[])=>void;existing:Item[]}){
 const[tab,setTab]=useState<'up'|'url'|'saved'>(kind==='gallery'?'saved':'up');const[err,setErr]=useState('');const[busy,setBusy]=useState(false);const[url,setUrl]=useState('');const[testing,setTesting]=useState(false);
 const bs=useMemo(readBoards,[]);const names=Object.keys(bs);const[col,setCol]=useState('');const[sel,setSel]=useState<string[]>([]);const[dup,setDup]=useState(false);
 const have=new Set(existing.map(i=>i.data?.srcId).filter(Boolean));
 const saved:Saved[]=useMemo(()=>{const m=new Map<string,Saved>();for(const n of names)if(!col||n===col)for(const s of bs[n])if(!m.has(s.id))m.set(s.id,s);return[...m.values()]},[col]);
 const up=useAssetUrl(d.asset);
 const upload=async(fs:File[])=>{setErr('');setBusy(true);try{const ok:File[]=[];for(const f of fs){if(kind!=='pattern'&&kind!=='logo'&&!ACCEPT_IMG.includes(f.type)){setErr('“'+f.name+'” is '+(f.type||'an unknown type')+'. Use PNG, JPG, WebP or SVG.');continue}if(!ACCEPT_IMG.includes(f.type)){setErr('“'+f.name+'” is '+(f.type||'an unknown type')+'. Use PNG, JPG, WebP or SVG.');continue}ok.push(f)}
   if(ok.length>1&&kind==='image'){const ds:Draft[]=[];for(const f of ok){const a=await saveAsset(f);ds.push({type:'image',title:f.name.replace(/\.[^.]+$/,''),note:'',tags:[],data:{...d,ref:'upload',asset:a,alt:f.name}})}onMany(ds)}
   else if(ok[0]){const a=await saveAsset(ok[0]);set({...d,ref:'upload',asset:a,alt:d.alt||ok[0].name,_name:ok[0].name})}}catch(e:any){setErr(String(e.message||e))}setBusy(false)};
 const testUrl=()=>{setErr('');const u=cleanUrl(url);if(!u){setErr('That is not a valid web address. Start with https://');return}setTesting(true);const im=new Image();im.onload=()=>{setTesting(false);set({...d,ref:'url',url:u.href,full:u.href,source:d.source||u.href})};im.onerror=()=>{setTesting(false);setErr('That image could not be loaded (the site may block hotlinking, or it is not an image). Upload the file instead.')};im.src=u.href};
 const addSaved=()=>{const ds:Draft[]=saved.filter(s=>sel.includes(s.id)&&(dup||!have.has(s.id))).map(s=>({type:'image',title:s.title,note:'',tags:[],data:{ref:'gallery',srcId:s.id,thumb:s.thumb,full:s.full||s.thumb,url:s.full||s.thumb,creator:s.creator,license:s.license,licenseUrl:s.licenseUrl,source:s.source,alt:s.title,caption:'',fit:'cover',use:'reference'}}));if(!ds.length){setErr('Everything you selected is already on this moodboard. Tick “allow duplicates” to add it again.');return}onMany(ds)};
 const preview=d.ref==='upload'&&up?up:d.ref==='url'?d.url:'';
 return <>{kind!=='gallery'&&<div className="mb-tabs" role="tablist">{[['up','Upload'],...(kind==='image'?[['url','Image link'],['saved','From Collections']]:[])].map(([k,l])=><button type="button" role="tab" aria-selected={tab===k} key={k} onClick={()=>setTab(k as any)}>{l}</button>)}</div>}
  {err&&<p className="mb-err" role="alert">{err}</p>}
  {tab==='up'&&<><UploadPick accept={ACCEPT_IMG.join(',')} multiple={kind==='image'} onFiles={upload} label={busy?'Saving…':d.asset?'Replace file':'Add '+(kind==='logo'?'logo':kind==='pattern'?'pattern':'image')+(kind==='image'?'s':'')}/>
   {preview&&<img className="mb-prev" src={preview} alt="Preview"/>}{kind==='image'&&<p className="mb-hint">Your original file is kept as it is. Choose several to add them all at once.</p>}</>}
  {tab==='url'&&<><Field l="Image address"><input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://…/image.jpg"/></Field><button type="button" className="mb-b" disabled={testing||!url} onClick={testUrl}>{testing?'Checking…':'Check and use this link'}</button>{preview&&<img className="mb-prev" src={preview} alt="Preview"/>}<p className="mb-hint">The link is saved, not the image. If the site removes the file it will stop showing. Record the creator and licence below.</p></>}
  {tab==='saved'&&<>{!saved.length?<p className="mb-empty">Nothing saved yet. Press the bookmark on an image in the <a href="#/discover">Inspiration Gallery</a> and it appears here.</p>:<>
   <div className="mb-row"><select aria-label="Collection" value={col} onChange={e=>setCol(e.target.value)}><option value="">All collections</option>{names.map(n=><option key={n}>{n}</option>)}</select><label className="mb-chk"><input type="checkbox" checked={dup} onChange={e=>setDup(e.target.checked)}/> allow duplicates</label><button type="button" className="mb-b sm" onClick={()=>setSel(saved.map(s=>s.id))}>Select all</button></div>
   <div className="mb-pick">{saved.map(s=><button type="button" key={s.id} aria-pressed={sel.includes(s.id)} className={sel.includes(s.id)?'on':''} onClick={()=>setSel(a=>a.includes(s.id)?a.filter(x=>x!==s.id):[...a,s.id])}><img src={s.thumb} alt={s.title} loading="lazy"/><span>{have.has(s.id)?'on board · ':''}{s.title}</span></button>)}</div>
   <button type="button" className="mb-b pri" disabled={!sel.length} onClick={addSaved}>Add {sel.length||''} to moodboard</button><p className="mb-hint">The originals stay in your Collections and the Gallery. Source, creator and licence are kept.</p></>}</>}
  {tab!=='saved'&&<>
   {kind==='image'&&<><div className="mb-g2"><Field l="Creator"><input value={d.creator||''} onChange={e=>set({...d,creator:e.target.value})}/></Field><Field l="Licence"><input value={d.license||''} onChange={e=>set({...d,license:e.target.value})} placeholder="e.g. CC BY 4.0 · mine · unknown"/></Field></div>
    <Field l="Source link"><input value={d.source||''} onChange={e=>set({...d,source:e.target.value})} placeholder="https://"/></Field>
    <div className="mb-g2"><Field l="Caption"><input value={d.caption||''} onChange={e=>set({...d,caption:e.target.value})}/></Field><Field l="Alt text"><input value={d.alt||''} onChange={e=>set({...d,alt:e.target.value})} placeholder="Describe the image"/></Field></div>
    <div className="mb-g2"><Field l="Fit"><select value={d.fit} onChange={e=>set({...d,fit:e.target.value})}><option value="cover">Fill (crop to frame)</option><option value="contain">Fit (show all)</option></select></Field><Field l="Use as"><select value={d.use||'reference'} onChange={e=>set({...d,use:e.target.value})}><option value="reference">Visual reference</option><option value="layout">Layout reference</option></select></Field></div>
    {d.use==='layout'&&<Field l="Section label"><input value={d.layoutLabel||''} onChange={e=>set({...d,layoutLabel:e.target.value})} placeholder="Hero, Navigation, Pricing, Footer…"/></Field>}</>}
   {kind==='logo'&&<><div className="mb-g2"><Field l="Variant"><select value={d.variant} onChange={e=>set({...d,variant:e.target.value})}>{['Primary','Secondary','Symbol','Monochrome','Other'].map(v=><option key={v}>{v}</option>)}</select></Field><Field l="Background"><select value={d.dark?'d':'l'} onChange={e=>set({...d,dark:e.target.value==='d'})}><option value="l">Light</option><option value="d">Dark</option></select></Field></div><Field l="Usage note"><input value={d.usage||''} onChange={e=>set({...d,usage:e.target.value})} placeholder="Where and how it should be used"/></Field>{d._name&&<p className="mb-hint">File: {d._name}{/svg/.test(d._name)?' (vector)':' (raster)'}</p>}</>}
   {kind==='pattern'&&<><Field l={'Preview scale '+d.scale+'px'}><input type="range" min={24} max={320} value={d.scale} onChange={e=>set({...d,scale:+e.target.value})}/></Field><Field l="Intended use"><input value={d.use||''} onChange={e=>set({...d,use:e.target.value})} placeholder="Packaging, hero background…"/></Field><Field l="Source"><input value={d.source||''} onChange={e=>set({...d,source:e.target.value})}/></Field>{up&&<div className="mb-sample" style={{backgroundImage:`url(${up})`,backgroundSize:d.scale+'px'}}>Sample surface</div>}</>}</>}</>}
function FileForm({d,set}:{d:any;set:(d:any)=>void}){const[err,setErr]=useState('');const[busy,setBusy]=useState(false);
 return <>{err&&<p className="mb-err" role="alert">{err}</p>}<UploadPick accept="*/*" onFiles={async fs=>{setErr('');if(!fs[0])return;setBusy(true);try{const a=await saveAsset(fs[0]);set({asset:a,name:fs[0].name,size:fs[0].size,mime:fs[0].type})}catch(e:any){setErr(String(e.message||e))}setBusy(false)}} label={busy?'Saving…':d.asset?'Replace file':'Choose a file'}/>{d.asset&&<p className="mb-hint"><b>{d.name}</b> is stored in this browser and is not uploaded anywhere.</p>}</>}

// ---- text, link, section, label ----
function TextForm({d,set,title,setTitle}:{d:any;set:(d:any)=>void;title:string;setTitle:(t:string)=>void}){
 return <><div className="mb-g2"><Field l="Type"><select value={d.block} onChange={e=>set({...d,block:e.target.value,status:e.target.value==='todo'?'Open':e.target.value==='decision'?'Proposed':undefined})}>{TEXT_BLOCKS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></Field>
  {(d.block==='todo'||d.block==='decision')&&<Field l="Status"><select value={d.status||''} onChange={e=>set({...d,status:e.target.value})}>{(d.block==='todo'?['Open','Doing','Done']:['Proposed','Selected','Approved','Rejected']).map(s=><option key={s}>{s}</option>)}</select></Field>}</div>
  {d.block!=='heading'&&<Field l="Short title"><input value={title} onChange={e=>setTitle(e.target.value)}/></Field>}
  <Field l={d.block==='heading'?'Heading':'Text'} hint="Start lines with - for bullets. Web addresses become links."><textarea rows={d.block==='heading'?2:7} value={d.content} onChange={e=>set({...d,content:e.target.value})} placeholder="Write the direction, a question or a decision…"/></Field></>}
function LinkForm({d,set,title,setTitle,err}:{d:any;set:(d:any)=>void;title:string;setTitle:(t:string)=>void;err:string}){
 return <>{err&&<p className="mb-err" role="alert">{err}</p>}<Field l="Web address"><input value={d.url} onChange={e=>{const u=cleanUrl(e.target.value);set({...d,url:e.target.value,domain:u?u.hostname.replace(/^www\./,''):''})}} placeholder="https://example.com"/></Field>
  <div className="mb-g2"><Field l="Title"><input value={title} onChange={e=>setTitle(e.target.value)}/></Field><Field l="Category"><select value={d.cat} onChange={e=>set({...d,cat:e.target.value})}>{['Inspiration','Competitor','Client site','Documentation','Resource'].map(c=><option key={c}>{c}</option>)}</select></Field></div>
  <Field l="Short description"><input value={d.desc} onChange={e=>set({...d,desc:e.target.value})}/></Field><Field l="Why this reference matters"><input value={d.why} onChange={e=>set({...d,why:e.target.value})}/></Field>
  <div className="mb-g2"><Field l="What I like"><input value={d.like} onChange={e=>set({...d,like:e.target.value})}/></Field><Field l="What to avoid"><input value={d.avoid} onChange={e=>set({...d,avoid:e.target.value})}/></Field><Field l="Elements to study"><input value={d.study} onChange={e=>set({...d,study:e.target.value})}/></Field><Field l="How it applies"><input value={d.apply} onChange={e=>set({...d,apply:e.target.value})}/></Field></div></>}

export const blank=(k:string):Draft=>{
 switch(k){
  case 'color':return{type:'color',title:'',note:'',tags:[],data:{hex:'#F04E18',name:'',role:''}};
  case 'palette':return{type:'palette',title:'New palette',note:'',tags:[],data:{desc:'',colors:[{hex:'#171513',name:'Ink',role:'Text'},{hex:'#F8F0E7',name:'Paper',role:'Background'}]}};
  case 'font':return{type:'font',title:'',note:'',tags:[],data:blankFont()};
  case 'file':return{type:'file',title:'',note:'',tags:[],data:{}};
  case 'text':return{type:'text',title:'',note:'',tags:[],data:{block:'note',content:''}};
  case 'link':return{type:'link',title:'',note:'',tags:[],data:{url:'',domain:'',desc:'',why:'',cat:'Inspiration',like:'',avoid:'',study:'',apply:''}};
  case 'logo':return{type:'logo',title:'',note:'',tags:[],data:{variant:'Primary',usage:'',dark:false}};
  case 'pattern':return{type:'pattern',title:'',note:'',tags:[],data:{scale:96,use:'',source:''}};
  case 'section':return{type:'section',title:'New section',note:'',tags:[],data:{desc:'',collapsed:false},w:620,h:420};
  case 'label':return{type:'label',title:'',note:'',tags:[],data:{text:'Label',line:false}};
  default:return{type:'image',title:'',note:'',tags:[],data:{ref:'upload',fit:'cover',use:'reference',alt:'',caption:''}}}};

export function ItemDialog({kind,initial,existing,onSave,onMany,onClose}:{kind:string;initial?:Item;existing:Item[];onSave:(d:Draft)=>void;onMany:(ds:Draft[])=>void;onClose:()=>void}){
 const[dr,setDr]=useState<Draft>(()=>initial?{type:initial.type,title:initial.title,note:initial.note,tags:initial.tags,data:JSON.parse(JSON.stringify(initial.data))}:blank(kind));
 const[err,setErr]=useState('');const set=(data:any)=>setDr(x=>({...x,data}));const type=dr.type;const edit=!!initial;
 const needs=()=>{const d=dr.data;if(type==='font'&&!d.family.trim())return'Choose a font or type a family name.';if(type==='link'&&!cleanUrl(d.url))return'Enter a valid web address, for example https://example.com.';if(['image','logo','pattern'].includes(type)&&!(d.asset||d.url))return'Add an image first.';if(type==='file'&&!d.asset)return'Choose a file first.';if(type==='palette'&&!d.colors.length)return'Add at least one colour.';if(type==='text'&&!d.content.trim()&&!dr.title.trim())return'Write something first.';return''};
 const submit=(e?:any)=>{e?.preventDefault();const m=needs();if(m){setErr(m);return}let x={...dr};if(type==='link'&&!x.title)x.title=x.data.domain;if(type==='font')x.title=x.data.family;if(type==='file')x.title=x.data.name;if(type==='color'&&!x.title)x.title=x.data.name||x.data.hex;if((type==='image'||type==='logo'||type==='pattern')&&!x.title)x.title=x.data._name?x.data._name.replace(/\.[^.]+$/,''):'Untitled';onSave(x)};
 const names:Record<string,string>={color:'Colour',palette:'Palette',font:'Font',image:'Image',gallery:'Gallery reference',file:'File',text:'Text / Note',link:'Link / Website',logo:'Logo / Brand asset',pattern:'Pattern / Texture',section:'Section / Group',label:'Divider / Label'};
 const imageish=['image','logo','pattern'].includes(type)||kind==='gallery';const sav=kind==='gallery';
 return <Modal title={(edit?'Edit ':'Add ')+(names[edit?type:kind]||'item')} onClose={onClose} wide={type==='font'||type==='palette'||sav||type==='image'}>
  <form onSubmit={submit}>
   {type==='color'&&<ColourForm d={dr.data} set={set}/>}{type==='palette'&&<><Field l="Palette name"><input value={dr.title} onChange={e=>setDr({...dr,title:e.target.value})}/></Field><PaletteForm d={dr.data} set={set}/></>}
   {type==='font'&&<FontForm d={dr.data} set={set}/>}
   {imageish&&<ImageForm kind={sav?'gallery':(type as any)} d={dr.data} set={set} onMany={ds=>{onMany(ds)}} existing={existing}/>}
   {type==='file'&&<FileForm d={dr.data} set={set}/>}
   {type==='text'&&<TextForm d={dr.data} set={set} title={dr.title} setTitle={t=>setDr({...dr,title:t})}/>}
   {type==='link'&&<LinkForm d={dr.data} set={set} title={dr.title} setTitle={t=>setDr({...dr,title:t})} err={''}/>}
   {type==='section'&&<><Field l="Title"><input value={dr.title} onChange={e=>setDr({...dr,title:e.target.value})}/></Field><Field l="Instruction or description"><textarea rows={3} value={dr.data.desc} onChange={e=>set({...dr.data,desc:e.target.value})}/></Field></>}
   {type==='label'&&<><Field l="Label text"><input value={dr.data.text} onChange={e=>set({...dr.data,text:e.target.value})}/></Field><label className="mb-chk"><input type="checkbox" checked={!!dr.data.line} onChange={e=>set({...dr.data,line:e.target.checked})}/> Draw a dividing line</label></>}
   {(imageish&&(dr.data.asset||dr.data.url)||['color','palette','link','file'].includes(type)||(edit&&imageish))&&<>
    {['image','logo','pattern'].includes(type)&&<Field l="Title"><input value={dr.title} onChange={e=>setDr({...dr,title:e.target.value})}/></Field>}
    <Field l="Project relevance note" hint="Why this belongs on the board."><input value={dr.note} onChange={e=>setDr({...dr,note:e.target.value})}/></Field>
    <Field l="Tags (comma separated)"><TagInput tags={dr.tags} onTags={tags=>setDr({...dr,tags})}/></Field></>}
   {err&&<p className="mb-err" role="alert">{err}</p>}
   {!(sav)&&<footer><button type="button" className="mb-b" onClick={onClose}>Cancel</button><button type="submit" className="mb-b pri">{edit?'Save changes':'Add to board'}</button></footer>}
   {sav&&<footer><button type="button" className="mb-b" onClick={onClose}>Close</button></footer>}
  </form></Modal>}
export const previewItem=(d:Draft):Item=>({id:'p',type:d.type,title:d.title,x:0,y:0,w:300,h:200,z:0,tags:d.tags,note:d.note,at:0,data:d.data});
export {ItemView,uid,normHex};
