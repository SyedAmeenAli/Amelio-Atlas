import {keep} from '../lib/ls';
import {useEffect,useState} from 'react';
const KEY='atlas.tour';
const STEPS:{sel:string;title:string;text:string}[]=[
 {sel:'.sbtn',title:'Search everything',text:'Press Ctrl K (or click here) and type a word: a tool, a font, an effect, a rule. Results are grouped by type.'},
 {sel:'.rail',title:'Four areas',text:'Learn (book, tasks, glossary), Discover (endless gallery), Create (the tools) and Projects (saved work). Open Start here for a full guide.'},
 {sel:'a.nl[href="#/start"]',title:'Start here',text:'What each tool does, what it makes and the words you will meet. Come back any time.'},
 {sel:'.seg',title:'Light or dark',text:'Switch the look. Auto follows your device.'},
 {sel:'#main',title:'Every tool starts with examples',text:'Pick an example or a blank page. In a tool, Simple mode shows the essentials; Advanced shows everything. A small ? explains a control.'}];
export const startTour=()=>window.dispatchEvent(new Event('atlas:tour'));
export default function Tour(){
 const[i,setI]=useState<number|null>(null);
 useEffect(()=>{const go=()=>setI(0);window.addEventListener('atlas:tour',go);
  if(!localStorage.getItem(KEY)&&location.hash.replace('#','').split('?')[0].replace(/\/$/,'')==='' )setTimeout(()=>setI(0),1200);
  return()=>window.removeEventListener('atlas:tour',go)},[]);
 useEffect(()=>{document.querySelectorAll('.tour-on').forEach(e=>e.classList.remove('tour-on'));if(i===null)return;
  const el=document.querySelector(STEPS[i].sel);el?.classList.add('tour-on');el?.scrollIntoView({block:'nearest'});
  const k=(e:KeyboardEvent)=>{if(e.key==='Escape')end()};window.addEventListener('keydown',k);
  return()=>{window.removeEventListener('keydown',k);el?.classList.remove('tour-on')}},[i]);
 const end=()=>{keep(KEY,'done');setI(null)};
 if(i===null)return null;const s=STEPS[i];const last=i===STEPS.length-1;
 return <div className="tourcard" role="dialog" aria-label="Quick tour" aria-live="polite"><div className="note" style={{margin:0}}>Quick tour · {i+1} of {STEPS.length}</div><b>{s.title}</b><p>{s.text}</p>
  <div className="row" style={{gap:8}}><button className="btn" onClick={()=>last?end():setI(i+1)}>{last?'Done':'Next'}</button>{i>0&&<button className="chip" onClick={()=>setI(i-1)}>Back</button>}<button className="chip" onClick={end}>Skip tour</button></div></div>}
