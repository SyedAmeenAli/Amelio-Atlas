import {GROUPS,MORE} from '../lib/nav';
import Icon from '../components/Icons';import {LESSONS} from '../lib/lessons';
const REL:Record<string,string[]>={'/logo':['proportion','contrast'],'/image':['thirds','contrast'],'/uibuilder':['hierarchy','targets','forms'],'/website':['grid','linelength','hierarchy'],'/poster':['hierarchy','grid','typescale'],'/effects':['motion'],'/colour':['contrast','colourblind']};
const lessonChips=(to:string)=>(REL[to]||[]).map(id=>LESSONS.find(l=>l.id===id)).filter(Boolean).map(l=><a key={l!.id} className="chip" href={'#/learn/'+l!.id} style={{fontSize:12}}>Rule: {l!.title}</a>);
const CREATE=GROUPS.find(g=>g.id==='create')!.items.filter(i=>i.to!=='/create');const STUDIOS=CREATE.filter(i=>['/logo','/image','/uibuilder','/website','/poster'].includes(i.to));const LABS=[...CREATE.filter(i=>!STUDIOS.includes(i)),...MORE];
export default function CreateHub(){
 return <div className="wrap">
  <div className="kicker">Create</div><h1 className="h-page">Make <em>something.</em></h1>
  <p className="lead">Five studios for finished work, and a set of smaller labs for experiments. Everything saves in this browser and you can export from each tool.</p>
  <h2 style={{margin:'28px 0 12px'}}>Studios</h2>
  <div className="hubgrid">{STUDIOS.map(s=><div key={s.to} style={{display:'flex',flexDirection:'column',gap:8}}><a className="hubcard" href={'#'+s.to} style={{flex:1}}><Icon n={s.icon} s={26}/><h3>{s.label}</h3><p>{s.tip}.</p><span className="go">Open →</span></a><div className="row" style={{gap:6}}>{lessonChips(s.to)}</div></div>)}</div>
  <h2 style={{margin:'36px 0 12px'}}>Labs and extras</h2>
  <div className="hubgrid">{LABS.map(s=><a key={s.to} className="hubcard" href={'#'+s.to}><Icon n={s.icon} s={26}/><h3>{s.label}</h3><p>{s.tip}.</p><span className="go">Open →</span></a>)}</div>
  <p className="note" style={{marginTop:24}}>New to a studio? Each one opens on a start screen with blank and example starters, and a short tour you can replay.</p>
 </div>}
