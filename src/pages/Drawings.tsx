import {useEffect,useMemo,useRef,useState} from 'react';
import {FONT,Geo,Look,PRESETS,SHEET,Show,Theme,cssVars,mainElement,measure,mini,model,sheet,spec} from '../lib/drawing';
import {DDoc,DMeta,createDrawing,geoOf,listDrawings,loadDrawing,presetDoc,saveDrawing} from '../lib/drawProjects';
import {softDelete} from '../lib/projectsHub';
import {listProjects,loadPay,UPay,UProj} from '../lib/uiProjects';
import {blockName,htmlFor,screenOf} from '../lib/uiRender';
import {embedCss,rasterize} from '../lib/pack';
import {svgToVectorPdf} from '../lib/vectorPdf';
import {download} from '../lib/io';
import {onRemote} from '../lib/tabs';
import {useAutosave} from '../lib/autosave';
import SendTo from '../components/SendTo';
import {toast} from '../lib/feedback';
import Icon from '../components/Icons';
const MONO='ibm-plex-mono';void FONT;
const uri=(s:string)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const today=()=>new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'drawing';
const copy=(t:string,ok:string)=>{const no=()=>toast({msg:'Copy was blocked by the browser. Use Download instead.',kind:'error'});if(!navigator.clipboard)return no();void navigator.clipboard.writeText(t).then(()=>toast(ok),no)};
/** Renders HTML in a hidden frame where scripts cannot run and nothing can be loaded from the internet, then reads the sizes. */
async function measureHtml(doc:string,width:number,name:string,pick:(d:Document)=>Element|null):Promise<Geo>{
 const f=document.createElement('iframe');f.setAttribute('sandbox','allow-same-origin');f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.style.cssText=`position:fixed;left:-20000px;top:0;border:0;visibility:hidden;width:${width}px;height:1400px`;
 try{await new Promise<void>((ok,no)=>{const t=setTimeout(()=>no(new Error('slow')),8000);f.onload=()=>{clearTimeout(t);ok()};f.srcdoc=doc;document.body.appendChild(f)});const d=f.contentDocument!;await Promise.race([d.fonts.ready,new Promise(r=>setTimeout(r,2500))]);
  const el=pick(d);if(!el)throw new Error('empty');const g=measure(el,name,width);if(!(g.w>0&&g.h>0))throw new Error('empty');return g}finally{f.remove()}}
const wrapHtml=(h:string)=>`<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';img-src data:;font-src data:"><style>body{margin:0;font-family:Archivo,Arial,sans-serif}</style></head><body>${h}</body></html>`;
const fromHtml=(h:string,w:number,name:string)=>measureHtml(wrapHtml(h),w,name,d=>mainElement(d.body));
const SAMPLE=`<style>
.card{width:320px;padding:16px;border-radius:24px;background:#fff;box-shadow:0 12px 32px rgba(0,0,0,.16);box-sizing:border-box}
.card h3{margin:0 0 8px;font-size:20px;line-height:28px}.card p{margin:0 0 16px;line-height:24px}
.card button{width:100%;height:44px;border:0;border-radius:8px;background:#111;color:#fff}
</style>
<div class="card"><h3>Title</h3><p>Some text in the card.</p><button>Continue</button></div>`;

function FromUi({onPick}:{onPick:(d:DDoc)=>void}){
 const[list,setList]=useState<UProj[]|null>(null);const[pid,setPid]=useState('');const[pay,setPay]=useState<UPay|null>(null);const[fi,setFi]=useState(0);const[busy,setBusy]=useState(0);const[err,setErr]=useState('');
 useEffect(()=>{listProjects().then(l=>{setList(l);if(l[0])setPid(l[0].id)},()=>setErr('Your UI / UX projects could not be read. Reload the page to try again.'))},[]);
 useEffect(()=>{let on=true;setPay(null);setFi(0);if(pid)loadPay(pid).then(p=>{if(on)setPay(p?.frames?.length?p:null)},()=>on&&setErr('That project could not be opened.'));return()=>{on=false}},[pid]);
 const fr=pay?.frames[fi];const go=async(i:number)=>{if(!pay||!fr)return;const b=fr.blocks[i];setBusy(b.id);setErr('');const s=screenOf(fr.vp,fr.cw,fr.ch),name=blockName(b);
  try{const geo=await measureHtml(htmlFor([b],pay.comps||[],pay.theme),s.w,name,d=>{const inn=d.querySelector('.blk .in');if(!inn)return null;const m=mainElement(inn);if(!m)return null;const k=m.parentElement;return m===inn&&k?k:m});
   onPick({v:1,title:name,src:'ui',from:`${list?.find(p=>p.id===pid)?.title||'UI project'} / ${fr.name}`,geo,look:{show:'both',theme:'paper'}})}catch{setErr(`“${name}” has nothing to measure. Pick another part.`)}finally{setBusy(0)}};
 if(list&&!list.length)return <p className="n9-note">You have no UI / UX projects yet. <a href="#/uibuilder">Make one</a>, then come back to draw any part of it.</p>;
 return <div className="dr-ui">{err&&<p className="n9-err" role="alert">{err}</p>}<div className="dr-two"><label className="n9-field">Project<select className="n9-in" value={pid} onChange={e=>setPid(e.target.value)}>{(list||[]).map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
  <label className="n9-field">Screen<select className="n9-in" value={fi} onChange={e=>setFi(+e.target.value)}>{(pay?.frames||[]).map((f,i)=><option key={f.id} value={i}>{f.name}</option>)}</select></label></div>
  {fr&&(fr.blocks.filter(b=>!b.hide).length?<div className="n9-chips" role="group" aria-label="Parts on this screen">{fr.blocks.map((b,i)=>b.hide?null:<button key={b.id} className="n9-chip" disabled={!!busy} onClick={()=>void go(i)}>{busy===b.id?'Measuring…':blockName(b)}</button>)}</div>:<p className="n9-note">This screen is empty.</p>)}</div>}
function HtmlBox({init,width,label,onDone}:{init:string;width:number;label:string;onDone:(h:string,w:number,g:Geo)=>void}){
 const[h,setH]=useState(init);const[w,setW]=useState(width);const[err,setErr]=useState('');const[busy,setBusy]=useState(false);
 const go=async()=>{setErr('');if(!h.trim()){setErr('Paste some HTML first.');return}setBusy(true);try{onDone(h,w,await fromHtml(h,w,'Component'))}catch{setErr('Nothing visible to measure. Include the element and its CSS (a <style> block or style="…"). Scripts and web links are not run.')}finally{setBusy(false)}};
 return <div className="dr-html"><label className="n9-field">HTML and CSS<textarea className="n9-in" rows={7} spellCheck={false} value={h} onChange={e=>setH(e.target.value)} placeholder="Paste one component with its CSS"/></label>
  <div className="n9-bar" style={{margin:0}}><label className="n9-note">Space available <input className="n9-in dr-num" type="number" min={120} max={2000} value={w} onChange={e=>setW(+e.target.value)} onBlur={()=>setW(x=>Math.min(2000,Math.max(120,x||390)))}/> px</label><button className="n9-btn sm pri" disabled={busy} onClick={()=>void go()}>{busy?'Measuring…':label}</button>{!h&&<button className="n9-btn sm" onClick={()=>setH(SAMPLE)}>Try a sample</button>}</div>{err&&<p className="n9-err" role="alert">{err}</p>}</div>}
function Home(){
 const[tab,setTab]=useState<'preset'|'ui'|'html'>('preset');const[saved,setSaved]=useState<DMeta[]|null>(null);
 useEffect(()=>{const f=()=>void listDrawings().then(setSaved,()=>setSaved([]));f();const g=(e:Event)=>{if(/^(drawing|\*)/.test(String((e as CustomEvent).detail)))f()};window.addEventListener('atlas:saved',g);const off=onRemote('drawing',f);return()=>{window.removeEventListener('atlas:saved',g);off()}},[]);
 const make=async(d:DDoc)=>{try{location.hash='#/drawings/'+await createDrawing(d)}catch{toast({msg:'The drawing could not be saved. Free some space in this browser, then try again.',kind:'error'})}};
 return <div className="wrap n9 dr-home"><header className="n9-head"><div><p className="n9-eye">Create / Dimensional Drawings</p><h1 className="n9-h1">Draw it like <em>an engineer.</em></h1>
   <p className="n9-lead">Turn any interface part into a technical sheet: sizes, gaps, corners, layers and formulas. It also checks touch size, matching corners and steady spacing for you.</p></div></header>
  <div className="n9-tabs" role="tablist" aria-label="Where to start">{([['preset','Ready-made parts'],['ui','From my UI / UX project'],['html','Paste HTML']] as const).map(([k,l])=><button key={k} role="tab" className="n9-tab" aria-selected={tab===k} onClick={()=>setTab(k)}>{l}</button>)}</div>
  <section className="dr-start" aria-label="Start a drawing">{tab==='preset'?<div className="dr-grid">{PRESETS.map(p=><button key={p.id} className="n9-card dr-pre" onClick={()=>void make(presetDoc(p.id))}><img src={uri(mini(p.geo(p.def)))} alt=""/><b>{p.name}</b><span>{p.what}</span></button>)}</div>
   :tab==='ui'?<FromUi onPick={d=>void make(d)}/>:<HtmlBox init="" width={390} label="Measure and draw" onDone={(h,w,g)=>void make({v:1,title:'Component',src:'html',html:h,width:w,geo:g,look:{show:'both',theme:'paper'}})}/>}</section>
  <h2 className="n9-sec">Your drawings</h2>{saved===null?<p className="n9-note">Loading…</p>:!saved.length?<p className="n9-note">Nothing here yet. Pick a part above; it saves by itself and also appears in <a href="#/projects">My Projects</a>.</p>
  :<ul className="dr-list">{saved.map(m=><li key={m.id} className="n9-card"><a href={'#/drawings/'+m.id}><b>{m.title}</b><span className="n9-note">{m.info}</span></a><button className="n9-icon" aria-label={'Move '+m.title+' to Trash'} onClick={()=>void softDelete('Drawing',m.id,m.title,m.info).then(()=>listDrawings().then(setSaved))}><Icon n="trash" s={15}/></button></li>)}</ul>}
  <p className="n9-note" style={{marginTop:28}}>The sheet style follows the idea of <a href="https://github.com/enesozturk/dimensional-drawing" target="_blank" rel="noreferrer">enesozturk/dimensional-drawing</a> (MIT), a free skill for coding agents. This tool is original code and works without an agent.</p></div>}
function Num({f,v,on}:{f:[string,string,number,number];v:number;on:(n:number)=>void}){const[,l,a,b]=f;const[t,setT]=useState(String(v));useEffect(()=>setT(String(v)),[v]);const ok=(s:string)=>{const n=+s;if(s.trim()===''||!Number.isFinite(n))return;on(Math.min(b,Math.max(a,n)))};
 return <label className="dr-f" data-nohint="1"><span>{l}</span><input type="range" min={a} max={b} value={v} aria-label={l} onChange={e=>on(+e.target.value)}/><input className="n9-in dr-num" type="number" min={a} max={b} value={t} aria-label={l+' in pixels'} onChange={e=>{setT(e.target.value);const n=+e.target.value;if(e.target.value&&n>=a&&n<=b)on(n)}} onBlur={()=>{ok(t);setT(String(v))}} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/></label>}
function Editor({id,first}:{id:string;first:DDoc}){
 const[d,setD]=useState(first);const[st,setSt]=useState<'saved'|'saving'|'failed'>('saved');const[css,setCss]=useState('');const[anim,setAnim]=useState(0);const[zoom,setZoom]=useState(false);const[menu,setMenu]=useState(false);const[busy,setBusy]=useState('');
 const auto=useAutosave(async()=>{setSt('saving');try{await saveDrawing(id,d);setSt('saved');return true}catch{setSt('failed');return false}},500);
 const set=(x:Partial<DDoc>)=>{setD(o=>({...o,...x}));setSt('saving');auto.later()};const look=(x:Partial<Look>)=>set({look:{...d.look,...x}});
 useEffect(()=>{void embedCss([MONO]).then(setCss,()=>{})},[]);
 useEffect(()=>{if(!menu)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenu(false)},c=(e:MouseEvent)=>{if(!(e.target as Element).closest('.dr-ex'))setMenu(false)};window.addEventListener('keydown',k);window.addEventListener('mousedown',c);return()=>{window.removeEventListener('keydown',k);window.removeEventListener('mousedown',c)}},[menu]);
 useEffect(()=>{if(!anim)return;const t=setTimeout(()=>setAnim(0),5600);return()=>clearTimeout(t)},[anim]);
 const pre=PRESETS.find(p=>p.id===d.preset);const g=useMemo(()=>geoOf(d)!,[d]);const lk:Look=useMemo(()=>({...d.look,labels:{...d.look.labels,name:d.title||g.name},date:today()}),[d.look,d.title,g]);
 const svg=useMemo(()=>sheet(g,lk,{fontCss:css,animate:anim>0}),[g,lk,css,anim]);const M=useMemo(()=>model(g,lk.labels),[g,lk]);const name=slug(d.title);
 const out=async(what:string,f:()=>Promise<void>|void)=>{setMenu(false);setBusy(what);try{await f()}catch{toast({msg:`The ${what} file could not be made. Try SVG instead.`,kind:'error'})}finally{setBusy('')}};
 const still=async(animate=false)=>sheet(g,lk,{fontCss:css||await embedCss([MONO]),animate});
 const items:[string,string,()=>void][]=[['PDF','Sharp at any size, for print',()=>void out('PDF',async()=>{const r=await svgToVectorPdf([{svg:await still(),wPt:SHEET.w*.7,hPt:SHEET.h*.7}],d.title);download(name+'.pdf',r.blob);if(r.warnings.length)toast({msg:'The PDF is missing something: '+r.warnings[0],kind:'error'})})],['PNG','Picture, 3400 × 2120',()=>void out('PNG',async()=>download(name+'.png',await rasterize(await still(),SHEET.w*2,SHEET.h*2,'image/png',1)))],
  ['SVG','Editable in Figma or Illustrator',()=>void out('SVG',async()=>download(name+'.svg',await still(),'image/svg+xml'))],['Animated SVG','Draws itself when opened',()=>void out('SVG',async()=>download(name+'-animated.svg',await still(true),'image/svg+xml'))]];
 const T=(l:string,v:string,opts:[string,string][],on:(x:string)=>void)=><div className="dr-seg"><span className="n9-mono">{l}</span><div className="n9-chips" role="group" aria-label={l}>{opts.map(([k,t])=><button key={k} className="n9-chip" aria-pressed={v===k} onClick={()=>on(k)}>{t}</button>)}</div></div>;
 const parts=g.rows.flat();const bad=M.checks.filter(c=>!c.ok).length;
 return <div className="wrap n9 dr"><header className="dr-top"><a className="n9-btn sm" href="#/drawings"><Icon n="left" s={14}/>All drawings</a><input className="n9-in dr-name" aria-label="Drawing name" value={d.title} maxLength={60} onChange={e=>set({title:e.target.value})}/>
   <span className="n9-note" role="status">{st==='saved'?'Saved':st==='saving'?'Saving…':'Could not save'}{st==='failed'&&<button className="n9-btn sm" onClick={()=>auto.later(0)}>Try again</button>}</span>
   <span className="dr-acts"><button className="n9-btn sm" onClick={()=>setAnim(a=>a+1)}><Icon n="play" s={14}/>Play drawing</button><button className="n9-btn sm" onClick={()=>copy(spec(g,lk),'Prompt copied. Paste it into Claude, Codex or Cursor.')}><Icon n="copy" s={14}/>Copy build prompt</button><button className="n9-btn sm" onClick={()=>copy(cssVars(g,lk),'CSS sizes copied')}><Icon n="copy" s={14}/>Copy CSS sizes</button>
    <SendTo studio="Drawing" id={id} cls="n9-btn sm"/>
    <span className="dr-ex"><button className="n9-btn sm pri" aria-haspopup="menu" aria-expanded={menu} disabled={!!busy} onClick={()=>setMenu(!menu)}><Icon n="download" s={14}/>{busy?'Making '+busy+'…':'Download'}</button>{menu&&<span className="n9-menu" role="menu">{items.map(([n,w,f])=><button key={n} role="menuitem" onClick={f}><b>{n}</b><small>{w}</small></button>)}</span>}</span></span></header>
  <div className="dr-main"><div className="dr-view"><div className={'dr-paper'+(zoom?' big':'')} tabIndex={0} role="group" aria-label="Drawing sheet. Scroll to move around"><img key={anim} src={uri(svg)} width={SHEET.w} height={SHEET.h} alt={`Technical drawing of ${d.title||g.name}, ${Math.round(g.w)} by ${Math.round(g.h)} pixels. The same facts are in the table below.`}/></div>
    <div className="n9-bar dr-under"><button className="n9-btn sm" aria-pressed={zoom} onClick={()=>setZoom(!zoom)}><Icon n="fit" s={14}/>{zoom?'Fit to view':'Actual size'}</button>{T('Labels',d.look.show,[['both','Both'],['codes','Codes'],['px','Pixels']],v=>look({show:v as Show}))}{T('Paper',d.look.theme,[['paper','Warm'],['white','White'],['blueprint','Blueprint']],v=>look({theme:v as Theme}))}</div>
    <section className="dr-chk" aria-label="Design checks"><h2>{bad?`${bad} thing${bad>1?'s':''} to look at`:'Checks passed'}</h2><ul>{M.checks.map(c=><li key={c.t} className={c.ok?'ok':'fix'}><Icon n={c.ok?'check':'warn'} s={15}/>{c.t}</li>)}{!M.checks.length&&<li>No checks apply to this part.</li>}</ul></section>
    <details className="dr-tab"><summary>Sizes as a table</summary><table><thead><tr><th scope="col">Code</th><th scope="col">Pixels</th><th scope="col">Used for</th></tr></thead><tbody>{M.codes.filter(c=>c.use.length).map(c=><tr key={c.c}><th scope="row">{c.c}</th><td>{c.v}</td><td>{c.use.join(', ')}</td></tr>)}</tbody></table>{M.formulas.map(f=><p key={f} className="n9-mono">{f}</p>)}</details></div>
   <aside className="dr-side" aria-label="Drawing settings">{pre?<section><div className="dr-h"><h2>Sizes</h2><button className="n9-btn sm" onClick={()=>set({p:{...pre.def}})}><Icon n="reset" s={13}/>Reset</button></div>{pre.fields.map(f=><Num key={f[0]} f={f} v={d.p?.[f[0]]??pre.def[f[0]]} on={n=>set({p:{...pre.def,...d.p,[f[0]]:n}})}/>)}</section>
     :d.src==='html'?<section><h2>Source</h2><HtmlBox init={d.html||''} width={d.width||390} label="Measure again" onDone={(h,w,geo)=>{set({html:h,width:w,geo});toast('Measured again')}}/></section>:<section><h2>Source</h2><p className="n9-note">Measured from {d.from}. If you change that screen later, make a new drawing to get the new sizes.</p></section>}
    <section><h2>Part names</h2>{parts.slice(0,24).map(p=><label key={p.id} className="dr-f nm" data-nohint="1"><span>{p.label}</span><input className="n9-in" value={d.look.labels?.[p.id]??''} placeholder={p.label} maxLength={28} onChange={e=>{const l={...d.look.labels};if(e.target.value)l[p.id]=e.target.value;else delete l[p.id];look({labels:l})}}/></label>)}</section>
    <section><h2>Note on the sheet</h2><textarea className="n9-in" rows={3} maxLength={200} aria-label="Note on the sheet" value={d.look.notes||''} onChange={e=>look({notes:e.target.value})} placeholder="Anything the builder should know"/></section></aside></div></div>}
export default function Drawings({id}:{id?:string}){
 const[d,setD]=useState<DDoc|null|undefined>(undefined);const[bad,setBad]=useState(false);
 useEffect(()=>{if(!id)return;let on=true;setD(undefined);setBad(false);loadDrawing(id).then(x=>{if(!on)return;setD(x&&geoOf(x)?x:null)},()=>on&&setBad(true));return()=>{on=false}},[id]);
 if(!id)return <Home/>;if(d)return <Editor key={id} id={id} first={d}/>;
 if(d===undefined&&!bad)return <div className="wrap note" role="status">Opening…</div>;
 return <div className="wrap n9"><section className="rs"><h1 className="n9-h1">{bad?'This drawing could not be opened.':'Drawing not found.'}</h1><p className="n9-lead">{bad?'Nothing was changed. Reload the page to try again.':'It may be in Trash, or saved in another browser.'}</p><div className="rs-act"><a className="n9-btn pri" href="#/drawings">All drawings</a><a className="n9-btn" href="#/projects">My Projects</a></div></section></div>}
