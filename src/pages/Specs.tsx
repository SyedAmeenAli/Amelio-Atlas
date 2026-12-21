import {useEffect,useState} from 'react';import {loadPages,Page,thumb} from '../lib/data';import {grade,ratio} from '../lib/colour';
const DEV={Desktop:{w:1440,nav:80,h1:72,h1l:76,sub:20,subl:30,cta:52,pad:120,hh:720},Tablet:{w:768,nav:64,h1:52,h1l:56,sub:18,subl:28,cta:48,pad:40,hh:640},Mobile:{w:390,nav:56,h1:40,h1l:44,sub:17,subl:26,cta:48,pad:20,hh:620}};
const REC=[['Cream · ink · cobalt','#F4EFE6','#101828','#2B4BE0'],['Ink · paper · lime','#0E0F0C','#F4F2EC','#C6F135'],['Forest · cream · peach','#0F3D2E','#F5EBDD','#FF8A5B']];
export default function Specs(){
 const[pages,setPages]=useState<Page[]>([]);useEffect(()=>{loadPages().then(setPages)},[]);
 const[dev,setDev]=useState<keyof typeof DEV>('Desktop');const[v,setV]=useState({...DEV.Desktop});const[rec,setRec]=useState(0);const[client,setClient]=useState(false);
 useEffect(()=>setV({...DEV[dev]}),[dev]);
 const sc=Math.min(1,880/v.w);const[bg,fg,ac]=[REC[rec][1],REC[rec][2],REC[rec][3]];
 const num=(k:keyof typeof v,min:number,max:number,l:string)=><label className="f">{l}: {v[k]}px<input type="range" min={min} max={max} value={v[k]} onChange={e=>setV({...v,[k]:+e.target.value})}/></label>;
 const spec=`/* ${dev} ${v.w}px — starting values, adjust to brand */\n.nav{height:${v.nav}px;padding:0 ${v.pad}px}\n.hero{min-height:${v.hh}px;padding:0 ${v.pad}px}\nh1{font:700 ${v.h1}px/${v.h1l}px sans-serif}\n.sub{font-size:${v.sub}px;line-height:${v.subl}px;max-width:520px}\n.cta{height:${v.cta}px;padding:0 28px;border-radius:999px}`;
 const E=pages.filter(p=>p.section==='Appendix E'&&p.kind==='content');
 return <div className="wrap"><div className="kicker">Appendix E · Client playbook</div><h1 className="h-page">Client spec sheets</h1>
  <p className="lead">Sixteen measured sheets from the book (E1–E16), plus a live hero calculator seeded with the exact values printed on sheets E1 and E2. Every number is a starting value, not a law.</p>
  <div className="sep"/><div className="row" style={{justifyContent:'space-between'}}><h2 style={{fontSize:30}}>Live hero calculator</h2><button className="chip" aria-pressed={client} onClick={()=>setClient(c=>!c)}>{client?'Client view':'Technical view'}</button></div>
  <div className="grid" style={{gridTemplateColumns:'minmax(240px,300px) 1fr',marginTop:12}}>
   <div className="card" style={{display:'grid',gap:10,alignContent:'start'}}>
    <div className="row">{(Object.keys(DEV) as (keyof typeof DEV)[]).map(d=><button key={d} className={'chip'+(dev===d?' on':'')} onClick={()=>setDev(d)}>{d} {DEV[d].w}</button>)}</div>
    {num('nav',40,100,'Nav height')}{num('h1',28,96,'H1 size')}{num('h1l',30,104,'H1 line height')}{num('sub',14,26,'Sub size')}{num('cta',40,64,'CTA height')}{num('pad',12,160,'Side padding')}{num('hh',400,900,'Hero height')}
    <label className="f">Colour recipe<select className="in" value={rec} onChange={e=>setRec(+e.target.value)}>{REC.map((r,i)=><option key={i} value={i}>{r[0]}</option>)}</select></label>
    <div className="note">Body {ratio(bg,fg).toFixed(1)}:1 {grade(ratio(bg,fg))} · Accent on bg {ratio(bg,ac).toFixed(1)}:1 {grade(ratio(bg,ac))} · computed with the WCAG 2.x formula</div></div>
   <div><div style={{overflow:'hidden',border:'1px solid var(--bd)',borderRadius:10,background:'#ddd'}}><div style={{width:v.w*sc,height:(v.hh+0)*sc}}><div style={{width:v.w,height:v.hh,transform:`scale(${sc})`,transformOrigin:'0 0',background:bg,color:fg,position:'relative',fontFamily:'Plus Jakarta Sans,sans-serif'}}>
     <div style={{height:v.nav,padding:`0 ${v.pad}px`,display:'flex',alignItems:'center',justifyContent:'space-between',borderBottom:`1px solid ${fg}22`}}><b style={{fontSize:20}}>Studio Nova</b><span style={{fontSize:15}}>{v.w>600?'Work   Studio   Journal   Contact':'☰'}</span></div>
     <div style={{padding:`${v.w>600?80:32}px ${v.pad}px`,display:'grid',gridTemplateColumns:v.w>900?'1.1fr .9fr':'1fr',gap:32,alignItems:'center'}}>
      <div><h2 style={{fontSize:v.h1,lineHeight:v.h1l+'px',fontWeight:800,margin:0,letterSpacing:'-.02em'}}>{v.w>600?'Design that moves people.':'Make it plain.'}</h2>
       <p style={{fontSize:v.sub,lineHeight:v.subl+'px',maxWidth:520,margin:'20px 0 28px',opacity:.85}}>A studio for brands, interfaces and motion. Illustrative copy.</p>
       <span style={{display:'inline-flex',alignItems:'center',height:v.cta,padding:'0 28px',borderRadius:999,background:ac,color:ratio(ac,'#ffffff')>ratio(ac,'#000000')?'#fff':'#101010',fontWeight:700}}>Start a project</span></div>
      {v.w>900&&<div style={{aspectRatio:'1',borderRadius:28,background:`linear-gradient(135deg,${ac},${fg})`,maxHeight:560}}/>}</div></div></div></div>
    {client?<div className="card" style={{marginTop:12}}><b>Say it to the client</b><p style={{margin:'4px 0 0'}}>This is the first screen a visitor sees. It must say who we are, what we do and what to click in about five seconds. We design three versions — phone, tablet, desktop — and the phone one first, because most visitors meet it first.</p></div>
     :<pre className="code">{spec}</pre>}
    <div className="note" style={{marginTop:6}}>Source values: E1 (desktop), E2 (all three). Preview copy is illustrative. <a href="#/book/14">E1</a> · <a href="#/book/15">E2</a> · <a href="#/book/16">E3 colour recipes</a></div></div></div>
  <div className="sep"/><h2 style={{fontSize:30,marginBottom:12}}>All 16 sheets</h2>
  <div className="pgrid" style={{gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))'}}>{E.map(p=><a key={p.pdfPage} className="pcard" href={`#/book/${p.pdfPage}`}><img src={thumb(p.pdfPage)} alt={p.title} loading="lazy"/><b>{p.printedFolio} · {p.title}</b><small>PDF page {p.pdfPage}</small></a>)}</div></div>}
