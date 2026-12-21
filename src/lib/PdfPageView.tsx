import {useEffect,useRef,useState} from 'react';
import type {PDFDocumentProxy,RenderTask} from 'pdfjs-dist';
import 'pdfjs-dist/web/pdf_viewer.css';
let docP:Promise<{lib:typeof import('pdfjs-dist');doc:PDFDocumentProxy}>|null=null;
export function openPdf(url:string){return docP??(docP=(async()=>{const lib=await import('pdfjs-dist');const w=(await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;lib.GlobalWorkerOptions.workerSrc=w;const doc=await lib.getDocument({url,disableAutoFetch:true,disableStream:true,rangeChunkSize:1048576}).promise;return{lib,doc}})().catch(e=>{docP=null;throw e}))}
export type PdfStatus={state:'loading'|'ready'|'error';msg?:string;hits?:number;pages?:number};
export default function PdfPageView({url,n,mode,zoom,query,onGo,onStatus}:{url:string;n:number;mode:'page'|'width'|number;zoom?:number;query:string;onGo:(p:number)=>void;onStatus:(s:PdfStatus)=>void}){
 const box=useRef<HTMLDivElement>(null);const cv=useRef<HTMLCanvasElement>(null);const tl=useRef<HTMLDivElement>(null);const links=useRef<HTMLDivElement>(null);
 const[size,setSize]=useState({w:0,h:0});const[dims,setDims]=useState({w:0,h:0});const done=useRef<{n:number;w:number}>({n:0,w:0});
 useEffect(()=>{const e=box.current?.parentElement;if(!e)return;const m=()=>{const w=e.clientWidth;const h=Math.max(300,window.innerHeight-Math.max(0,e.getBoundingClientRect().top));setSize(p=>p.w&&Math.abs(p.w-w)<24&&Math.abs(p.h-h)<24?p:{w,h})};const ro=new ResizeObserver(m);ro.observe(e);window.addEventListener('resize',m);m();return()=>{ro.disconnect();window.removeEventListener('resize',m)}},[]);
 useEffect(()=>{if(!size.w)return;let dead=false;let task:RenderTask|null=null;let tlr:any=null;
  (async()=>{try{onStatus({state:'loading'});const{lib,doc}=await openPdf(url);if(dead)return;const page=await doc.getPage(n);if(dead)return;
   const base=page.getViewport({scale:1});const maxW=Math.max(280,size.w-32);const fit=mode==='width'?maxW/base.width:mode==='page'?Math.min(maxW/base.width,Math.max(300,size.h-24)/base.height):(typeof mode==='number'?mode*760/base.width:1);
   const vp=page.getViewport({scale:fit});const dpr=Math.min(2,window.devicePixelRatio||1);const c=cv.current!;c.width=Math.floor(vp.width*dpr);c.height=Math.floor(vp.height*dpr);c.style.width=vp.width+'px';c.style.height=vp.height+'px';setDims({w:vp.width,h:vp.height});
   task=page.render({canvas:c,viewport:page.getViewport({scale:fit*dpr})});await task.promise;if(dead)return;
   const t=tl.current!;t.replaceChildren();t.style.setProperty('--total-scale-factor',String(fit));
   tlr=new lib.TextLayer({textContentSource:page.streamTextContent(),container:t,viewport:vp});await tlr.render();if(dead)return;
   // find highlights: mark text pieces that contain the query
   let hits=0;const qq=query.trim().toLowerCase();if(qq.length>1){(tlr.textDivs as HTMLElement[]).forEach(d=>{const s=(d.textContent||'').toLowerCase();let i=-1,k=0;while((i=s.indexOf(qq,i+1))>=0)k++;if(k){hits+=k;d.classList.add('hl')}})}
   // link annotations
   const L=links.current!;L.replaceChildren();const an=await page.getAnnotations({intent:'display'});
   for(const a of an as any[]){if(a.subtype!=='Link')continue;const p1=vp.convertToViewportPoint(a.rect[0],a.rect[1]),p2=vp.convertToViewportPoint(a.rect[2],a.rect[3]);const r=[p1[0],p1[1],p2[0],p2[1]];const x=Math.min(r[0],r[2]),y=Math.min(r[1],r[3]),w=Math.abs(r[2]-r[0]),h=Math.abs(r[3]-r[1]);
    const el=document.createElement('a');el.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;display:block`;el.className='pdflink';
    if(a.url&&/^https?:\/\//.test(a.url)){el.href=a.url;el.target='_blank';el.rel='noopener noreferrer';el.title=a.url;el.setAttribute('aria-label','External link '+a.url)}
    else if(a.dest){el.href='#';el.title='Go to linked page';el.setAttribute('aria-label','Go to linked page');el.onclick=async ev=>{ev.preventDefault();try{const d=typeof a.dest==='string'?await doc.getDestination(a.dest):a.dest;if(d&&d[0]!=null){const idx=typeof d[0]==='object'?await doc.getPageIndex(d[0]):d[0];onGo(idx+1)}}catch{}}}
    else continue;L.appendChild(el)}
   done.current={n,w:vp.width};onStatus({state:'ready',hits,pages:doc.numPages})}catch(e:any){if(dead||e?.name==='RenderingCancelledException')return;onStatus({state:'error',msg:e?.message||String(e)})}})();
  return()=>{dead=true;try{task?.cancel()}catch{}try{tlr?.cancel()}catch{}}},[url,n,mode,size.w,size.h,query]);
 return <div ref={box} style={{position:'relative',width:dims.w||undefined,height:dims.h||undefined,margin:'0 auto',background:'#fff',boxShadow:'0 2px 14px rgba(0,0,0,.2)'}}><canvas ref={cv} style={{display:'block'}} aria-hidden="true"/><div ref={tl} className="textLayer" role="document" aria-label={`Text of PDF page ${n}`}/><div ref={links} style={{position:'absolute',inset:0}}/><style>{`.textLayer .hl{background:rgba(255,200,0,.45);border-radius:2px;color:transparent}.pdflink:focus-visible{outline:3px solid #2448C8}.pdflink:hover{background:rgba(36,72,200,.1)}`}</style></div>}
