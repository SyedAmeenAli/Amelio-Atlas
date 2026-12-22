import {keep} from '../lib/ls';
import {lazy,Suspense,useEffect,useMemo,useRef,useState} from 'react';
const PdfPageView=lazy(()=>import('../lib/PdfPageView'));
type PdfStatus={state:'loading'|'ready'|'error';msg?:string;hits?:number;pages?:number};import {col,getStore,loadPages,loadText,Page,pad,pageImg,pdfAt,PDF_URL,setStore,thumb,TOTAL} from '../lib/data';import {useStore} from '../lib/useStore';
export default function Book({page,folio}:{page?:number;folio?:string}){
 const[pages,setPages]=useState<Page[]>([]);const[text,setText]=useState<Record<number,string>>({});const st=useStore();
 const[zoom,setZoom]=useState<'width'|'page'|number>('page');const[go,setGo]=useState('');const[copied,setCopied]=useState(false);const[txt,setTxt]=useState(false);
 const[reader,setReader]=useState<'pdf'|'img'>(()=>localStorage.getItem('atlas.reader')==='img'?'img':'pdf');const[ps,setPs]=useState<PdfStatus>({state:'loading'});const[fq,setFq]=useState('');const[fin,setFin]=useState('');const[side,setSide]=useState<'thumbs'|'contents'>('thumbs');
 useEffect(()=>{keep('atlas.reader',reader)},[reader]);
 const found=useMemo(()=>{const q=fin.trim().toLowerCase();if(q.length<2)return[];const out:{p:number;n:number;s:string}[]=[];for(const k of Object.keys(text)){const t=text[+k]||'';const l=t.toLowerCase();let i=l.indexOf(q),c=0,first=-1;while(i>=0){if(first<0)first=i;c++;i=l.indexOf(q,i+1)}if(c)out.push({p:+k,n:c,s:t.slice(Math.max(0,first-30),first+60).replace(/\s+/g,' ')})}return out.sort((a,b)=>a.p-b.p)},[fin,text]);
 const contents=useMemo(()=>{const g:{part:string;items:{p:number;t:string}[]}[]=[];pages.forEach((p,i)=>{if(i&&pages[i-1].title===p.title&&pages[i-1].partName===p.partName)return;let G=g[g.length-1];if(!G||G.part!==p.partName){G={part:p.partName,items:[]};g.push(G)}G.items.push({p:p.pdfPage,t:p.title})});return g},[pages]);
 useEffect(()=>{loadPages().then(setPages);loadText().then(setText)},[]);
 let n=page&&page>=1&&page<=TOTAL?page:1;
 useEffect(()=>{if(folio&&pages.length){const p=pages.find(p=>p.printedFolio.toLowerCase()===folio.toLowerCase());if(p)location.hash='/book/'+p.pdfPage}},[folio,pages]);
 const cur=pages[n-1];const canvas=useRef<HTMLDivElement>(null);const thumbsRef=useRef<HTMLDivElement>(null);
 const nav=(m:number)=>{if(m>=1&&m<=TOTAL)location.hash='/book/'+m};
 useEffect(()=>{if(page)setStore({recent:[n,...getStore().recent.filter(x=>x!==n)].slice(0,12)});canvas.current?.scrollTo(0,0);thumbsRef.current?.querySelector('[aria-current=true]')?.scrollIntoView({block:'center'})},[n]);
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if((e.target as HTMLElement).tagName==='INPUT'||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='ArrowRight'||e.key==='PageDown'||e.key==='j')nav(n+1);if(e.key==='ArrowLeft'||e.key==='PageUp'||e.key==='k')nav(n-1);if(e.key==='+'||e.key==='=')setZoom(z=>typeof z==='number'?Math.min(z+.2,3):1.2);if(e.key==='-')setZoom(z=>typeof z==='number'?Math.max(z-.2,.4):.8);if(e.key==='f')canvas.current?.requestFullscreen?.()};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[n]);
 const jump=(e:React.FormEvent)=>{e.preventDefault();const v=go.trim();if(!v)return;if(/^\d+$/.test(v)&&+v<=TOTAL&&!pages.some(p=>p.printedFolio===v)){nav(+v)}else{const p=pages.find(p=>p.printedFolio.toLowerCase()===v.toLowerCase());if(p)nav(p.pdfPage);else if(/^\d+$/.test(v))nav(Math.min(+v,TOTAL))}setGo('')};
 const isBm=st.bookmarks.includes(n);
 const w=zoom==='width'?'100%':zoom==='page'?'auto':`${Math.round(zoom*760)}px`;
 const imgStyle:React.CSSProperties=zoom==='page'?{maxHeight:'calc(100vh - 170px)',width:'auto'}:{width:w};
 const rel=useMemo(()=>pages.filter(p=>cur&&p.section===cur.section&&Math.abs(p.pdfPage-n)<=2&&p.pdfPage!==n),[pages,n]);
 return <div className="book">
  <h1 className="sr-only">Book reader: {cur?cur.title:'AMELIO Design Encyclopedia'}</h1>
  <div className="thumbs" ref={thumbsRef} aria-label={side==='thumbs'?'Page thumbnails':'Contents'}><div className="row" style={{gap:4,marginBottom:6,position:'sticky',top:0,background:'var(--bg)',zIndex:2}}><button className="chip" aria-pressed={side==='thumbs'} onClick={()=>setSide('thumbs')}>Pages</button><button className="chip" aria-pressed={side==='contents'} onClick={()=>setSide('contents')}>Contents</button></div>{side==='contents'?contents.map(g=><details key={g.part} open={!!cur&&cur.partName===g.part}><summary style={{cursor:'pointer',fontWeight:600}}>{g.part}</summary>{g.items.map(it=><a key={it.p} href={'#/book/'+it.p} aria-current={it.p<=n&&(g.items[g.items.indexOf(it)+1]?.p??1e9)>n?'true':undefined} style={{display:'block',fontSize:12,padding:'2px 0 2px 8px'}}>{it.t} <span className="note">p.{it.p}</span></a>)}</details>):null}{side==='thumbs'&&<>{Array.from({length:TOTAL},(_,i)=>i+1).map(i=><button key={i} aria-current={i===n} onClick={()=>nav(i)} aria-label={`${i}${pages[i-1]&&pages[i-1].printedFolio!=='unlabelled'?` · ${pages[i-1].printedFolio}`:''}, go to PDF page`}><img src={thumb(i)} loading="lazy" alt=""/><small>{i}{pages[i-1]&&pages[i-1].printedFolio!=='unlabelled'?` · ${pages[i-1].printedFolio}`:''}</small></button>)}</>}</div>
  <div className="stage">
   <div className="bar">
    <button className="chip" onClick={()=>nav(n-1)} disabled={n<=1} aria-label="Previous page">←</button>
    <span className="idl" aria-live="polite">PDF page {pad(n)} / {TOTAL} · Printed folio {cur?.printedFolio??'…'}</span>
    <button className="chip" onClick={()=>nav(n+1)} disabled={n>=TOTAL} aria-label="Next page">→</button>
    <form onSubmit={jump} className="row" style={{gap:4}}><input className="in" style={{width:130,padding:'5px 9px'}} placeholder="page or folio" aria-label="Go to PDF page or printed folio" value={go} onChange={e=>setGo(e.target.value)}/><button className="chip">Go</button></form>
    <button className="chip" aria-pressed={zoom==='page'} onClick={()=>setZoom('page')}>Fit page</button><button className="chip" aria-pressed={zoom==='width'} onClick={()=>setZoom('width')}>Fit width</button>
    <button className="chip" aria-label="Zoom out" onClick={()=>setZoom(z=>typeof z==='number'?Math.max(z-.2,.4):.8)}>−</button><button className="chip" aria-label="Zoom in" onClick={()=>setZoom(z=>typeof z==='number'?Math.min(z+.2,3):1.2)}>+</button>
    <button className="chip" onClick={()=>canvas.current?.requestFullscreen?.()}>Fullscreen</button>
    <button className="chip" aria-pressed={isBm} onClick={()=>setStore({bookmarks:isBm?st.bookmarks.filter(x=>x!==n):[...st.bookmarks,n]})}>{isBm?'★ Saved':'☆ Bookmark'}</button>
    <button className="chip" onClick={()=>{navigator.clipboard?.writeText(location.href.split('#')[0]+'#/book/'+n);setCopied(true);setTimeout(()=>setCopied(false),1200)}}>{copied?'Copied':'Copy link'}</button>
    <a className="chip" style={{textDecoration:'none'}} href={pdfAt(n)} target="_blank" rel="noreferrer">Open PDF at p.{n}</a><a className="chip" style={{textDecoration:'none'}} href={PDF_URL} download>Download PDF</a>
    <button className="chip" aria-pressed={txt} onClick={()=>setTxt(t=>!t)}>Text</button>
    <button className="chip" aria-pressed={reader==='pdf'} title="Switch between the PDF.js reader (real PDF, selectable text) and the page picture" onClick={()=>setReader(x=>x==='pdf'?'img':'pdf')}>{reader==='pdf'?'Reader: PDF.js':'Reader: picture'}</button>
    <form className="row" style={{gap:4}} onSubmit={e=>{e.preventDefault();setFin(fq)}}><input className="in" style={{width:150,padding:'5px 9px'}} placeholder="Find in book" aria-label="Find text in the whole book" value={fq} onChange={e=>setFq(e.target.value)}/><button className="chip">Find</button>{fin&&<button type="button" className="chip" onClick={()=>{setFin('');setFq('')}}>Clear</button>}</form>
   </div>
   {cur&&<div className="bar" style={{background:'color-mix(in srgb,var(--card) 70%,transparent)'}}><span className="tag" style={{['--tc' as any]:col(cur.section)}}>{cur.section}</span><b>{cur.title}</b><span className="note">{cur.partName} · {cur.kind} · folio source: {cur.folioSource}</span>
    {rel.length>0&&<span className="note" style={{marginLeft:'auto'}}>nearby: {rel.map(r=><a key={r.pdfPage} href={`#/book/${r.pdfPage}`} style={{marginLeft:6}}>{r.pdfPage}</a>)}</span>}</div>}
   <div className="canvas" ref={canvas} tabIndex={0} aria-label={`Page ${n} image`}>
    {fin.length>1&&<div className="card" role="region" aria-label="Search results" style={{maxWidth:760,margin:'0 auto 10px',textAlign:'left',maxHeight:190,overflow:'auto'}}><b>{found.length} page{found.length===1?'':'s'}</b> contain “{fin}”{reader==='pdf'&&ps.state==='ready'?` · ${ps.hits} on this page`:''}{found.slice(0,60).map(f=><a key={f.p} href={'#/book/'+f.p} style={{display:'block',fontSize:13,padding:'2px 0'}} aria-current={f.p===n?'true':undefined}>p.{f.p} ({f.n}): …{f.s}…</a>)}{found.length>60&&<div className="note">First 60 pages shown.</div>}</div>}
    {reader==='pdf'?<>{ps.state==='error'?<div className="card" role="alert" style={{maxWidth:760,margin:'0 auto'}}>The PDF.js reader could not load this page ({ps.msg}). <button className="chip" onClick={()=>setReader('img')}>Use the page picture</button></div>:<Suspense fallback={<div className="note">Loading reader…</div>}><PdfPageView url={PDF_URL} n={n} mode={typeof zoom==='number'?(zoom as number):zoom} query={fin} onGo={nav} onStatus={setPs}/></Suspense>}{ps.state==='loading'&&<div className="note" role="status" style={{textAlign:'center'}}>Rendering page {n}…</div>}</>:<img src={pageImg(n)} alt={cur?`PDF page ${n}: ${cur.title}`:`PDF page ${n}`} style={imgStyle}/>}
    {txt&&<div className="card" style={{textAlign:'left',maxWidth:760,margin:'16px auto',whiteSpace:'pre-wrap',font:'13px/1.6 var(--mono)'}}>{text[n]||'Loading text…'}</div>}
   </div></div></div>}
