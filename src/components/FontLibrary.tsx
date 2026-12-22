import {useEffect,useMemo,useRef,useState} from 'react';
import {A} from '../lib/data';
import {CATLABEL,COLLECTIONS,INDIC,REFS,SCRIPT,Cat,fam,getShort,loadCat,loadRemote,scriptsFor,setShort,sourceLinks} from '../lib/fontcat';
const SORTS:[string,string][]=[['az','A to Z'],['new','Recently updated'],['wt','Most weights'],['sc','Most scripts'],['shuf','Shuffle (for discovery)']];
const bundled=new Set(A.fonts.map(f=>f.slug));
const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
function Card({c,text,sub,short,toggle,use}:{c:Cat;text:string;/** the script files the preview text needs */sub:string;short:boolean;toggle:()=>void;use:()=>void}){
 const ref=useRef<HTMLDivElement>(null);const[st,setSt]=useState<'idle'|'ok'|'fail'>('idle');
 useEffect(()=>{const el=ref.current;if(!el)return;let on=false;const go=()=>{if(on)return;on=true;Promise.all(sub.split(',').map(s=>loadRemote(c,undefined,s))).then(r=>setSt(r.some(Boolean)?'ok':'fail'))};if(typeof IntersectionObserver==='undefined'){go();return}const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){go();io.disconnect()}},{rootMargin:'200px'});io.observe(el);return()=>io.disconnect()},[c.id,sub]);
 const sc=c.subsets.filter(s=>SCRIPT[s]&&!['math','symbols','latin-ext','cyrillic-ext'].includes(s));
 return <div ref={ref} className="card" style={{display:'grid',gap:6,alignContent:'start'}}>
  <div className="row" style={{justifyContent:'space-between',gap:6}}><b>{c.family}</b><span className="note">{CATLABEL[c.category]||c.category}</span></div>
  <div aria-label={'Preview of '+c.family} style={{fontFamily:st==='ok'?`'${fam(c)}', serif`:'inherit',fontSize:28,lineHeight:1.15,minHeight:36,opacity:st==='ok'?1:.35,overflowWrap:'anywhere'}}>{text}</div>
  {st==='fail'&&<div className="note">Preview needs an internet connection (loaded from the Fontsource CDN). Details below still work.</div>}
  <div className="note">{c.weights.length} weight{c.weights.length===1?'':'s'} ({c.weights[0]}–{c.weights[c.weights.length-1]}){c.italic?' · italic':''}{c.variable?' · variable':''} · {c.license} · updated {c.modified}</div>
  <div className="note">Scripts: {sc.length?sc.map(s=>(SCRIPT[s].label.split(' (')[0])).join(', '):'see source'}</div>
  <div className="row" style={{gap:4}}>{bundled.has(c.id)&&<span className="chip on" title="The font file ships inside this app, so it works offline">bundled</span>}<button className="chip" aria-pressed={short} onClick={toggle}>{short?'In shortlist':'Add to shortlist'}</button><button className="chip" onClick={use}>Use in specimen</button></div>
  <div className="row" style={{gap:8,fontSize:12}}>{sourceLinks(c).map(([n,u])=><a key={n} href={u} target="_blank" rel="noreferrer noopener">{n} ↗</a>)}</div></div>}
export default function FontLibrary({onUse}:{onUse:(id:string)=>void}){
 const[all,setAll]=useState<Cat[]|null>(null);const[err,setErr]=useState('');const[q,setQ]=useState('');const[cat,setCat]=useState('');const[scr,setScr]=useState('');const[col,setCol]=useState('');const[lic,setLic]=useState('');
 const[vf,setVf]=useState(false);const[it,setIt]=useState(false);const[bd,setBd]=useState(false);const[sh,setSh]=useState(false);const[fresh,setFresh]=useState(false);const[urdu,setUrdu]=useState(false);const[sort,setSort]=useState('az');const[n,setN]=useState(36);const[txt,setTxt]=useState('');const[short,setShortS]=useState<string[]>(getShort());const[seed,setSeed]=useState(1);
 useEffect(()=>{loadCat().then(setAll).catch(e=>setErr(String(e.message||e)))},[]);
 useEffect(()=>{const f=()=>setShortS(getShort());window.addEventListener('atlas-fontshort',f);return()=>window.removeEventListener('atlas-fontshort',f)},[]);
 const scripts=useMemo(()=>{const m=new Map<string,number>();all?.forEach(c=>c.subsets.forEach(s=>{if(SCRIPT[s])m.set(s,(m.get(s)||0)+1)}));return[...m].sort((a,b)=>b[1]-a[1])},[all]);
 const cols=useMemo(()=>{if(!all)return{};const ids=new Set(all.map(c=>c.id));const o:Record<string,string[]>={};for(const k in COLLECTIONS)o[k]=COLLECTIONS[k].filter(i=>ids.has(i));return o},[all]);
 const list=useMemo(()=>{if(!all)return[];const ql=q.trim().toLowerCase();const cs=col?new Set(cols[col]):null;const cutoff=new Date();cutoff.setFullYear(cutoff.getFullYear()-1);const cut=cutoff.toISOString().slice(0,10);
  let r=all.filter(c=>(!ql||c.family.toLowerCase().includes(ql)||c.id.includes(ql))&&(!cat||c.category===cat)&&(!scr||(scr==='indic'?c.subsets.some(s=>INDIC.includes(s)):c.subsets.includes(scr)))&&(!cs||cs.has(c.id))&&(!lic||(lic==='OFL'?c.license.startsWith('OFL'):lic==='Apache'?c.license.startsWith('Apache'):!c.license.startsWith('OFL')&&!c.license.startsWith('Apache')))&&(!vf||c.variable)&&(!it||c.italic)&&(!bd||bundled.has(c.id))&&(!sh||short.includes(c.id))&&(!fresh||c.modified>=cut)&&(!urdu||/nastaliq|urdu/.test(c.id)));
  if(sort==='new')r=[...r].sort((a,b)=>b.modified.localeCompare(a.modified));else if(sort==='wt')r=[...r].sort((a,b)=>b.weights.length-a.weights.length);else if(sort==='sc')r=[...r].sort((a,b)=>b.subsets.length-a.subsets.length);else if(sort==='shuf')r=[...r].sort((a,b)=>hash(a.id+seed)-hash(b.id+seed));else r=[...r].sort((a,b)=>a.family.localeCompare(b.family));
  return r},[all,q,cat,scr,col,lic,vf,it,bd,sh,fresh,urdu,sort,short,seed,cols]);
 const toggle=(id:string)=>{const a=getShort();setShort(a.includes(id)?a.filter(x=>x!==id):[...a,id])};
 useEffect(()=>setN(36),[q,cat,scr,col,lic,vf,it,bd,sh,fresh,urdu,sort]);
 const sampleFor=(c:Cat)=>txt||(scr&&scr!=='indic'&&SCRIPT[scr]?.sample&&c.subsets.includes(scr)?SCRIPT[scr].sample!:scr==='indic'?(INDIC.map(s=>c.subsets.includes(s)?SCRIPT[s].sample:'').find(Boolean)||'Aa Bb 123'):'Make it plainly. 0123');
 const subFor=(c:Cat)=>{const t=sampleFor(c);const need=scriptsFor(t,c.subsets);if(scr&&scr!=='indic'&&c.subsets.includes(scr)&&!need.includes(scr)&&!txt)need.push(scr);if(!need.length||/[a-z0-9]/i.test(t))need.push(c.def);return[...new Set(need)].join(',')};
 if(err)return <div className="card" role="alert"><b>The catalogue could not be loaded.</b><p className="hint">{err}. The 124 bundled families on the Specimens tab still work.</p></div>;
 if(!all)return <p className="hint" role="status">Loading the catalogue…</p>;
 return <div style={{display:'grid',gap:12}}>
  <p className="lead" style={{margin:0}}>{all.length.toLocaleString()} open-licence families (metadata snapshot of the Fontsource API, fetched 20 Dec 2026). Only the 124 marked "bundled" ship inside this app. Previews of the rest load from the public Fontsource CDN while you look at them, so they need an internet connection; nothing is downloaded to your disk. To use a font in your own work, follow its source link and read its licence.</p>
  <div className="card" style={{display:'grid',gap:8}}>
   <div className="row" style={{gap:8}}><input className="in" style={{flex:'1 1 220px'}} placeholder="Search by name…" aria-label="Search the font library" value={q} onChange={e=>setQ(e.target.value)}/><input className="in" style={{flex:'1 1 220px'}} placeholder="Preview text (leave empty for a sample)" aria-label="Preview text" value={txt} onChange={e=>setTxt(e.target.value)}/></div>
   <div className="row" style={{gap:8}}>
    <label className="f">Style<select className="in" value={cat} onChange={e=>setCat(e.target.value)}><option value="">All styles</option>{Object.keys(CATLABEL).filter(k=>all.some(c=>c.category===k)).map(k=><option key={k} value={k}>{CATLABEL[k]}</option>)}</select></label>
    <label className="f">Script / language<select className="in" value={scr} onChange={e=>setScr(e.target.value)}><option value="">Any</option><option value="indic">Any Indian script</option>{scripts.map(([s,k])=><option key={s} value={s}>{SCRIPT[s].label.split(' (')[0]} ({k})</option>)}</select></label>
    <label className="f">Collection<select className="in" value={col} onChange={e=>setCol(e.target.value)}><option value="">All</option>{Object.keys(cols).map(k=><option key={k} value={k}>{k} ({cols[k].length})</option>)}</select></label>
    <label className="f">Licence<select className="in" value={lic} onChange={e=>setLic(e.target.value)}><option value="">Any open licence</option><option value="OFL">SIL OFL</option><option value="Apache">Apache 2.0</option><option value="Other">Other (MIT, UFL, CC0…)</option></select></label>
    <label className="f">Sort<select className="in" value={sort} onChange={e=>{setSort(e.target.value);if(e.target.value==='shuf')setSeed(s=>s+1)}}>{SORTS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>
   <div className="row" style={{gap:6}}>
    {([['Variable',vf,setVf],['Has italic',it,setIt],['Bundled (works offline)',bd,setBd],['Updated in the last year',fresh,setFresh],['Urdu / Nastaliq names',urdu,setUrdu],['My shortlist',sh,setSh]] as [string,boolean,(v:boolean)=>void][]).map(([l,v,f])=><button key={l} className={'chip'+(v?' on':'')} aria-pressed={v} onClick={()=>f(!v)}>{l}</button>)}
    {sort==='shuf'&&<button className="chip" onClick={()=>setSeed(s=>s+1)}>Shuffle again</button>}</div>
   <div className="note" role="status">{list.length.toLocaleString()} match{list.length===1?'':'es'} · showing {Math.min(n,list.length)} · {short.length} in shortlist. Script filters use the font's declared subsets, which show that a script exists but not how complete it is. Collections are my editorial picks, not data from the source. Arabic-script support does not guarantee Urdu: check the specimen for Nastaliq-style forms.</div></div>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(min(100%,300px),1fr))',gap:10}}>{list.slice(0,n).map(c=><Card key={c.id} c={c} text={sampleFor(c)} sub={subFor(c)} short={short.includes(c.id)} toggle={()=>toggle(c.id)} use={()=>onUse(c.id)}/>)}</div>
  {n<list.length&&<button className="btn ghost" onClick={()=>setN(n+36)}>Show 36 more</button>}
  {!list.length&&<p className="hint">Nothing matches. Clear a filter or two.</p>}
  <details className="card"><summary><b>Fonts you named (research status)</b></summary><p className="hint">I searched the web for each name on 20 Dec 2026. These are commercial or personal-use fonts, so none is bundled; follow the link to the official or vendor page. Anything marked unconfirmed needs your input before I would call it identified.</p>
   <ul style={{listStyle:'none',padding:0,margin:0,display:'grid',gap:8}}>{REFS.map(r=><li key={r.name}><b>{r.name}</b> <span className="chip">{r.status}</span><div className="note">{r.note}</div><div className="row" style={{gap:8,fontSize:12}}>{r.links.map(([n,u])=><a key={n} href={u} target="_blank" rel="noreferrer noopener">{n} ↗</a>)}</div></li>)}</ul></details>
 </div>}
