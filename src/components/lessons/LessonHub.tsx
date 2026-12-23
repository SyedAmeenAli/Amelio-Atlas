import {useEffect,useMemo,useState} from 'react';
import {loadPages,Page,thumb} from '../../lib/data';
import {ALL,LItem,MAIN,OLDER,PATHS,PARTS,hm,itemFor,pathMin,pathOf,statusOf,useProgress} from '../../lib/lessonsPaths';
import {setIntent} from '../../lib/startIntent';
import Art from '../Art';
import '../../lessons.css';
// The one way in to every lesson. /rules shows it, /learn redirects here, and each lesson keeps its own address.
const TAGS=['Layout','Type','Colour','Interface','Motion','Brand','3D','Presenting'];
const BOOK:Record<string,RegExp>={Layout:/grid|align|layout|composition|spacing|whitespace|balance|hierarch/i,Type:/typograph|typeface|font|type |letter|measure/i,Colour:/colou?r|palette|contrast/i,Interface:/\bui\b|interface|button|form|input|screen|state|navigation/i,Motion:/motion|animation|transition|easing|timing/i,Brand:/brand|logo|identity|wordmark/i,'3D':/\b3d\b|geometry|lighting|camera|material/i,Presenting:/present|portfolio|client|case[- ]study|proposal/i};
const KIND:Record<LItem['kind'],string>={'hands-on':'hands-on',rule:'interactive',written:'read and try'};
const SEED:Record<string,string>={start:'grid',interface:'contrast',['type-colour']:'hierarchy',brand:'balance',motion:'rhythm',presenting:'proximity'};
export default function LessonHub({missing}:{missing?:string}){
 const{p,st,next}=useProgress();const[q,setQ]=useState('');const[tag,setTag]=useState('');const[pages,setPages]=useState<Page[]>([]);const[book,setBook]=useState(false);
 useEffect(()=>{setIntent(null)},[]);
 useEffect(()=>{if(book&&!pages.length)loadPages().then(setPages).catch(()=>{})},[book,pages.length]);
 const w=q.trim().toLowerCase();const on=!!w||!!tag;
 const hits=useMemo(()=>{const ws=w.split(/\s+/).filter(Boolean);return MAIN.filter(l=>(!tag||l.tag===tag)&&ws.every(x=>(l.text+' '+l.tag).toLowerCase().includes(x))).sort((a,b)=>Number(b.title.toLowerCase().includes(w))-Number(a.title.toLowerCase().includes(w)))},[w,tag]);
 const bp=useMemo(()=>pages.filter(x=>x.kind==='content'&&(!tag||BOOK[tag].test(x.title))&&(!w||x.title.toLowerCase().includes(w))),[pages,tag,w]);
 const doneN=MAIN.filter(l=>st(l.key)==='done').length;const total=PATHS.reduce((n,x)=>n+pathMin(x),0);const np=next&&pathOf(next.key);
 const nDone=next?(next.kind==='hands-on'?`${(p.parts[next.key]||[]).length} of ${PARTS.length} steps done`:statusOf(next.key,p)==='started'?'started':'not started'):'';
 const row=(l:LItem,i?:number)=>{const s=st(l.key);return <li key={l.key} className={s}><a href={'#'+l.key}><i aria-hidden="true">{s==='done'?'✓':s==='started'?'•':i!==undefined?i+1:'○'}</i><span><b>{l.title}</b><small>{l.job.replace(/\.$/,'')}</small></span><em>{l.min} min<small>{KIND[l.kind]}</small></em>{s!=='new'&&<span className="lx-sr">{s==='done'?', done':', started'}</span>}</a></li>};
 return <div className="lh n9">
  <header className="lh-head"><div><p className="n9-eye">Learn</p><h1 className="n9-h1">Lessons<em>.</em></h1><p className="ls-lead">Short lessons you do with your hands. Change something, see what happens, then make your own.</p></div>
   <dl className="lh-n"><div><dt>Lessons</dt><dd>{MAIN.length}</dd></div><div><dt>Done</dt><dd>{doneN}</dd></div><div><dt>All of it</dt><dd>{hm(total)}</dd></div></dl></header>
  {missing&&<p className="lh-miss" role="status">There is no lesson called “{missing}”. Here are all of them.</p>}
  {next?<a className="lh-next" href={'#'+next.key}><span className="lh-art" aria-hidden="true"><Art seed={np?SEED[np.id]:'grid'} ratio="16/10"/></span><span><small>{next.key===p.last||statusOf(next.key,p)!=='new'?'Continue where you left':'Next for you'}{np?' · '+np.name:''}</small><b>{next.title}</b><span>{next.job.replace(/\.$/,'')}.</span><em>{nDone}, about {next.min} min</em></span><i aria-hidden="true">→</i></a>
   :<a className="lh-next" href={'#'+PATHS[0].keys[0]}><span className="lh-art" aria-hidden="true"><Art seed="grid" ratio="16/10"/></span><span><small>Begin here</small><b>{itemFor(PATHS[0].keys[0])!.title}</b><span>{itemFor(PATHS[0].keys[0])!.job}.</span><em>About {itemFor(PATHS[0].keys[0])!.min} min</em></span><i aria-hidden="true">→</i></a>}
  <nav className="lh-more" aria-label="More to learn from">{[['/rulebook','Rule Book','50 rules, each drawn without it and with it'],['/looks','Choose a Look','Your own words in 16 design styles'],['/combos','Colour Combinations','348 Japanese colour sets to try on your words'],['/books','Books','Whole design books to read, from Japan and beyond']].map(([h,t,d])=><a key={h} href={'#'+h}><b>{t}</b><span>{d}</span></a>)}</nav>
  <div className="lh-bar"><label className="n9-search"><svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.7"/></svg><input className="n9-in" type="search" aria-label="Search lessons" placeholder="Search: contrast, button, easing" value={q} onChange={e=>setQ(e.target.value)}/></label>
   <div className="n9-chips" role="group" aria-label="Topic">{TAGS.map(t=><button key={t} type="button" className="n9-chip" aria-pressed={tag===t} onClick={()=>setTag(tag===t?'':t)}>{t}</button>)}</div></div>
  {on?<section aria-labelledby="lh-r"><h2 id="lh-r" className="n9-sec" role="status">{hits.length} lesson{hits.length===1?'':'s'}</h2>{hits.length?<ol className="lh-list flat">{hits.map(l=>row(l))}</ol>:<div className="n9-empty"><h3>No lesson matches</h3><p>Try one simple word, or clear the search. The book below may still help.</p><button type="button" className="n9-btn" onClick={()=>{setQ('');setTag('')}}>Clear</button></div>}</section>
  :<section aria-labelledby="lh-p"><h2 id="lh-p" className="n9-sec">Six paths</h2><div className="lh-paths">{PATHS.map((x,i)=>{const d=x.keys.filter(k=>st(k)==='done').length;return <section key={x.id} className="lh-path" aria-labelledby={'lh-'+x.id}><header><span className="lh-num" aria-hidden="true">{i+1}</span><div><h3 id={'lh-'+x.id}>{x.name}</h3><p>{x.blurb}</p></div></header>
    <p className="lh-pm"><span>{x.keys.length} lessons, about {hm(pathMin(x))}</span><span>{d?`${d} of ${x.keys.length} done`:'not started'}</span></p><div className="lh-prog" aria-hidden="true">{x.keys.map(k=><i key={k} className={st(k)}/>)}</div>
    <ol className="lh-list">{x.keys.map((k,n)=>row(itemFor(k)!,n))}</ol></section>})}</div></section>}
  <p className="lh-foot">Minutes are an estimate: reading at 200 words a minute, plus a few minutes for the experiment and the questions. Time in a studio is not counted. Progress is kept on this device only.</p>
  <p className="lh-foot">Four rules also have an older written version with a blank template: {OLDER.map((o,i)=><span key={o.key}>{i?', ':''}<a href={'#'+o.key}>{o.title}</a></span>)}. That makes {ALL.length} lesson pages in total.</p>
  <details className="lh-book" open={book} onToggle={e=>setBook((e.target as HTMLDetailsElement).open)}><summary>Read more in the encyclopedia{book&&pages.length?` (${bp.length} pages)`:''}</summary><p className="lh-foot">Pages are matched by title{tag||w?' to your filter':''}. The lessons stand on their own.</p><ul className="lh-pages">{bp.slice(0,18).map(x=><li key={x.pdfPage}><a href={'#/book/'+x.pdfPage}><img src={thumb(x.pdfPage)} alt="" loading="lazy"/><span>{x.title}</span></a></li>)}</ul>{bp.length>18&&<p className="lh-foot">Showing 18 of {bp.length}. Search or choose a topic to see others.</p>}</details>
 </div>}
