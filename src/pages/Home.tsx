import {useEffect,useRef,useState,type ReactElement} from 'react';import {A,loadPages,Page,thumb,TOTAL} from '../lib/data';
import {LESSONS} from '../lib/lessons';import {CASES} from '../lib/cases';import {CBOARDS} from '../lib/curated';import {GROUPS,MORE} from '../lib/nav';import {WORK} from '../lib/work';
import {Collage,Binoculars,Books,PenNib,Wave,Archive,Wheel,GridDiagram,Sheets,Tote,MoonDunes,Arrow,Burst,GlobeIcon} from '../components/HomeArt';
import '../home.css';
// Editorial homepage. Every number comes from data; every link goes to a route that exists. Photo credits are in ASSET_SOURCES.md and in the footer credits.
const PANELS:{k:string;t:string;d:string;to:string;c:string;Art:(p:{className?:string})=>ReactElement}[]=[
 {k:'E',t:'Explore',d:'Find inspiration, visual references and curated collections.',to:'/discover',c:'#FB8B98',Art:Binoculars},
 {k:'L',t:'Learn',d:'Master design through clear rules, case studies and practical guides.',to:'/rules',c:'#FCCD40',Art:Books},
 {k:'C',t:'Create',d:'Turn ideas into real work with studios for logo, image, UI, web and posters.',to:'/create',c:'#FC6416',Art:PenNib},
 {k:'X',t:'Experiment',d:'Play with effects, motion, interactions and experimental tools.',to:'/effects',c:'#0C6FFC',Art:Wave},
 {k:'A',t:'Archive',d:'A growing library of books, resources, tools and field notes.',to:'/explore',c:'#F3EADF',Art:Archive}];
const TOPICS:[string,string][]=[['Typography','/typography'],['Colour','/colour'],['Branding','/boards/brand'],['UI / UX','/uibuilder'],['Motion','/learn/motion'],['Web','/boards/web'],['Print','/boards/poster']];
const FEAT:{id:string;label:string;Art:(p:{className?:string})=>ReactElement|null}[]=[
 {id:'typescale',label:'Typography',Art:()=><span className="aa" aria-hidden="true">Aa</span>},{id:'proportion',label:'Colour theory',Art:Wheel},{id:'grid',label:'Layout',Art:GridDiagram},{id:'targets',label:'UI / UX',Art:Sheets}];
const COLL:{id:string;Img:(p:{className?:string})=>ReactElement|null;credit?:string}[]=[
 {id:'brand',Img:Tote},{id:'poster',Img:MoonDunes},
 {id:'texture',Img:()=><img src="./img/cultural.webp" alt="Carved arches and a domed tomb at the Qutb Shahi Tombs, Hyderabad, in black and white" loading="lazy" width="900" height="562"/>,credit:'Photo: Tejaswini 0807, CC BY-SA 4.0, greyscale adaptation'},
 {id:'3d',Img:()=><img src="./img/chair.webp" alt="A black tubular-steel chair with a cane-pattern round seat, cropped to its back and seat" loading="lazy" width="900" height="563"/>,credit:'Photo: Antonio Borrillo, CC0'}];
export default function Home({openSearch}:{openSearch:()=>void}){
 const[pages,setPages]=useState<Page[]>([]);
 useEffect(()=>{loadPages().then(setPages)},[]);
 const by=(n:number)=>pages.find(p=>p.pdfPage===n);
 const work=WORK.length?WORK.slice(0,3).map(w=>({key:w.title,img:w.img,date:w.date,title:w.title,cat:w.category,to:w.to,alt:w.title})):['brand','poster','web'].map(id=>{const ps=CBOARDS.find(b=>b.id===id)!.pages;return ps.find(n=>{const t=by(n)?.title||'';return t.length>0&&t.length<=32&&!/\b(and|vs|of|the|a|for|to)$/i.test(t)})||ps[0]}).map(n=>({key:'p'+n,img:thumb(n),date:'Book · p. '+String(n).padStart(3,'0'),title:by(n)?.title||'Page '+n,cat:by(n)?.section||'Book',to:'/book/'+n,alt:'Page '+n+' of the AMELIO Design Encyclopedia'}));
 const stats:[number,string][]=[[LESSONS.length,'Lessons'],[CASES.length,'Case studies'],[A.fonts.length,'Open fonts'],[TOTAL,'Book pages']];
 const pad=(n:number)=>String(n).padStart(2,'0');
 return <div className="hp">
  <main id="main">
   <section className="hp-hero" aria-labelledby="hp-h1"><div className="hp-hero-l">
    <div className="hp-tagrow"><span className="hp-tag">The creative design atlas</span><GlobeIcon className="hp-globe"/></div>
    <h1 id="hp-h1">A place to think,<br/>explore, and make<i>.</i></h1>
    <div className="hp-sub"><p className="hp-hand" aria-label="plus collecting, connecting, building">+ collecting<br/>connecting<br/>building</p><p className="hp-lede">A living design atlas for references,<br/>rules, tools and unfinished ideas.</p></div></div>
    <Collage className="hp-collage"/></section>
   <section className="hp-recent" aria-label="Selected and recent"><div className="hp-recent-l"><h2 className="hp-mono">Selected / <br/>Recent</h2><a href={WORK.length?'#/projects':'#/explore'} className="hp-arrow" aria-label={WORK.length?'All projects':'Browse the encyclopedia'}><Arrow/></a>{!WORK.length&&<p className="hp-mono hp-fine">From the encyclopedia</p>}</div>
    <ul className="hp-work">{work.map(w=><li key={w.key}><a href={'#'+w.to}><span className="hp-wimg"><img src={w.img} alt={w.alt} loading="eager" width="150" height="100"/></span><span className="hp-wt"><span className="hp-mono hp-dim">{w.date}</span><b>{w.title}</b><span className="hp-mono hp-cat">{w.cat}</span></span></a></li>)}</ul></section>
   <section className="hp-panels" aria-label="Sections of the atlas">{PANELS.map(p=><a key={p.t} className="hp-panel" href={'#'+p.to} style={{background:p.c}}><span className="hp-k" aria-hidden="true">{p.k}</span><h2>{p.t}</h2><p>{p.d}</p><Arrow className="hp-parrow"/><p.Art className="hp-art"/></a>)}</section>
   <section className="hp-intro" aria-labelledby="hp-intro-h"><div className="hp-intro-t"><h2 id="hp-intro-h">An atlas for<br/>modern creators<i>.</i></h2><p>AMELIO brings together design knowledge, creative tools and visual research in one place — for students, designers, builders and curious minds.</p></div>
    <ul className="hp-topics" aria-label="Topics">{TOPICS.map(([l,to])=><li key={l}><a href={'#'+to}>{l}</a></li>)}</ul>
    <figure className="hp-arch"><span className="hp-sun" aria-hidden="true"/><img src="./img/arch-intro.webp" alt="Layered pointed arches inside the Qutb Shahi mosque, Hyderabad, with painted ceiling ornament" loading="lazy" width="960" height="622"/></figure></section>
   <section className="hp-learn" aria-labelledby="hp-learn-h"><div className="hp-sh"><h2 id="hp-learn-h">Featured learning</h2><p className="hp-mono">Practical lessons, live examples and guides.</p><a className="hp-mono hp-all" href="#/rules">All lessons <Arrow/></a></div>
    <ul className="hp-lcards">{FEAT.map(f=>{const l=LESSONS.find(x=>x.id===f.id);if(!l)return null;return <li key={f.id}><a href={'#/learn/'+l.id}><span className="hp-lvis"><f.Art className="hp-lart"/></span><span className="hp-mono hp-dim">{f.label}</span><b>{l.title}</b><span className="hp-ld">{l.job}.</span><Arrow className="hp-larrow"/></a></li>})}</ul></section>
   <section className="hp-coll" aria-labelledby="hp-coll-h"><div className="hp-sh"><h2 id="hp-coll-h">From the Atlas</h2><p className="hp-mono">Curated references, case studies and notes.</p><a className="hp-mono hp-all" href="#/boards">View all <Arrow/></a></div>
    <ul className="hp-ccards">{COLL.map(c=>{const b=CBOARDS.find(x=>x.id===c.id);if(!b)return null;return <li key={c.id}><a href={'#/boards/'+b.id}><span className="hp-cimg"><c.Img/></span><b>{b.title}</b><span className="hp-mono hp-dim">Collection · {b.pages.length} pages</span></a>{c.credit&&<span className="hp-credit">{c.credit}</span>}</li>})}</ul></section>
  </main>
  <footer className="hp-foot"><div className="hp-foot-l"><Burst className="hp-burst"/><p>Learn design by collecting, testing and making.</p></div>
   <dl className="hp-stats">{stats.map(([n,l])=><div key={l}><dt className="sr-only">{l}</dt><dd><b>{n<100?pad(n):n}</b><span className="hp-mono">{l}</span></dd></div>)}</dl>
   <nav className="hp-foot-n hp-mono" aria-label="Footer"><a href="#/start">About</a><a href="#/resources">Resources</a><a href="#/status">Updates</a></nav>
   <nav className="hp-site" aria-label="All pages">{GROUPS.map(g=><section key={g.id}><h2 className="hp-mono">{g.label}</h2><ul>{g.items.map(i=><li key={i.to}><a href={'#'+i.to}>{i.label}</a></li>)}</ul></section>)}<section><h2 className="hp-mono">Experiments</h2><ul>{MORE.map(i=><li key={i.to}><a href={'#'+i.to}>{i.label}</a></li>)}</ul></section></nav>
   <div className="hp-tools"><button className="hp-line" onClick={openSearch}>Search the Atlas · Ctrl K</button></div>
   <p className="hp-mono hp-credits">Photos: Qutb Shahi mosque arch, The Wandering Angel (CC BY 2.0); Qutb Shahi tomb, Tejaswini 0807 (CC BY-SA 4.0, greyscale); chair, Antonio Borrillo (CC0), via Wikimedia Commons. Other artwork is original.</p></footer>
 </div>}
