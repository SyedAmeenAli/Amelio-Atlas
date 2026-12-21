// Export dialog: pick exactly which layers go out. Guides and the preview background never export; reference images only if you tick them.
import {useEffect,useState} from 'react';
import {Dlg} from './TraceDlg';
import {VARIANTS,Variant,variantLayers,variantMono} from './TraceLogo';
import {Project,blobToDataUrl,getAssetBlob,slug,touch} from '../lib/trace';
import {buildSvg} from '../lib/traceSvg';
import {download,svgToPng} from '../lib/io';
import {addItem,saveAsset,useMB} from '../lib/moodboard';

export function ExportDialog({p,onClose,say,onExported}:{p:Project;onClose:()=>void;say:(m:string)=>void;onExported:()=>void}){
 const{boards}=useMB();
 const[fmt,setFmt]=useState<'svg'|'png'|'pdf'|'json'>('svg');const[variant,setVariant]=useState<Variant|''>('');const isLogo=p.kind==='logo';
 const[ids,setIds]=useState<string[]>(()=>p.layers.filter(l=>l.type==='vector'&&l.visible).map(l=>l.id));
 const[crop,setCrop]=useState(p.exp.crop);const[tr,setTr]=useState(p.exp.transparent);const[bg,setBg]=useState('#ffffff');const[scale,setScale]=useState(p.exp.scale);const[custom,setCustom]=useState('');
 const[prev,setPrev]=useState('');const[dim,setDim]=useState({w:p.w,h:p.h});const[err,setErr]=useState('');const[busy,setBusy]=useState(false);const[board,setBoard]=useState('');
 const live=boards.filter(b=>!b.archived);
 const hasObjs=p.objs.some(o=>ids.includes(o.layer))||p.layers.some(l=>l.ref&&ids.includes(l.id));
 const opts=(sc:number)=>({layers:ids,crop,bg:tr?null:bg,scale:sc,mono:variant?variantMono(variant):undefined});
 const pickVariant=(v:Variant|'')=>{setVariant(v);if(v)setIds(variantLayers(p,v))};
 useEffect(()=>{let dead=false;const t=setTimeout(async()=>{try{const r=await buildSvg(p,{layers:ids,crop,mono:variant?variantMono(variant):undefined});if(dead)return;setDim({w:r.w,h:r.h});setPrev('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(r.svg));setErr('')}catch(e:any){if(!dead)setErr(String(e.message||e))}},120);return()=>{dead=true;clearTimeout(t)}},[ids.join(),crop,variant]);
 const toggle=(id:string)=>setIds(a=>a.includes(id)?a.filter(x=>x!==id):[...a,id]);
 const name=slug(p.title)+(variant&&variant!=='full'?'-'+variant:'');
 const allVariants=async()=>{setBusy(true);setErr('');try{let n=0;for(const[v]of VARIANTS){const l=variantLayers(p,v);if(!l.length||!p.objs.some(o=>l.includes(o.layer)))continue;const r=await buildSvg(p,{layers:l,crop:true,mono:variantMono(v)});download(slug(p.title)+'-'+v+'.svg',r.svg,'image/svg+xml');n++;await new Promise(z=>setTimeout(z,350))}say(n?n+' variant SVG files saved (your browser may ask to allow multiple downloads). Symbol and wordmark files need layer roles.':'No variants to export yet.')}catch(e:any){setErr(String(e.message||e))}setBusy(false)};
 const pxScale=()=>{const c=+custom;if(custom&&c>0)return Math.min(8000/Math.max(dim.w,dim.h),c/dim.w);return scale};
 const run=async()=>{setErr('');if(fmt!=='json'&&!hasObjs){setErr('Nothing to export: tick at least one layer that has artwork.');return}setBusy(true);
  try{p.exp={scale,transparent:tr,crop};touch(p);
   if(fmt==='svg'){const r=await buildSvg(p,opts(1));download(name+'.svg',r.svg,'image/svg+xml');say('SVG saved: '+r.w+' × '+r.h+'. '+(ids.some(i=>p.layers.find(l=>l.id===i)?.ref)?'It includes a reference image because you ticked one.':'It contains only vector paths, with no reference image.'))}
   else if(fmt==='png'){const sc=pxScale();const r=await buildSvg(p,{...opts(1)});const w=Math.max(1,Math.round(r.w*sc)),h=Math.max(1,Math.round(r.h*sc));if(Math.max(w,h)>8000){setErr('That is larger than 8000 px. Choose a smaller scale.');setBusy(false);return}const b=await svgToPng(r.svg,w,h,tr?undefined:bg);download(name+(sc!==1?'@'+Math.round(sc*100)/100+'x':'')+'.png',b,'image/png');say('PNG saved: '+w+' × '+h+' px, '+(tr?'transparent background.':'on a solid background.'))}
   else if(fmt==='pdf'){const{svgToVectorPdf}=await import('../lib/vectorPdf');const r=await buildSvg(p,{layers:ids,crop,bg:tr?null:bg});const sv=r.svg.replace(/<style>[\s\S]*?<\/style>/,'');const pt=(v:number)=>p.units==='mm'?v*2.8346:p.units==='in'?v*72:v*.75;const pdf=await svgToVectorPdf([{svg:sv,wPt:pt(r.w),hPt:pt(r.h)}],p.title);download(name+'.pdf',pdf.blob,'application/pdf');say('Vector PDF saved ('+(pdf.blob.size/1024).toFixed(0)+' KB). Text becomes outlines. A PDF page has no fill unless you pick a background, so viewers show it on white.'+(pdf.warnings.length?' Skipped: '+pdf.warnings.join('; ')+'.':''))}
   else{const assets:Record<string,string>={};for(const l of p.layers){if(!l.ref)continue;const b=await getAssetBlob(l.ref.asset);if(b)assets[l.ref.asset]=await blobToDataUrl(b)}download(name+'.amelio-trace.json',JSON.stringify({v:1,kind:'amelio-trace',project:p,assets}),'application/json');say('Project file saved with layers, vector paths and reference images. Open it from the Trace & Vector start screen.')}
   onExported()}catch(e:any){setErr('Export failed: '+String(e.message||e))}setBusy(false)};
 const copy=async()=>{try{const r=await buildSvg(p,opts(1));await navigator.clipboard.writeText(r.svg);say('SVG markup copied.')}catch(e:any){setErr('Could not copy: '+String(e.message||e))}};
 const toBoard=async()=>{if(!board){setErr('Choose a moodboard first.');return}setBusy(true);try{const r=await buildSvg(p,opts(1));const a=await saveAsset(new File([r.svg],name+'.svg',{type:'image/svg+xml'}));const b=boards.find(x=>x.id===board);const y=b&&b.items.length?Math.max(...b.items.map(i=>i.y+i.h))+60:0;
  addItem(board,{type:'logo',title:p.title,note:'Traced vector (SVG) from Trace & Vector.',tags:['traced'],x:0,y,data:{variant:'Primary',usage:'',dark:false,ref:'upload',asset:a,alt:p.title}});say('Added to the moodboard “'+(b?.title||'')+'” as a logo/asset. Open it from Moodboard.')}catch(e:any){setErr(String(e.message||e))}setBusy(false)};
 return <Dlg title="Export" onClose={onClose} wide>
  <div className="tv-exp">
   <div>
    <div className="tv-seg" role="group" aria-label="Format">{([['svg','SVG'],['png','PNG'],['pdf','PDF'],['json','Project']] as const).map(([k,l])=><button key={k} aria-pressed={fmt===k} onClick={()=>setFmt(k)}>{l}</button>)}</div>
    <p className="tv-hint">{fmt==='svg'?'Editable vector paths with clean grouping and IDs. No hidden reference image unless you tick one.':fmt==='png'?'A bitmap with a true alpha channel when the background is transparent.':fmt==='pdf'?'Vector PDF. Shapes stay vector; text becomes outlines.':'Everything: layers, paths and reference images, to reopen later or move to another browser.'}</p>
    {isLogo&&fmt!=='json'&&<><h4>Logo variant</h4><div className="tv-row" role="group" aria-label="Logo variant"><button className={'tv-chip'+(!variant?' on':'')} onClick={()=>pickVariant('')}>Custom layers</button>{VARIANTS.map(([k,l])=><button key={k} className={'tv-chip'+(variant===k?' on':'')} aria-pressed={variant===k} onClick={()=>pickVariant(k)}>{l}</button>)}</div><p className="tv-hint">Black and White recolour every fill and stroke to one colour. Symbol only and Wordmark only use layers by role (set in Layers).</p></>}
    {fmt!=='json'&&<><h4>Layers included</h4><ul className="tv-exl">{p.layers.map(l=><li key={l.id}><label className="tv-chk"><input type="checkbox" checked={ids.includes(l.id)} onChange={()=>toggle(l.id)}/> <span>{l.name}</span> <em>{l.ref?'reference image':p.objs.filter(o=>o.layer===l.id).length+' objects'}{!l.visible?' · hidden':''}</em></label></li>)}</ul>
     {p.layers.some(l=>l.ref&&ids.includes(l.id))&&<p className="tv-warn">A reference image is ticked, so it will be in the file. Untick it to export only your artwork.</p>}
     <label className="tv-chk"><input type="checkbox" checked={crop} onChange={e=>setCrop(e.target.checked)}/> Crop to artwork instead of the full artboard</label></>}
    {(fmt==='png'||fmt==='pdf')&&<><label className="tv-chk"><input type="checkbox" checked={tr} onChange={e=>setTr(e.target.checked)}/> Transparent background</label>{!tr&&<label className="tv-f"><span>Background colour</span><input type="color" value={bg} onChange={e=>setBg(e.target.value)}/></label>}</>}
    {fmt==='png'&&<><h4>Size</h4><div className="tv-row">{[1,2,3].map(s=><button key={s} className={'tv-chip'+(!custom&&scale===s?' on':'')} onClick={()=>{setScale(s);setCustom('')}}>{s}×</button>)}<label className="tv-f inline"><span>or width px</span><input type="number" min={16} max={8000} value={custom} placeholder="custom" onChange={e=>setCustom(e.target.value)}/></label></div><p className="tv-hint mono">Output: {Math.round(dim.w*pxScale())} × {Math.round(dim.h*pxScale())} px</p></>}
    {err&&<p className="mb-err tv-err" role="alert">{err}</p>}
    <div className="tv-row"><button className="tv-b pri" disabled={busy} onClick={run}>{busy?'Working…':fmt==='json'?'Download project file':'Download '+fmt.toUpperCase()}</button>{fmt==='svg'&&<button className="tv-b" disabled={busy} onClick={copy}>Copy SVG markup</button>}{isLogo&&fmt==='svg'&&<button className="tv-b" disabled={busy} onClick={allVariants}>All variants (SVG)</button>}</div>
    {fmt!=='json'&&<><h4>Add result to a moodboard</h4><div className="tv-row"><select aria-label="Moodboard" value={board} onChange={e=>setBoard(e.target.value)}><option value="">{live.length?'Choose a moodboard…':'No moodboards yet'}</option>{live.map(b=><option key={b.id} value={b.id}>{b.title}</option>)}</select><button className="tv-b" disabled={busy||!live.length} onClick={toBoard}>Add SVG</button></div><p className="tv-hint">Saves the traced SVG as a new asset. Nothing already on the moodboard is changed.</p></>}
    <p className="tv-hint">Trace artwork you own or have permission to adapt. Vectorising an image does not give you the right to use it.</p>
   </div>
   <div><h4>Preview</h4><div className={'tv-prev '+(tr||fmt==='svg'?'chk':'')} style={!tr&&fmt!=='svg'?{background:bg}:undefined}>{prev&&hasObjs?<img src={prev} alt="Export preview"/>:<span>Nothing to preview</span>}</div><p className="tv-hint mono">{dim.w} × {dim.h} {p.units}. The checkerboard shows transparent areas.</p></div>
  </div></Dlg>}
