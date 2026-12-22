import {keep} from '../lib/ls';
import {useEffect,useRef,useState} from 'react';
import {isHex,nativeOk,normHex,pickNative,sampleAt} from '../lib/eyedrop';
import {ratio} from '../lib/colour';
const KEY='atlas.picked';
const load=():string[]=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}};
let lastField:HTMLInputElement|null=null;
/** Floating eyedropper for every tool page: pick from the screen (where the browser supports it) or from the page's artwork,
 *  keep a short history, check contrast, and apply a colour to the last colour box you clicked. */
export default function EyedropperTray(){
 const[open,setOpen]=useState(false);const[list,setList]=useState<string[]>(load);const[mode,setMode]=useState(false);const[msg,setMsg]=useState('');const[typed,setTyped]=useState('');const[field,setField]=useState('');
 const panel=useRef<HTMLDivElement>(null);
 useEffect(()=>{keep(KEY,list.slice(0,16))},[list]);
 useEffect(()=>{const on=(e:Event)=>{const t=e.target as HTMLElement|null;if(t instanceof HTMLInputElement&&t.type==='color'){lastField=t;const lab=t.getAttribute('aria-label')||t.closest('label')?.textContent?.trim().slice(0,30)||'colour box';setField(lab)}};
  document.addEventListener('focusin',on);document.addEventListener('pointerdown',on,true);return()=>{document.removeEventListener('focusin',on);document.removeEventListener('pointerdown',on,true)}},[]);
 useEffect(()=>{if(!mode)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMode(false);setMsg('Cancelled.')}};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[mode]);
 const add=(hex:string,how:string)=>{const h=normHex(hex);setList(l=>[h,...l.filter(x=>x!==h)].slice(0,16));setMsg(`${h} picked (${how}).`)};
 const screen=async()=>{setMsg('Click anywhere on the screen to pick a colour. Esc cancels.');const h=await pickNative();if(h)add(h,'from the screen');else setMsg('Nothing picked.')};
 const onOverlay=async(e:React.MouseEvent)=>{const x=e.clientX,y=e.clientY;setMode(false);await new Promise(r=>setTimeout(r,0));const s=await sampleAt(x,y);if(s)add(s.hex,s.source);else setMsg('There was nothing to sample there.')};
 const apply=(hex:string)=>{const el=lastField;if(!el||!document.contains(el)){setMsg('Click a colour box in the tool first, then press Apply.');return}
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(el,hex.toLowerCase());el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));setMsg(`${hex} applied to “${field||'the colour box'}”.`)};
 const copy=async(hex:string)=>{try{await navigator.clipboard.writeText(hex);setMsg(hex+' copied.')}catch{setMsg('Copy is blocked in this browser; select the hex text instead.')}};
 const grade=(a:number)=>a>=7?'AAA':a>=4.5?'AA':a>=3?'large text only':'fails';
 return <div data-eyedrop-ui style={{position:'fixed',right:16,bottom:16,zIndex:60,display:'flex',flexDirection:'column',alignItems:'flex-end'}}>
  {mode&&<div data-eyedrop-ui onClick={onOverlay} role="button" aria-label="Click to sample a colour" style={{position:'fixed',inset:0,cursor:'crosshair',zIndex:9998,background:'rgba(36,72,200,.06)'}}><div style={{position:'fixed',top:12,left:'50%',transform:'translateX(-50%)',background:'var(--ink,#191817)',color:'#fff',padding:'6px 12px',borderRadius:8,font:'600 13px var(--sans,system-ui)'}}>Click the colour you want. Esc cancels.</div></div>}
  {open&&<div ref={panel} className="card" role="group" aria-label="Eyedropper" style={{width:300,marginBottom:8,display:'grid',gap:8,boxShadow:'0 10px 30px rgba(0,0,0,.25)'}}>
   <b>Eyedropper</b>
   <div className="row" style={{gap:6}}>
    <button className="chip" onClick={screen} disabled={!nativeOk()} title={nativeOk()?'Pick any colour on your screen':'This browser has no screen eyedropper; use the page picker'}>From screen</button>
    <button className="chip" aria-pressed={mode} onClick={()=>{setMode(true);setMsg('')}} title="Click the artwork, image or page colour you want">From the page</button></div>
   {!nativeOk()&&<div className="note" style={{margin:0}}>Screen picking needs Chrome or Edge. “From the page” works here: it reads canvas and image pixels, drawn artwork, and page colours.</div>}
   <form className="row" style={{gap:6}} onSubmit={e=>{e.preventDefault();if(isHex(typed)){add(typed,'typed');setTyped('')}else setMsg('Type a hex like #2448C8.')}}><input className="in" style={{flex:1,padding:'5px 8px'}} aria-label="Type a hex colour" placeholder="#2448C8" value={typed} onChange={e=>setTyped(e.target.value)}/><button className="chip">Add</button></form>
   <div className="note" style={{margin:0}}>Apply sends a colour to: <b>{field||'none yet (click a colour box in the tool first)'}</b></div>
   <div style={{display:'grid',gap:6,maxHeight:260,overflow:'auto'}} role="list" aria-label="Picked colours">{list.map(h=>{const w=ratio(h,'#FFFFFF'),k=ratio(h,'#000000');return <div key={h} role="listitem" className="row" style={{gap:6,alignItems:'center'}}>
     <span aria-hidden style={{width:26,height:26,borderRadius:6,background:h,border:'1px solid var(--bd)',flex:'none'}}/><code style={{minWidth:64}}>{h}</code>
     <span className="note" style={{margin:0,flex:1,fontSize:12}}>white {w.toFixed(1)} {grade(w)} · black {k.toFixed(1)} {grade(k)}</span>
     <button className="chip" style={{padding:'2px 8px'}} onClick={()=>apply(h)} aria-label={`Apply ${h}`}>Apply</button><button className="chip" style={{padding:'2px 8px'}} onClick={()=>copy(h)} aria-label={`Copy ${h}`}>Copy</button></div>})}
    {!list.length&&<div className="note" style={{margin:0}}>No colours picked yet.</div>}</div>
   {list.length>0&&<button className="chip" onClick={()=>{setList([]);setMsg('Cleared.')}}>Clear list</button>}
   <div className="note" role="status" style={{margin:0,minHeight:16}}>{msg}</div></div>}
  <button className="btn" aria-expanded={open} onClick={()=>setOpen(o=>!o)} style={{boxShadow:'0 6px 20px rgba(0,0,0,.25)'}}>◉ Eyedropper</button></div>}
