// "Show someone": one thing at a time on the whole screen, with a few words. Arrow keys, swipe or the buttons move on; Escape closes.
import {useEffect,useRef,useState} from 'react';import type {ReactNode} from 'react';import {createPortal} from 'react-dom';
import '../library.css';
import Icon from './Icons';
export type Slide={key:string;title:string;line:string;more?:string;view:(big:boolean)=>ReactNode};
export default function Show({slides,start=0,onClose,label}:{slides:Slide[];start?:number;onClose:()=>void;label:string}){
 const[i,setI]=useState(Math.min(start,slides.length-1));const box=useRef<HTMLDivElement>(null);const x0=useRef<number|null>(null);const go=(d:number)=>setI(n=>Math.max(0,Math.min(slides.length-1,n+d)));
 useEffect(()=>{const back=document.activeElement as HTMLElement|null;box.current?.focus();const o=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=o;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});back?.focus?.()}},[]);
 const key=(e:React.KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();onClose()}else if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();go(1)}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();go(-1)}
  else if(e.key==='Tab'&&box.current){const f=[...box.current.querySelectorAll<HTMLElement>('button:not(:disabled)')];if(!f.length)return;const a=document.activeElement;if(e.shiftKey&&(a===f[0]||a===box.current)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}}};
 const s=slides[i];if(!s)return null;
 return createPortal(<div className="lb-show" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={box} onKeyDown={key} onPointerDown={e=>{x0.current=e.clientX}} onPointerUp={e=>{const d=e.clientX-(x0.current??e.clientX);x0.current=null;if(Math.abs(d)>60)go(d<0?1:-1)}}>
  <div className="lb-show-top"><b>{label}</b><span aria-live="polite">{i+1} of {slides.length}</span><button type="button" onClick={()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else box.current?.requestFullscreen?.().catch(()=>{})}}>Full screen</button><button type="button" onClick={onClose}><Icon n="close" s={16}/>Close</button></div>
  <div className="lb-show-pic" key={s.key}>{s.view(true)}</div>
  <div className="lb-show-txt"><button type="button" onClick={()=>go(-1)} disabled={!i} aria-label="Previous"><Icon n="left" s={22}/></button><div><h2>{s.title}</h2><p>{s.line}</p>{s.more&&<p className="q">{s.more}</p>}</div><button type="button" onClick={()=>go(1)} disabled={i===slides.length-1} aria-label="Next"><Icon n="right" s={22}/></button></div></div>,document.body)}
