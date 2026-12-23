// Reads one book: two pages side by side, turned like paper. Japanese books turn the other way. Your place is remembered.
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import Icon from './Icons';
import {archiveUrl,Book,factsOf,pageUrl,setPlace,spreadOf} from '../lib/books';
import {ruleOf} from '../lib/rulebook';import {lookOf} from '../lib/looks';
import {extractFrom,Swatch} from '../lib/extract';
import {pngFrom,toShelf} from '../lib/pics';
import {download} from '../lib/io';import {toast} from '../lib/feedback';
import {Mini} from '../pages/Books';
import Show from './Show';
type Turn={from:number[];to:number[];back:boolean;k:number};
const useWide=()=>{const[w,setW]=useState(()=>matchMedia('(min-width:900px)').matches);useEffect(()=>{const m=matchMedia('(min-width:900px)');const f=()=>setW(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f)},[]);return w};
export default function BookReader({b,page}:{b:Book;page?:number}){
 const f=factsOf(b.id);const wide=useWide();const[n,setN]=useState(()=>Math.min(f.n,Math.max(1,Math.round(page||1)||1)));const[turn,setTurn]=useState<Turn|null>(null);const[zoom,setZoom]=useState(false);const[strip,setStrip]=useState(false);const[cols,setCols]=useState<{n:number;s:Swatch[]}|null>(null);const[show,setShow]=useState(false);const[bad,setBad]=useState<number[]>([]);const[sel,setSel]=useState(0);
 const sp=useMemo(()=>spreadOf(b,n,wide),[b,n,wide]);const rtl=!!b.rtl;const tk=useRef(0);const act=useRef<HTMLButtonElement>(null);const x0=useRef<number|null>(null);
 const go=useCallback((to:number)=>{const t=Math.min(f.n,Math.max(1,to));const a=spreadOf(b,n,wide),c=spreadOf(b,t,wide);if(a[0]===c[0])return;setZoom(false);setCols(null);setSel(0);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setTurn({from:a,to:c,back:c[0]<a[0],k:++tk.current});setN(c[0])},[b,n,wide,f.n]);
 const next=useCallback(()=>go(sp[sp.length-1]+1),[go,sp]);const prev=useCallback(()=>go(sp[0]-1),[go,sp]);
 useEffect(()=>{if(page&&page!==n&&!sp.includes(page))setN(Math.min(f.n,Math.max(1,page)))},[page]);
 useEffect(()=>{setPlace(b.id,sp[0]);const h=`#/books/${b.id}/${sp[0]}`;if(location.hash!==h)history.replaceState(null,'',h);
  const near=[sp[sp.length-1]+1,sp[sp.length-1]+2,sp[0]-1,sp[0]-2].filter(x=>x>0&&x<=f.n);const t=setTimeout(()=>near.forEach(x=>{new Image().src=pageUrl(b.id,x)}),250);return()=>clearTimeout(t)},[sp]);
 useEffect(()=>{if(!turn)return;const t=setTimeout(()=>setTurn(null),620);return()=>clearTimeout(t)},[turn]);
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(show||/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='ArrowRight'){e.preventDefault();if(rtl)prev();else next()}else if(e.key==='ArrowLeft'){e.preventDefault();if(rtl)next();else prev()}else if(e.key==='PageDown'){e.preventDefault();next()}else if(e.key==='PageUp'){e.preventDefault();prev()}else if(e.key==='Escape')setZoom(false)};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[next,prev,rtl,show]);
 useEffect(()=>{if(strip)act.current?.scrollIntoView({block:'nearest',inline:'center'})},[strip,sp]);
 const cur=sp[Math.min(sel,sp.length-1)];const name=(x:number)=>`${b.title}, page ${x}`;
 const pic=(x:number)=><img key={x} src={pageUrl(b.id,x)} alt={name(x)} draggable={false} width={f.w} height={f.h} decoding="async" onError={()=>setBad(a=>a.includes(x)?a:[...a,x])}/>;
 const pg=(x:number|undefined,side:'l'|'r')=><div className={'lb-pg '+side+(x?'':' none')} key={side}>{x?bad.includes(x)?<span className="lb-bad">Page {x} did not load.<button type="button" className="lb-b" onClick={()=>setBad(a=>a.filter(y=>y!==x))}>Try again</button></span>:pic(x):null}</div>;
 /** Which page lies on the left and which on the right. A page alone in a two-page book sits on its own side. */
 const lay=(s:number[]):[number?,number?]=>s.length===2?(rtl?[s[1],s[0]]:[s[0],s[1]]):s[0]===1&&!b.pair?(rtl?[s[0],undefined]:[undefined,s[0]]):(rtl?[undefined,s[0]]:[s[0],undefined]);
 const two=wide&&!b.solo;const[L,R]=two?lay(sp):[sp[0],undefined];
 // Turning: the leaf carries the old page on its front and the new one on its back, while the new spread waits below.
 const goesLeft=turn?(turn.back===rtl):false;const[oL,oR]=turn&&two?lay(turn.from):[undefined,undefined];
 const colours=async()=>{try{const{c}=await pngFrom(pageUrl(b.id,cur));setCols({n:cur,s:extractFrom(c as never,{count:6,skipWhite:false,skipBlack:false,maxSide:220})})}catch(e){toast({msg:(e as Error).message,kind:'error'})}};
 const copy=(t:string,m:string)=>navigator.clipboard?.writeText(t).then(()=>toast(m),()=>toast({msg:'Copying was blocked by the browser.',kind:'error'}));
 return <div className="bkp rd">
  <div className="lb-rh"><a className="lb-b" href="#/books"><Icon n="left" s={15}/>All books</a><div><h1>{b.title}{b.orig&&<span lang={rtl?'ja':undefined}> {b.orig}</span>}</h1><p>{b.by} · {b.year}</p></div></div>
  <div className={'lb-stage'+(two?' two':'')+(zoom?' zoom':'')} style={{['--ar' as string]:two?2*f.w/f.h:f.w/f.h,['--par' as string]:f.w/f.h}}>
   <button type="button" className="lb-turn a" onClick={rtl?next:prev} disabled={rtl?sp[sp.length-1]>=f.n:sp[0]<=1} aria-label={rtl?'Next page':'Previous page'}><Icon n="left" s={24}/></button>
   <div className="lb-open" tabIndex={zoom?0:undefined} aria-label={zoom?'Enlarged page. Scroll to look around':undefined} role={zoom?'region':undefined} onPointerDown={e=>{x0.current=e.clientX}} onPointerUp={e=>{if(x0.current===null||zoom)return;const d=e.clientX-x0.current;x0.current=null;if(Math.abs(d)>50){if((d<0)!==rtl)next();else prev()}}} onDoubleClick={()=>setZoom(z=>!z)}>
    {two?<div className={'lb-spread'+(L&&R?'':L?' only-l':' only-r')}>{turn?<>{pg(goesLeft?oL:L,'l')}{pg(goesLeft?R:oR,'r')}<div className={'lb-leaf '+(goesLeft?'to-l':'to-r')} key={turn.k} aria-hidden="true"><div className="fr">{(goesLeft?oR:oL)?<img src={pageUrl(b.id,(goesLeft?oR:oL)!)} alt=""/>:null}</div><div className="bk">{(goesLeft?L:R)?<img src={pageUrl(b.id,(goesLeft?L:R)!)} alt=""/>:null}</div></div></>:<>{pg(L,'l')}{pg(R,'r')}</>}</div>
    :<div className={'lb-one'+(turn?goesLeft?' in-l':' in-r':'')} key={sp[0]}>{pg(sp[0],'l')}</div>}
   </div>
   <button type="button" className="lb-turn z" onClick={rtl?prev:next} disabled={rtl?sp[0]<=1:sp[sp.length-1]>=f.n} aria-label={rtl?'Previous page':'Next page'}><Icon n="right" s={24}/></button>
  </div>
  <div className="lb-bar"><span className="lb-pn" aria-live="polite">{sp.length>1?`Pages ${sp[0]} and ${sp[1]}`:`Page ${sp[0]}`} of {f.n}</span><input type="range" min={1} max={f.n} value={sp[0]} onChange={e=>go(+e.target.value)} aria-label="Go to a page" dir={rtl?'rtl':undefined}/>
   <button type="button" className="lb-b" aria-pressed={strip} onClick={()=>setStrip(s=>!s)}><Icon n="grid" s={15}/>All pages</button><button type="button" className="lb-b" aria-pressed={zoom} onClick={()=>setZoom(z=>!z)}><Icon n="search" s={15}/>{zoom?'Smaller':'Enlarge'}</button><button type="button" className="lb-b" onClick={()=>setShow(true)}><Icon n="present" s={15}/>Show someone</button></div>
  {rtl&&<p className="lb-hint">This book reads from right to left. Press the left arrow to go on.</p>}
  {strip&&<div className="lb-strip" role="group" aria-label="All pages">{Array.from({length:f.n},(_,i)=>i+1).map(x=><button type="button" key={x} ref={x===sp[0]?act:undefined} aria-label={'Page '+x} aria-current={sp.includes(x)?'page':undefined} onClick={()=>go(x)}><Mini b={b} n={x} w={72}/><small>{x}</small></button>)}</div>}
  <div className="lb-under">
   <section aria-label="Use this page"><h2>Use this page</h2>{sp.length>1&&<div className="lb-seg" role="group" aria-label="Which page">{(rtl?[...sp].reverse():sp).map(x=><button type="button" key={x} aria-pressed={x===cur} onClick={()=>setSel(sp.indexOf(x))}>Page {x}</button>)}</div>}
    <div className="lb-acts"><button type="button" className="lb-go" onClick={()=>toShelf(()=>pngFrom(pageUrl(b.id,cur)),name(cur))}>Save to my shelf</button><button type="button" className="lb-b" onClick={colours}>Take its colours</button><button type="button" className="lb-b" onClick={async()=>{try{const p=await pngFrom(pageUrl(b.id,cur));download(`${b.id}-page-${cur}.png`,p.blob,'image/png')}catch(e){toast({msg:(e as Error).message,kind:'error'})}}}>Download</button></div>
    <p className="lb-small">Pages on your shelf can go on a poster, a moodboard or into Trace. These books are out of copyright.</p>
    {cols&&<div className="lb-cols"><div>{cols.s.map(s=><button type="button" key={s.hex} style={{background:s.hex}} title={'Copy '+s.hex} aria-label={'Copy '+s.hex} onClick={()=>copy(s.hex,s.hex+' copied')}/>)}</div><p>{cols.s.map(s=>s.hex).join(' ')}</p><button type="button" className="lb-b" onClick={()=>copy(cols.s.map(s=>s.hex).join(', '),'Colours copied')}>Copy all</button></div>}</section>
   <section aria-label="What to look for"><h2>What to look for</h2><ul>{b.learn.map(x=><li key={x}>{x}</li>)}</ul>{(ruleOf(b.rule)||lookOf(b.look))&&<p className="lb-rel">{ruleOf(b.rule)&&<>Rule: <a href={'#/rulebook/'+b.rule}>{ruleOf(b.rule)!.name}</a>. </>}{lookOf(b.look)&&<>Style: <a href={'#/looks/'+b.look}>{lookOf(b.look)!.name}</a>.</>}</p>}</section>
   <section aria-label="About this book"><h2>About this book</h2><p>{b.about}</p>{b.marks.length>0&&<p className="lb-rel">Jump to: {b.marks.map(([x,t],i)=><span key={x}>{i?', ':''}<button type="button" className="st-link" onClick={()=>go(x)}>{t}</button></span>)}</p>}<p className="lb-small"><a href={archiveUrl(b)} target="_blank" rel="noreferrer">Original scan at the Internet Archive</a></p></section>
  </div>
  {show&&<Show label={b.title} start={sp[0]-1} onClose={()=>setShow(false)} slides={Array.from({length:f.n},(_,i)=>({key:String(i),title:b.title,line:`${b.by}, ${b.year}. Page ${i+1}`,view:()=><img src={pageUrl(b.id,i+1)} alt={name(i+1)}/>}))}/>}
 </div>}
