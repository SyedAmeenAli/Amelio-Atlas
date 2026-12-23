// Choose a Look: type your own words and see them in 16 design styles. Keep a few, put them side by side, show them to someone.
import {useDeferredValue,useEffect,useMemo,useRef,useState} from 'react';
import '../library.css';
import StudioTop from '../components/StudioTop';import Icon from '../components/Icons';import Show,{Slide} from '../components/Show';
import {drawLook,Fmt,FMTS,Look,lookOf,LOOKS,Words} from '../lib/looks';import {ruleOf} from '../lib/rulebook';import {bookOf} from '../lib/books';
import {keep,read} from '../lib/ls';import {pngOf,savePng,toShelf} from '../lib/pics';import {loadFont} from '../lib/pack';import {toast} from '../lib/feedback';
type St={w:Words;f:Fmt;picks:string[]};const SK='atlas.looks';const DEF:Words={title:'Monsoon Tea',line:'Slow mornings, since 1962',btn:'Visit us'};
const rd=():St=>{try{const s=JSON.parse(read(SK)||'{}');return{w:{title:typeof s.w?.title==='string'?s.w.title:DEF.title,line:typeof s.w?.line==='string'?s.w.line:DEF.line,btn:typeof s.w?.btn==='string'?s.w.btn:DEF.btn},f:FMTS.some(x=>x.id===s.f)?s.f:'poster',picks:Array.isArray(s.picks)?s.picks.filter((x:string)=>lookOf(x)):[]}}catch{return{w:DEF,f:'poster',picks:[]}}};
/** The letters each look needs. Pictures are drawn again once their letters have arrived. */
const useFonts=(L:Look[])=>{const[,set]=useState(0);useEffect(()=>{let on=true;const s=[...new Set(L.flatMap(l=>[l.head,l.body]))];let t=0;s.forEach(f=>loadFont(f).then(()=>{if(on&&!t)t=window.setTimeout(()=>{t=0;if(on)set(n=>n+1)},60)}));return()=>{on=false;clearTimeout(t)}},[L.length])};
function Pic({l,f,w,r}:{l:Look;f:Fmt;w:Words;r?:React.Ref<SVGSVGElement>}){const F=FMTS.find(x=>x.id===f)!;return <svg ref={r} viewBox={`0 0 ${F.w} ${F.h}`} role="img" aria-label={`${w.title} as a ${F.t.toLowerCase()} in the ${l.name} style`}>{drawLook(l,f,w)}</svg>}
export default function Looks({id}:{id?:string}){
 const[s,setS]=useState(rd);const up=(p:Partial<St>)=>setS(o=>{const n={...o,...p};keep(SK,n);return n});const w=useDeferredValue(s.w);const words:Words={title:w.title.trim()||DEF.title,line:w.line.trim(),btn:w.btn.trim()||DEF.btn};useFonts(LOOKS);
 const tog=(x:string)=>up({picks:s.picks.includes(x)?s.picks.filter(y=>y!==x):[...s.picks,x]});const l=lookOf(id);
 return l?<One key={l.id} l={l} f={s.f} w={words} setF={f=>up({f})} on={s.picks.includes(l.id)} tog={()=>tog(l.id)}/>:<All s={s} up={up} w={words} tog={tog} missing={id}/>}
const slide=(l:Look,f:Fmt,w:Words):Slide=>({key:l.id,title:l.name,line:l.feel,more:'Good for: '+l.good,view:()=><Pic l={l} f={f} w={w}/>});
function Words_({w,set}:{w:Words;set:(w:Words)=>void}){return <div className="lk-words"><label>Name or title<input value={w.title} maxLength={60} onChange={e=>set({...w,title:e.target.value})}/></label><label>One line under it<input value={w.line} maxLength={90} onChange={e=>set({...w,line:e.target.value})}/></label><label>Button<input value={w.btn} maxLength={24} onChange={e=>set({...w,btn:e.target.value})}/></label></div>}
function Kinds({f,set}:{f:Fmt;set:(f:Fmt)=>void}){return <div className="lb-seg" role="group" aria-label="What to make">{FMTS.map(x=><button type="button" key={x.id} aria-pressed={f===x.id} onClick={()=>set(x.id)}>{x.t}</button>)}</div>}
function All({s,up,w,tog,missing}:{s:St;up:(p:Partial<St>)=>void;w:Words;tog:(x:string)=>void;missing?:string}){
 const[show,setShow]=useState<Slide[]|null>(null);const[side,setSide]=useState(false);const P=s.picks.map(lookOf).filter((x):x is Look=>!!x);const list=side&&P.length?P:LOOKS;useEffect(()=>{if(side&&!P.length)setSide(false)},[P.length]);
 return <div className="bkp">
  <StudioTop name="Choose a Look" lead="Type your words and see them in 16 design styles. Keep the ones you like, then compare them or show someone."/>
  {missing&&<p className="lb-note" role="status">That style is not here. These are all of them.</p>}
  <Words_ w={s.w} set={x=>up({w:x})}/>
  <div className="rb-bar"><Kinds f={s.f} set={f=>up({f})}/><button type="button" className="lb-go" onClick={()=>setShow(list.map(l=>slide(l,s.f,w)))}><Icon n="present" s={16}/>{side?'Show my picks':'Show all full screen'}</button></div>
  <ul className={'lk-grid '+s.f+(side?' side n'+Math.min(P.length,4):'')}>{list.map(l=><li key={l.id}><a href={'#/looks/'+l.id} aria-label={`${l.name}: open`}><Pic l={l} f={s.f} w={w}/></a><div><span><b>{l.name}</b><small>{l.feel}</small></span><button type="button" className="rb-keep" aria-pressed={s.picks.includes(l.id)} aria-label={`Keep ${l.name}`} onClick={()=>tog(l.id)}><Icon n="bookmark" s={16}/></button></div></li>)}</ul>
  {P.length>0&&<div className="lk-tray" role="region" aria-label="Your picks"><b>{P.length} kept</b><span>{P.map(l=>l.name).join(', ')}</span><button type="button" className="lb-b" onClick={()=>up({picks:[]})}>Clear</button>{side?<button type="button" className="lb-go" onClick={()=>setSide(false)}>Back to all 16</button>:<button type="button" className="lb-go" onClick={()=>{setSide(true);scrollTo({top:0})}}>Compare side by side</button>}</div>}
  {show&&<Show label={w.title} slides={show} onClose={()=>setShow(null)}/>}
 </div>}
function One({l,f,w,setF,on,tog}:{l:Look;f:Fmt;w:Words;setF:(f:Fmt)=>void;on:boolean;tog:()=>void}){
 const ref=useRef<SVGSVGElement>(null);const[show,setShow]=useState(false);const i=LOOKS.indexOf(l),a=LOOKS[(i+LOOKS.length-1)%LOOKS.length],z=LOOKS[(i+1)%LOOKS.length];const name=`${w.title}, ${l.name}`;
 const cols=useMemo(()=>[['Background',l.bg],['Text',l.ink],['Main colour',l.a],['Second colour',l.b],['Panels',l.s]] as const,[l]);
 const copy=(t:string,m:string)=>navigator.clipboard?.writeText(t).then(()=>toast(m),()=>toast({msg:'Copying was blocked by the browser.',kind:'error'}));
 const recipe=()=>`${l.name}\n${l.feel}\n\nColours\n${cols.map(([n,h])=>n+': '+h).join('\n')}\n\nLetters\nHeadings: ${l.hn}${l.hw!==400?' '+l.hw:''}\nReading text: ${l.bn}\nCorners: ${l.rad?l.rad+' px':'square'}\n\nDo\n${l.moves.map(x=>'- '+x).join('\n')}\n\nTake care: ${l.care}`;
 return <div className="bkp lk1">
  <div className="lb-rh"><a className="lb-b" href="#/looks"><Icon n="left" s={15}/>All looks</a><div className="push"><a className="lb-b" href={'#/looks/'+a.id} aria-label={'Before: '+a.name}><Icon n="left" s={15}/>{a.name}</a><a className="lb-b" href={'#/looks/'+z.id} aria-label={'Next: '+z.name}>{z.name}<Icon n="right" s={15}/></a></div></div>
  <div className="lk-open"><div className="lk-main"><Kinds f={f} set={setF}/><div className={'lk-big '+f}><Pic l={l} f={f} w={w} r={ref}/></div></div>
   <div className="lk-side"><h1>{l.name}</h1><p className="rb-tag">{l.when}</p><p className="rb-big">{l.feel}</p>
    <div className="lb-acts"><button type="button" className="lb-go" onClick={()=>setShow(true)}><Icon n="present" s={16}/>Show someone</button><button type="button" className="lb-b" aria-pressed={on} onClick={tog}><Icon n="bookmark" s={15}/>{on?'Kept':'Keep'}</button><button type="button" className="lb-b" onClick={()=>savePng(ref.current,name)}>Download picture</button><button type="button" className="lb-b" onClick={()=>toShelf(()=>pngOf(ref.current!),name)}>Save to my shelf</button></div>
    <h2>How to get this look</h2><ul>{l.moves.map(x=><li key={x}>{x}</li>)}</ul>
    <h2>Colours</h2><div className="lk-cols">{cols.map(([n,h])=><button type="button" key={n} onClick={()=>copy(h,h+' copied')} aria-label={`${n}, copy ${h}`}><i style={{background:h}}/><span>{n}<small>{h}</small></span></button>)}</div>
    <h2>Letters</h2><p className="lk-type" style={{fontFamily:`'${l.hn}'`,fontWeight:l.hw}}>{l.hn}</p><p style={{fontFamily:`'${l.bn}'`}}>{l.bn} for reading text</p>
    <h2>Good for</h2><p>{l.good}</p><h2>Take care</h2><p>{l.care}</p>
    <div className="lb-acts"><button type="button" className="lb-b" onClick={()=>copy(recipe(),'Recipe copied')}>Copy the whole recipe</button></div>
    <p className="lb-rel">{ruleOf(l.rule)&&<>Rule behind it: <a href={'#/rulebook/'+l.rule}>{ruleOf(l.rule)!.name}</a>. </>}{bookOf(l.book)&&<>Look inside: <a href={'#/books/'+l.book}>{bookOf(l.book)!.title}</a>.</>}</p></div></div>
  <section className="lb-sec"><div className="lb-sh"><h2>The same look on everything</h2></div><div className="lk-row">{FMTS.map(x=><button type="button" key={x.id} aria-pressed={f===x.id} aria-label={'Show the '+x.t.toLowerCase()} onClick={()=>{setF(x.id);scrollTo({top:0})}} style={{flex:x.w/x.h}}><Pic l={l} f={x.id} w={w}/><small>{x.t}</small></button>)}</div></section>
  {show&&<Show label={w.title} slides={LOOKS.map(x=>slide(x,f,w))} start={i} onClose={()=>setShow(false)}/>}
 </div>}
