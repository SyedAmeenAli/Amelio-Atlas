// The Rule Book: 50 rules you can see. Each one is drawn without the rule and with it; pull the line across to compare.
import {useEffect,useMemo,useRef,useState} from 'react';
import '../library.css';
import StudioTop from '../components/StudioTop';import Icon from '../components/Icons';import Show,{Slide} from '../components/Show';
import {CHAPTERS,inChapter,Rule,ruleOf,RULES} from '../lib/rulebook';
import {SHELF} from '../lib/books';
import {keep,read} from '../lib/ls';import {pngOf,savePng,toShelf} from '../lib/pics';import {loadFont} from '../lib/pack';
const FK='atlas.rulebook.picks';const rd=():string[]=>{try{const a=JSON.parse(read(FK)||'[]');return Array.isArray(a)?a.filter(x=>ruleOf(x)):[]}catch{return[]}};
export function Pic({r,ok,label=true}:{r:Rule;ok:boolean;label?:boolean}){return <svg viewBox="0 0 400 300" role={label?'img':undefined} aria-hidden={label?undefined:true} aria-label={label?`${ok?'With the rule':'Without the rule'}: ${ok?r.yes:r.no}`:undefined}>{r.draw(ok)}</svg>}
const slide=(r:Rule):Slide=>({key:r.id,title:r.name,line:r.say,view:()=><div className="rb-two"><figure><Pic r={r} ok={false}/><figcaption><i className="no" aria-hidden="true">✕</i>{r.no}</figcaption></figure><figure><Pic r={r} ok/><figcaption><i className="yes" aria-hidden="true">✓</i>{r.yes}</figcaption></figure></div>});
export default function RuleBook({id}:{id?:string}){const r=ruleOf(id);useEffect(()=>{['archivo','archivo-black','dm-serif-display','caveat','ibm-plex-mono','bricolage-grotesque','dm-sans'].forEach(f=>void loadFont(f))},[]);
 const[picks,setPicks]=useState(rd);const tog=(x:string)=>setPicks(a=>{const n=a.includes(x)?a.filter(y=>y!==x):[...a,x];keep(FK,n);return n});
 return r?<One key={r.id} r={r} on={picks.includes(r.id)} tog={()=>tog(r.id)}/>:<All picks={picks} tog={tog} missing={id}/>}
function All({picks,tog,missing}:{picks:string[];tog:(x:string)=>void;missing?:string}){
 const[ch,setCh]=useState('');const[q,setQ]=useState('');const[show,setShow]=useState<Slide[]|null>(null);const w=q.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const hit=(r:Rule)=>w.every(k=>(r.name+' '+(r.tag||'')+' '+r.say+' '+r.why+' '+CHAPTERS.find(c=>c.id===r.ch)!.name).toLowerCase().includes(k));
 const list=useMemo(()=>RULES.filter(r=>(ch==='picks'?picks.includes(r.id):!ch||r.ch===ch)&&hit(r)),[ch,q,picks]);
 return <div className="bkp">
  <StudioTop name="Rule Book" lead={`${RULES.length} design rules you can see. Point at a picture to watch the rule being used.`}/>
  {missing&&<p className="lb-note" role="status">That rule is not in the book. Here are all of them.</p>}
  <div className="rb-bar"><label className="lb-find"><Icon n="search" s={18}/><input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Find a rule: buttons, space, colour…" aria-label="Find a rule"/></label>
   <button type="button" className="lb-go" disabled={!list.length} onClick={()=>setShow(list.map(slide))}><Icon n="present" s={16}/>Show {list.length===RULES.length?'all':list.length} full screen</button></div>
  <div className="lb-chips" role="group" aria-label="Chapter"><button type="button" aria-pressed={!ch} onClick={()=>setCh('')}>All {RULES.length}</button>{CHAPTERS.map(c=><button type="button" key={c.id} aria-pressed={ch===c.id} onClick={()=>setCh(c.id)}>{c.name}</button>)}<button type="button" aria-pressed={ch==='picks'} onClick={()=>setCh('picks')}>My picks {picks.length||''}</button></div>
  {!list.length&&<p className="lb-note" role="status">{ch==='picks'&&!w.length?'No picks yet. Press the bookmark on any rule to keep it here, then show your picks to someone.':<>Nothing matches “{q}”. <button className="st-link" onClick={()=>{setQ('');setCh('')}}>Show all rules</button></>}</p>}
  {(ch==='picks'?[{id:'picks',name:'My picks',line:'The rules you kept.',col:''}]:CHAPTERS).map(c=>{const L=ch==='picks'?list:list.filter(r=>r.ch===c.id);return L.length?<section key={c.id} className="rb-ch"><div className="lb-sh"><h2>{c.name}</h2><p>{c.line}</p></div><ul className="rb-grid">{L.map(r=><li key={r.id}><a href={'#/rulebook/'+r.id}><span className="rb-flip"><Pic r={r} ok={false} label={false}/><Pic r={r} ok label={false}/></span><b>{r.name}</b><span className="rb-say">{r.say}</span></a><button type="button" className="rb-keep" aria-pressed={picks.includes(r.id)} aria-label={`Keep “${r.name}”`} onClick={()=>tog(r.id)}><Icon n="bookmark" s={16}/></button></li>)}</ul></section>:null})}
  <p className="lb-src">Rules are advice, not laws. Every one of them says when to leave it out. To practise with live controls, open <a href="#/rules">Lessons</a>.</p>
  {show&&<Show label="Rule Book" slides={show} onClose={()=>setShow(null)}/>}
 </div>}
function One({r,on,tog}:{r:Rule;on:boolean;tog:()=>void}){
 const c=CHAPTERS.find(x=>x.id===r.ch)!;const i=RULES.indexOf(r),a=RULES[i-1],z=RULES[i+1];const[cut,setCut]=useState(50);const[show,setShow]=useState(false);const pair=useRef<HTMLDivElement>(null);const sibs=inChapter(r.ch).filter(x=>x!==r);const books=SHELF.filter(b=>b.rule===r.id);
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(show||/INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName)||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight'&&z)location.hash='/rulebook/'+z.id;if(e.key==='ArrowLeft'&&a)location.hash='/rulebook/'+a.id};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[show]);
 // One picture with both drawings, for saving and sending.
 const both=useRef<SVGSVGElement>(null);
 return <div className="bkp rb1">
  <div className="lb-rh"><a className="lb-b" href="#/rulebook"><Icon n="left" s={15}/>All rules</a><p className="rb-n">Rule {i+1} of {RULES.length} · {c.name}</p></div>
  <div className="rb-open">
   <div className="rb-left"><h1>{r.name}</h1>{r.tag&&<p className="rb-tag">{r.tag}</p>}<p className="rb-big">{r.say}</p><h2>Why it works</h2><p>{r.why}</p><h2>How to do it</h2><ol>{r.how.map(x=><li key={x}>{x}.</li>)}</ol><h2>When to leave it out</h2><p>{r.skip}</p></div>
   <div className="rb-right">
    <div className="rb-wipe" ref={pair} style={{['--cut' as string]:cut+'%'}}><Pic r={r} ok={false}/><div className="over"><Pic r={r} ok/></div><i aria-hidden="true"/><input type="range" min={0} max={100} value={cut} onChange={e=>setCut(+e.target.value)} aria-label="Pull to compare: with the rule on the left, without it on the right"/><span className="w" aria-hidden="true">With</span><span className="o" aria-hidden="true">Without</span></div>
    <div className="lb-seg" role="group" aria-label="What to show"><button type="button" aria-pressed={cut===0} onClick={()=>setCut(0)}>Without</button><button type="button" aria-pressed={cut>0&&cut<100} onClick={()=>setCut(50)}>Half and half</button><button type="button" aria-pressed={cut===100} onClick={()=>setCut(100)}>With</button></div>
    <div className="rb-two small"><figure><Pic r={r} ok={false}/><figcaption><i className="no" aria-hidden="true">✕</i>{r.no}</figcaption></figure><figure><Pic r={r} ok/><figcaption><i className="yes" aria-hidden="true">✓</i>{r.yes}</figcaption></figure></div>
    <div className="lb-acts"><button type="button" className="lb-go" onClick={()=>setShow(true)}><Icon n="present" s={16}/>Show someone</button><button type="button" className="lb-b" aria-pressed={on} onClick={tog}><Icon n="bookmark" s={15}/>{on?'Kept':'Keep'}</button><button type="button" className="lb-b" onClick={()=>savePng(both.current,r.name)}>Download picture</button><button type="button" className="lb-b" onClick={()=>toShelf(()=>pngOf(both.current!),r.name)}>Save to my shelf</button></div>
    {books.length>0&&<p className="lb-rel">See it in a real book: {books.map((b,k)=><span key={b.id}>{k?', ':''}<a href={'#/books/'+b.id}>{b.title}</a></span>)}</p>}
   </div></div>
  <svg ref={both} viewBox="0 0 860 420" className="lb-off" aria-hidden="true"><rect width="860" height="420" fill="#fff"/><text x="20" y="40" fontFamily="'Archivo',sans-serif" fontSize="26" fontWeight="800" fill="#171513">{r.name}</text><svg x="20" y="60" width="400" height="300" viewBox="0 0 400 300">{r.draw(false)}</svg><svg x="440" y="60" width="400" height="300" viewBox="0 0 400 300">{r.draw(true)}</svg><text x="20" y="388" fontFamily="'DM Sans',sans-serif" fontSize="16" fontWeight="700" fill="#B53D2A">✕ {r.no}</text><text x="440" y="388" fontFamily="'DM Sans',sans-serif" fontSize="16" fontWeight="700" fill="#286B52">✓ {r.yes}</text></svg>
  <nav className="rb-nav" aria-label="Rules">{a?<a href={'#/rulebook/'+a.id}><Icon n="left" s={18}/><span><small>Before</small>{a.name}</span></a>:<span/>}{z?<a href={'#/rulebook/'+z.id}><span><small>Next</small>{z.name}</span><Icon n="right" s={18}/></a>:<span/>}</nav>
  <section className="lb-sec"><div className="lb-sh"><h2>More in {c.name}</h2></div><ul className="rb-grid sm">{sibs.slice(0,7).map(x=><li key={x.id}><a href={'#/rulebook/'+x.id}><span className="rb-flip"><Pic r={x} ok={false} label={false}/><Pic r={x} ok label={false}/></span><b>{x.name}</b></a></li>)}</ul></section>
  {show&&<Show label="Rule Book" slides={RULES.map(slide)} start={i} onClose={()=>setShow(false)}/>}
 </div>}
