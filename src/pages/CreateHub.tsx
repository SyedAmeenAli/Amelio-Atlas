// Studio Hub: one question, one answer per card. The studios are named after what you want to make, not after their tools.
import {useEffect,useState} from 'react';
import {GROUPS,MORE} from '../lib/nav';
import Icon from '../components/Icons';
import StudioTop,{Fold,Way} from '../components/StudioTop';
import Thumb from '../components/ProjectThumb';
import {HItem,listAll} from '../lib/projectsHub';
import {LESSONS} from '../lib/lessons';
const S=({children}:{children:React.ReactNode})=><svg viewBox="0 0 200 120" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>;
const A='var(--accent)';
const DO:(Way&{href:string})[]=[
 {t:'Collect ideas',s:'Moodboard. Pictures, colours and fonts on one board',href:'#/moodboard',art:<S><rect x="34" y="18" width="52" height="38"/><rect x="34" y="62" width="24" height="40" fill={A} stroke="none"/><rect x="62" y="62" width="24" height="40"/><rect x="92" y="18" width="34" height="56" fill="currentColor" stroke="none"/><rect x="92" y="80" width="74" height="22"/><rect x="132" y="18" width="34" height="56"/></S>},
 {t:'Make a logo',s:'Logo Studio. Type your name and pick one',href:'#/logo',art:<S><circle cx="76" cy="60" r="30" fill={A} stroke="none"/><circle cx="106" cy="60" r="30"/><path d="M146 48v24M156 40v40"/></S>},
 {t:'Design a poster or post',s:'Poster Studio. Posters, posts, stories and carousels',href:'#/poster',art:<S><rect x="42" y="12" width="66" height="96"/><circle cx="75" cy="44" r="19" fill={A} stroke="none"/><path d="M52 78h46M52 88h30"/><rect x="118" y="36" width="44" height="44"/><path d="M126 62h28M126 70h16"/></S>},
 {t:'Design an app or website',s:'UI / UX Studio. Screens you can click through',href:'#/uibuilder',art:<S><rect x="26" y="22" width="98" height="72" rx="5"/><path d="M26 36h98M38 50h34M38 60h22"/><rect x="38" y="70" width="28" height="12" rx="6" fill={A} stroke="none"/><rect x="134" y="16" width="42" height="84" rx="8"/><path d="M144 34h22M144 44h14"/></S>},
 {t:'Edit a photo',s:'Image Studio. Retouch, cut out, crop, add words',href:'#/image',art:<S><rect x="40" y="20" width="120" height="80"/><circle cx="68" cy="44" r="9" fill={A} stroke="none"/><path d="M40 88l36-30 22 18 26-28 36 36"/></S>},
 {t:'Trace a drawing',s:'Trace & Vector. Turn a picture into clean lines',href:'#/trace',art:<S><path d="M36 86c22-70 42 8 66-28s42 26 66-20" strokeDasharray="3 6"/><path d="M36 86c24-64 42 6 66-28s40 24 66-20" stroke={A} strokeWidth="4"/><rect x="31" y="81" width="10" height="10" fill="var(--surface)"/><rect x="97" y="53" width="10" height="10" fill="var(--surface)"/></S>},
 {t:'Make a shape or pattern',s:'Shape & Vector Lab. Fill a grid, repeat it, make it 3D',href:'#/shape',art:<S><g stroke="none" fill="currentColor">{[[0,1],[1,0],[1,2],[2,1],[3,2],[2,3],[3,0],[0,3]].map(([x,y])=><rect key={x+'-'+y} x={56+x*22} y={16+y*22} width="22" height="22" fill={(x+y)%3?'currentColor':A}/>)}</g><rect x="56" y="16" width="88" height="88"/></S>},
 {t:'Add movement',s:'Effects & Motion Lab. Try an effect, copy its prompt',href:'#/effects',art:<S><circle cx="138" cy="60" r="22" fill={A} stroke="none"/><path d="M30 48h50M44 60h48M30 72h50"/></S>}];
const REL:[string,string,string[]][]=[['Logo','/logo',['proportion','contrast']],['Image','/image',['thirds','contrast']],['UI / UX','/uibuilder',['hierarchy','targets','forms']],['Poster','/poster',['hierarchy','grid','typescale']],['Effects','/effects',['motion']],['Colour','/colour',['contrast','colourblind']]];
const main=new Set(DO.map(d=>d.href.slice(1)));
const REST=[...GROUPS.find(g=>g.id==='create')!.items.filter(i=>i.to!=='/create'&&!main.has(i.to)),...MORE];
export default function CreateHub(){
 const[last,setLast]=useState<HItem[]>([]);
 useEffect(()=>{let on=true;listAll().then(r=>{if(on)setLast([...r.items].filter(i=>i.updated>0).sort((a,b)=>b.updated-a.updated).slice(0,4))},()=>{});return()=>{on=false}},[]);
 return <div className="wrap"><StudioTop name="What do you want to make?" lead="Choose one. Every studio saves by itself in this browser, and you can send work from one to another."/>
  <section className="st-ways st-hub" aria-label="Studios">{DO.map(w=><a key={w.t} className="st-way" href={w.href}><span className="st-art" aria-hidden="true">{w.art}</span><span className="st-tx"><b>{w.t}</b><small>{w.s}</small></span></a>)}</section>
  {last.length>0&&<section className="st-sec" aria-labelledby="hub-l"><div className="st-h"><h2 id="hub-l">Carry on</h2><a className="st-link push" href="#/projects">All my projects</a></div><div className="st-recent">{last.map(i=><a key={i.uid} href={i.open}><span className="st-pic"><Thumb it={i}/></span><b>{i.title}</b><small>{i.studio}</small></a>)}</div></section>}
  <section className="st-sec" aria-labelledby="hub-m"><div className="st-h"><h2 id="hub-m">Also useful</h2></div><div className="st-more">{REST.map(s=><a key={s.to} href={'#'+s.to}><Icon n={s.icon} s={20}/><span><b>{s.label}</b><small>{s.tip}</small></span></a>)}</div></section>
  <Fold t="Design rules that help" s="Short lessons for each studio">{()=><dl className="st-rules">{REL.map(([n,to,ids])=><div key={to}><dt>{n}</dt><dd>{ids.map(id=>LESSONS.find(l=>l.id===id)).filter(Boolean).map(l=><a key={l!.id} href={'#/learn/'+l!.id}>{l!.title}</a>)}</dd></div>)}</dl>}</Fold>
 </div>}
