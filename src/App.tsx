import {keep} from './lib/ls';
import {ReactNode,Suspense,useEffect,useState} from 'react';
import ProjectLock from './components/ProjectLock';import {Boundary,PageLoading,Part} from './components/Recovery';import {page,part} from './lib/load';
import {useHash} from './lib/useStore';
import {Mode,getMode,applyMode,subscribeMode} from './lib/theme';
import {GROUPS,TOP,topOf,canonical} from './lib/nav';
import Icon from './components/Icons';
import StartGate from './components/StartGate';import {LOGO,SHAPE,BOARD} from './lib/startConfigs';
import EyedropperTray from './components/EyedropperTray';import HintLayer from './components/HintLayer';import Tour from './components/Tour';
import CaptureHost from './components/planner/CaptureHost';
import Home from './pages/Home';import Masthead,{sectionOf} from './components/Masthead';import './editorial.css';import './tokens.css';import './shell.css';import './nine.css';import {FeedbackHost} from './lib/feedback';import {setIntent} from './lib/startIntent';
// Search knows about every studio, so it is heavy. It loads by itself once the page is quiet, or straight away when opened.
const getPalette=()=>import('./components/Palette');const Palette=part(getPalette);
const Book=page(()=>import('./pages/Book'));const Books=page(()=>import('./pages/Books'));const RuleBook=page(()=>import('./pages/RuleBook'));const Looks=page(()=>import('./pages/Looks'));const Combos=page(()=>import('./pages/Combos'));const Explore=page(()=>import('./pages/Explore'));const Tasks=page(()=>import('./pages/Tasks'));
const Resources=page(()=>import('./pages/Resources'));const Effects=page(()=>import('./pages/EffectsLab'));const Typography=page(()=>import('./pages/Typography'));
const Colour=page(()=>import('./pages/Colour'));const Glossary=page(()=>import('./pages/Glossary'));
const Saved=page(()=>import('./pages/Saved'));const LogoLab=page(()=>import('./pages/LogoLab'));const LogoHome=page(()=>import('./pages/LogoHome'));
const Whiteboard=page(()=>import('./pages/Whiteboard'));const Learn=page(()=>import('./pages/Learn'));const Start=page(()=>import('./pages/Start'));const Discover=page(()=>import('./pages/Discover'));const ClientMode=page(()=>import('./pages/ClientMode'));const IllusionLab=page(()=>import('./pages/IllusionLab'));const UIBuilder=page(()=>import('./pages/UIBuilder'));const UIHome=page(()=>import('./pages/UIHome'));const Poster=page(()=>import('./pages/Poster'));const PosterHome=page(()=>import('./pages/PosterHome'));const ShapeLab=page(()=>import('./pages/ShapeLab'));const ShapeHome=page(()=>import('./pages/ShapeHome'));const ImageStudio=page(()=>import('./pages/ImageStudio'));const SearchPage=page(()=>import('./pages/SearchPage'));
const Collections=page(()=>import('./pages/Collections'));const Moodboard=page(()=>import('./pages/Moodboard'));const Trace=page(()=>import('./pages/Trace'));const Trends=page(()=>import('./pages/Trends'));const Boards=page(()=>import('./pages/Boards'));const Rules=page(()=>import('./pages/RuleHub'));const Cases=page(()=>import('./pages/CaseHub'));const Projects=page(()=>import('./pages/Projects'));const CreateHub=page(()=>import('./pages/CreateHub'));const DesignSystems=page(()=>import('./pages/DesignSystems'));const Templates=page(()=>import('./pages/Templates'));const Reels=page(()=>import('./pages/Reels'));const Find=page(()=>import('./pages/Find'));const Drawings=page(()=>import('./pages/Drawings'));const Planner=page(()=>import('./pages/Planner'));
/** A new whiteboard has no id until its first save. From then on it is protected like any other project. */
function NewBoard(){const[id,setId]=useState('');useEffect(()=>{const f=(e:Event)=>setId((e as CustomEvent<string>).detail);window.addEventListener('atlas-board-id',f);return()=>window.removeEventListener('atlas-board-id',f)},[]);
 return <ProjectLock k={id?'board:'+id:undefined} href={id?'#/board/'+id:undefined}><StartGate cfg={BOARD}><Whiteboard/></StartGate></ProjectLock>}
const lock=(kind:string,id:string|undefined,el:ReactNode)=>id?<ProjectLock key={kind+id} k={kind+':'+id}>{el}</ProjectLock>:el;
function BoardRoute({id}:{id:string}){useState(()=>{setIntent({kind:'recent',pid:id});return 0});return <StartGate key={'BOARD'+id} cfg={BOARD}><Whiteboard/></StartGate>}
const GK='atlas.nav.groups',CK='atlas.nav.collapsed';
const ld=<T,>(k:string,d:T):T=>{try{return JSON.parse(localStorage.getItem(k)||'')??d}catch{return d}};
export default function App(){
 const h=useHash();const[open,setOpen]=useState(false);const[cmd,setCmd]=useState(false);useEffect(()=>{const t=setTimeout(()=>{getPalette().catch(()=>{/* it is asked for again when search opens */})},2500);return()=>clearTimeout(t)},[]);
 const[tip,setTip]=useState<{t:string;y:number}|null>(null);const[mode,setMode]=useState<Mode>(getMode);const[mini,setMiniS]=useState<boolean>(()=>ld(CK,false));const setMini=(f:boolean|((m:boolean)=>boolean))=>setMiniS(m=>{const n=typeof f==='function'?f(m):f;try{keep(CK,n)}catch{}return n});// saved only when the user chooses, so a first visit always opens the sidebar
 useEffect(()=>subscribeMode(setMode),[]);const[shut,setShut]=useState<Record<string,boolean>>(()=>ld(GK,{}));
  useEffect(()=>{if(mode!=='system')return;const mq=matchMedia('(prefers-color-scheme: dark)');const f=()=>applyMode('system',undefined,false);mq.addEventListener('change',f);return()=>mq.removeEventListener('change',f)},[mode]);
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setCmd(c=>!c)}if(e.key==='Escape'){setCmd(false);setOpen(false)}};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[]);
 useEffect(()=>setOpen(false),[h]);
 useEffect(()=>{keep(GK,shut)},[shut]);
 const [rawPath,qs]=h.split('?');const path=canonical(rawPath);useEffect(()=>{if(path!==rawPath)location.replace('#'+path+(qs?'?'+qs:''))},[path,rawPath,qs]);const seg=path.split('/').filter(Boolean);const q=new URLSearchParams(qs||'');const top=topOf(path);
 // keep the current page visible in the sidebar, which scrolls on short screens and when collapsed
 useEffect(()=>{const t=setTimeout(()=>{const a=document.querySelector('.rail a.nl[aria-current=page]');const box=a?.closest('.rail-s');if(!a||!box)return;const r=a.getBoundingClientRect(),b=box.getBoundingClientRect();if(r.top<b.top||r.bottom>b.bottom)box.scrollTop+=r.top-b.top-b.height/2+r.height/2},60);return()=>clearTimeout(t)},[path,mini]);
 const on=(to:string)=>to==='/'?path==='/':path===to||path.startsWith(to+'/');
 const showTip=(t:string,el:HTMLElement)=>{const r=el.getBoundingClientRect();setTip({t,y:r.top+r.height/2})};
 const link=(to:string,label:string,icon:string,tip:string)=><a key={to} className="nl" href={'#'+to} aria-current={on(to)?'page':undefined} aria-label={mini?label:undefined} title={mini?undefined:tip} onMouseEnter={e=>mini&&showTip(label,e.currentTarget)} onMouseLeave={()=>setTip(null)} onFocus={e=>mini&&showTip(label,e.currentTarget)} onBlur={()=>setTip(null)}><span className="ix"><Icon n={icon}/></span><span className="lb">{label}</span></a>;
 let view;
 switch(seg[0]){
  case undefined:view=<Home openSearch={()=>setCmd(true)}/>;break;
  case 'explore':view=<Explore part={seg[1]}/>;break;
  case 'book':view=<Book page={seg[1]?+seg[1]:undefined} folio={q.get('folio')||undefined}/>;break;
  case 'tasks':view=<Tasks/>;break;case 'search':view=<SearchPage q={q.get('q')||''}/>;break;
  case 'resources':view=<Resources q={q.get('q')||''}/>;break;case 'effects':view=<Effects/>;break;
  case 'typography':view=<Typography font={q.get('font')||undefined}/>;break;case 'colour':view=<Colour/>;break;
  case 'glossary':view=<Glossary q={q.get('q')||''}/>;break;case 'saved':view=<Saved/>;break;
  case 'discover':view=<Discover/>;break;case 'start':view=<Start/>;break;case 'board':view=seg[1]?lock('board',seg[1],<BoardRoute id={seg[1]}/>):<NewBoard key="BOARD"/>;break;case 'learn':view=<Learn id={seg[1]}/>;break;case 'logo':view=seg[1]==='classic'?<StartGate key="LOGO" cfg={LOGO}><LogoLab/></StartGate>:lock('vec',seg[1],<LogoHome id={seg[1]}/>);break;case 'shape':view=seg[1]?lock('shape',seg[1],<ShapeLab id={seg[1]}/>):<ShapeHome/>;break;case 'image':view=lock('image',seg[1],<ImageStudio id={seg[1]}/>);break;case 'poster':view=seg[1]?lock('poster',seg[1],<Poster id={seg[1]}/>):<PosterHome/>;break;case 'uibuilder':view=seg[1]?lock('ui',seg[1],<UIBuilder id={seg[1]}/>):<UIHome/>;break;case 'illusions':view=<IllusionLab/>;break;case 'client':view=lock('client','decks',<ClientMode/>);break;
  case 'collections':view=<Collections id={seg[1]}/>;break;case 'moodboard':view=lock('mb',seg[1]==='templates'?undefined:seg[1],<Moodboard id={seg[1]}/>);break;case 'trace':view=lock('vec',seg[1]==='handoff'||seg[1]==='templates'?undefined:seg[1],<Trace id={seg[1]}/>);break;case 'trends':view=<Trends id={seg[1]}/>;break;case 'boards':view=<Boards id={seg[1]}/>;break;case 'rules':view=<Rules id={seg[1]}/>;break;case 'books':view=<Books id={seg[1]} page={seg[2]}/>;break;case 'rulebook':view=<RuleBook id={seg[1]}/>;break;case 'looks':view=<Looks id={seg[1]}/>;break;case 'combos':view=<Combos id={seg[1]}/>;break;case 'cases':view=<Cases id={seg[1]}/>;break;case 'projects':view=<Projects/>;break;case 'create':view=<CreateHub/>;break;case 'systems':view=<DesignSystems/>;break;case 'templates':view=<Templates/>;break;case 'reels':view=<Reels/>;break;case 'find':view=<Find/>;break;case 'drawings':view=lock('drawing',seg[1],<Drawings id={seg[1]}/>);break;case 'planner':view=lock('plan',seg[1],<Planner id={seg[1]} view={q.get('v')||undefined} task={q.get('task')||undefined} block={q.get('block')||undefined}/>);break;
  default:view=<div className="wrap"><h1 className="h-page">Not found</h1><a className="btn" href="#/">Back home</a></div>
 }
 const section=sectionOf(path,top);const gal=seg[0]==='discover'||(seg[0]==='moodboard'&&!!seg[1]&&seg[1]!=='templates')||(seg[0]==='trace'&&!!seg[1]&&seg[1]!=='handoff')||(seg[0]==='logo'&&!!seg[1]&&seg[1]!=='classic')||(seg[0]==='image'&&!!seg[1])||(seg[0]==='uibuilder'&&!!seg[1])||(seg[0]==='poster'&&!!seg[1])||(seg[0]==='shape'&&!!seg[1]);
 const logoPage=seg[0]==='logo'&&seg[1]!=='classic';const imagePage=seg[0]==='image'||seg[0]==='uibuilder'||seg[0]==='poster'||seg[0]==='shape';const studio=!logoPage&&!imagePage&&['logo','shape','image','poster','uibuilder','board'].includes(seg[0]||'');
 return <>
  <a className="skip" href="#main">Skip to content</a>
  <Masthead active={section} onSearch={()=>setCmd(true)} railToggle={()=>setOpen(o=>!o)} railOpen={open}/>
  <div className={'shell'+(mini?' mini':'')}>
   {open&&<div className="scrim" onClick={()=>setOpen(false)} aria-hidden/>}
   <nav className={'rail'+(open?' open':'')} aria-label="Primary">
    <div className="rail-h"><a className="brand" href="#/"><span className="bw">AMELIO®</span><small>Design Atlas</small></a>
     <button className="rail-x" onClick={()=>{if(window.matchMedia("(max-width:1000px)").matches)setOpen(false);else setMini(true)}} aria-label="Close navigation"><Icon n="close"/></button></div>
    <div className="rail-s">
     {link('/','Home','home','Start page')}
     {GROUPS.map(g=>{const here=g.items.some(i=>on(i.to));const sh=here?false:(shut[g.id]??(path!=='/'));return <section key={g.id} className="grp" data-shut={sh&&!mini?'1':undefined}>
      <button className="gh" aria-expanded={!sh} onClick={()=>setShut(s=>({...s,[g.id]:!sh}))} aria-controls={'g-'+g.id}><span>{g.label}</span><Icon n="chev" s={14}/></button>
      <div id={'g-'+g.id} className="gl">{g.items.map(i=>link(i.to,i.label,i.icon,i.tip))}</div></section>})}
    </div>
    <div className="seg rail-theme" role="group" aria-label="Theme">{(['light','dark','system'] as Mode[]).map(m=><button key={m} aria-pressed={mode===m} onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setMode(m);applyMode(m,{x:r.left+r.width/2,y:r.top+r.height/2})}}>{m==='system'?'Auto':m[0].toUpperCase()+m.slice(1)}</button>)}</div>
    <button className="rail-c" onClick={()=>setMini(m=>!m)} aria-pressed={mini} aria-label={mini?'Expand sidebar':'Collapse sidebar'} onMouseEnter={e=>mini&&showTip('Expand sidebar',e.currentTarget)} onMouseLeave={()=>setTip(null)} onFocus={e=>mini&&showTip('Expand sidebar',e.currentTarget)} onBlur={()=>setTip(null)}><Icon n={mini?'right':'left'}/><span className="lb">Collapse sidebar</span></button>
   </nav>
   <div className="main">
    <main id="main" className={studio?'studio':gal?'gal':''}><Boundary key={path}><Suspense fallback={<PageLoading/>}><div key={path.split('?')[0]} className="pg">{view}</div></Suspense></Boundary></main>
   </div>
  </div>
  {mini&&tip&&<div className="rtip" role="tooltip" style={{top:tip.y}}>{tip.t}</div>}
  {cmd&&<Part onClose={()=>setCmd(false)}><Palette onClose={()=>setCmd(false)}/></Part>}
  {!logoPage&&!imagePage&&['logo','shape','image','poster','uibuilder','board','colour','typography','illusions'].includes(seg[0]||'')&&<EyedropperTray/>}
  <HintLayer/><Tour/><CaptureHost/><FeedbackHost/>
 </>}
