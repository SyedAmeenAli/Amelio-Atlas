import {useEffect,useMemo,useRef,useState} from 'react';
import {download} from '../lib/io';
import {loadFont,embedCss,rasterize} from '../lib/pack';
import {STUDIES,V,Study,defaults,randomise} from '../lib/illusions';
const RM=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function Drift({v}:{v:V}){
 const cv=useRef<HTMLCanvasElement>(null);const[ph,setPh]=useState<'idle'|'adapt'|'test'>('idle');const[left,setLeft]=useState(0);const raf=useRef(0);const t0=useRef(0);
 const dur=+v.dur,sp=+v.speed,fq=+v.freq;
 const draw=(off:number,label:string)=>{const c=cv.current;if(!c)return;const x=c.getContext('2d')!;x.fillStyle='#F6F2EA';x.fillRect(0,0,800,500);x.fillStyle='#191817';for(let i=-2;i<800/fq+2;i++){const px=((i*fq*2+off)%(fq*2+0))+0;x.fillRect(px,40,fq,420)}
  x.fillStyle='#E0302F';x.beginPath();x.arc(400,250,6,0,7);x.fill();x.fillStyle='#191817';x.font='16px sans-serif';x.fillText(label,16,24)};
 const stop=()=>{cancelAnimationFrame(raf.current);setPh('idle');draw(0,'Press start. Look at the red dot, not the stripes.')};
 const start=()=>{setPh('adapt');t0.current=performance.now();const tick=(now:number)=>{const s=(now-t0.current)/1000;if(s>=dur){setPh('test');setLeft(0);draw(0,'Now still. Keep looking at the dot: do the stripes seem to drift?');return}setLeft(Math.ceil(dur-s));draw(((s*sp*40)%(fq*2)+fq*2)%(fq*2),`Watching: ${Math.ceil(dur-s)} s left`);raf.current=requestAnimationFrame(tick)};raf.current=requestAnimationFrame(tick)};
 useEffect(()=>{draw(0,'Press start. Look at the red dot, not the stripes.');return()=>cancelAnimationFrame(raf.current)},[fq]);
 return <div><canvas ref={cv} width={800} height={500} style={{width:'100%',display:'block',borderRadius:8}} role="img" aria-label="Vertical stripes. During the adapt phase they drift sideways; afterwards they are still."/>
  <div className="row" style={{gap:8,marginTop:8,flexWrap:'wrap'}}><button className="btn" disabled={ph==='adapt'} onClick={start}>{ph==='test'?'Run again':'Start ('+dur+' s)'}</button><button className="btn ghost" disabled={ph==='idle'} onClick={stop}>Stop now</button><span className="note" aria-live="polite">{ph==='adapt'?`Watching, ${left} s left`:ph==='test'?'Still pattern shown. The drift you may see is not in the image.':'Waiting'}</span></div></div>};
export default function IllusionLab(){
 const[id,setId]=useState(STUDIES[0].id);const st=STUDIES.find(s=>s.id===id)!;
 const[vals,setVals]=useState<Record<string,V>>(()=>Object.fromEntries(STUDIES.map(s=>[s.id,defaults(s)])));const v=vals[id];
 const[reveal,setReveal]=useState(false);const[play,setPlay]=useState(false);const[t,setT]=useState(0);const[full,setFull]=useState(false);const[msg,setMsg]=useState('');const[f,setF]=useState('png');
 const rm=useMemo(RM,[]);const frame=useRef<HTMLDivElement>(null);
 const set=(k:string,x:number|string)=>setVals(o=>({...o,[id]:{...o[id],[k]:x}}));
 useEffect(()=>{setPlay(false);setT(0);setReveal(false);setMsg('')},[id]);
 useEffect(()=>{if(!play)return;let r=0,last=performance.now();const tick=(n:number)=>{setT(x=>x+(n-last)/1000);last=n;r=requestAnimationFrame(tick)};r=requestAnimationFrame(tick);return()=>cancelAnimationFrame(r)},[play]);
 useEffect(()=>{if(!full)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape')setFull(false)};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[full]);
 useEffect(()=>{if(full)frame.current?.focus()},[full]);
 const art=st.svg?st.render(v,reveal,t):null;
 const doExport=async()=>{if(!st.svg)return;setMsg('Exporting…');try{const{renderToStaticMarkup}=await import('react-dom/server');let svg=renderToStaticMarkup(st.render(v,reveal,t) as any);
  if(svg.includes('Bricolage')){await loadFont('bricolage-grotesque');const css=await embedCss(['bricolage-grotesque']);svg=svg.replace(/(<svg[^>]*>)/,`$1<style>${css}</style>`)}
  const meta=`<title>${st.name}</title><desc>${st.nameDesc(v)}. ${st.kind}. AMELIO ATLAS illusion lab, original construction.</desc>`;svg=svg.replace(/(<svg[^>]*>)/,`$1${meta}`);
  if(f==='svg')download(`illusion-${st.id}.svg`,svg,'image/svg+xml');else{const type=f==='png'?'image/png':'image/jpeg';const b=await rasterize(svg,1600,1000,type,.92);if(b.type!==type)throw new Error('This browser cannot encode '+f.toUpperCase());download(`illusion-${st.id}.${f==='jpeg'?'jpg':f}`,b,type)}
  setMsg('Exported.')}catch(e:any){setMsg('Export failed: '+e.message)}};
 const stage=st.svg?<div role="group" aria-label={st.nameDesc(v)}>{art}</div>:<Drift v={v}/>;
 if(full)return <div ref={frame} tabIndex={-1} role="dialog" aria-modal="true" aria-label={st.name+' full-screen'} style={{position:'fixed',inset:0,zIndex:100,background:'#F6F2EA',display:'grid',gridTemplateRows:'1fr auto',outline:'none'}}>
  <div style={{display:'grid',placeItems:'center',padding:16,minHeight:0}}><div style={{width:'min(100%,calc((100vh - 90px)*1.6))'}}>{stage}</div></div>
  <div className="row" style={{justifyContent:'space-between',padding:'10px 18px',gap:12,flexWrap:'wrap'}}><div><b>{st.name}</b> <span className="note">· {st.kind}</span></div><div className="row" style={{gap:8}}>{st.svg&&<button className="btn ghost" aria-pressed={reveal} onClick={()=>setReveal(!reveal)}>{reveal?'Hide the principle':'Reveal the principle'}</button>}{st.anim&&<button className="btn ghost" disabled={rm} onClick={()=>setPlay(!play)}>{play?'Pause':'Play'}</button>}<button className="btn" onClick={()=>setFull(false)}>Close (Esc)</button></div></div>
  {reveal&&<div className="card" style={{position:'absolute',left:18,right:18,bottom:64,maxWidth:760,margin:'0 auto'}}>{st.principle}</div>}</div>;
 return <div className="wrap" style={{maxWidth:1500}}><div className="kicker">Optical-illusion lab · prototype</div><h1 className="h-page">Illusions you can adjust</h1>
  <p className="lead">{STUDIES.length} original studies, each labelled as perceptual, geometric, physical or digital. Change the controls and watch the effect strengthen or fade, then reveal the principle. Nothing flashes; motion is off until you press play.</p>
  <div style={{display:'grid',gridTemplateColumns:'250px minmax(0,1fr) 300px',gap:16,alignItems:'start',marginTop:14}} className="ilab">
   <nav aria-label="Studies" className="card"><div className="lst">{STUDIES.map(s=><button key={s.id} aria-pressed={s.id===id} onClick={()=>setId(s.id)}><span>{s.name}</span><small className="note" style={{display:'block'}}>{s.blurb}</small></button>)}</div></nav>
   <div><div className="card" style={{padding:10}}>{st.caution&&<div role="note" className="note" style={{borderLeft:'4px solid #D2652D',padding:'6px 10px',marginBottom:8}}><b>Caution. </b>{st.caution}</div>}{stage}</div>
    <div className="row" style={{gap:8,marginTop:10,flexWrap:'wrap'}}>
     {st.svg&&<button className="btn" aria-pressed={reveal} onClick={()=>setReveal(!reveal)}>{reveal?'Hide the principle':'Reveal the principle'}</button>}
     {st.anim&&<button className="btn ghost" aria-pressed={play} disabled={rm} onClick={()=>setPlay(!play)}>{play?'Pause motion':'Play motion'}</button>}
     <button className="btn ghost" onClick={()=>setVals(o=>({...o,[id]:randomise(st,o[id])}))}>Randomise</button>
     <button className="btn ghost" onClick={()=>setVals(o=>({...o,[id]:defaults(st)}))}>Reset</button>
     <button className="btn ghost" onClick={()=>setFull(true)}>Full screen</button></div>
    {rm&&st.anim&&<div className="note" style={{marginTop:6}}>Your system asks for reduced motion, so this study stays still.</div>}
    <div className="card" style={{marginTop:10}} aria-live="polite"><div className="kicker" style={{margin:0}}>{st.kind}</div><b>{st.name}</b>
     {reveal?<p style={{margin:'6px 0 0'}}>{st.principle}</p>:<p className="note" style={{margin:'6px 0 0'}}>{st.svg?'Press “Reveal the principle” for the explanation.':'The explanation is below the controls.'}</p>}
     {!st.svg&&<p style={{margin:'6px 0 0'}}>{st.principle}</p>}</div></div>
   <aside aria-label="Controls"><div className="card"><div className="kicker" style={{margin:0}}>Controls</div>
    {st.ctl.map(c=>c.t==='range'?<label key={c.k} className="f">{c.l}: <b>{String(v[c.k])}</b><input type="range" min={c.min} max={c.max} step={c.step} value={+v[c.k]} onChange={e=>set(c.k,+e.target.value)}/></label>:c.t==='select'?<label key={c.k} className="f">{c.l}<select className="in" value={String(v[c.k])} onChange={e=>set(c.k,e.target.value)}>{c.o!.map(o=><option key={o}>{o}</option>)}</select></label>:<label key={c.k} className="f">{c.l}<input type="color" value={String(v[c.k])} onChange={e=>set(c.k,e.target.value)}/></label>)}</div>
    {st.svg&&<div className="card" style={{marginTop:10}}><div className="kicker" style={{margin:0}}>Export</div><label className="f">Format<select className="in" value={f} onChange={e=>setF(e.target.value)}><option value="png">PNG (1600×1000)</option><option value="jpeg">JPEG</option><option value="svg">SVG (vector)</option></select></label><button className="btn" style={{width:'100%'}} onClick={doExport}>Export</button>{msg&&<div className="note" role="status">{msg}</div>}<div className="note" style={{marginTop:6}}>Exports show the current controls and, if on, the reveal overlay.</div></div>}
    <div className="card note" style={{marginTop:10}}>All studies are original constructions drawn here, not copied artwork. Effects differ between people and screens; brightness, size and viewing distance change them.</div></aside></div>
  <style>{`@media(max-width:1100px){.ilab{grid-template-columns:1fr!important}}`}</style></div>}
