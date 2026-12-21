import {ReactNode,useEffect,useRef,useState} from 'react';
import Icon from '../components/Icons';
// ONE toast + ONE dialog for the whole app. No browser alert/confirm/prompt anywhere.
// toast({msg, action:{label,run}}) shows a small non-blocking message at the bottom edge and announces it to screen readers.
// confirmDialog({...}) opens an AMELIO-styled dialog and resolves true (confirmed) or false (cancelled / Escape).
export type ToastOpts={msg:string;kind?:'ok'|'info'|'error';action?:{label:string;run:()=>void};ms?:number};
export type ConfirmOpts={title:string;body?:ReactNode;confirmLabel:string;cancelLabel?:string;danger?:boolean;
 /** Runs when the user confirms. If it throws, the dialog stays open and shows `failMsg` with a retry. */
 onConfirm?:()=>Promise<void>|void;failMsg?:string;extra?:{label:string;run:()=>Promise<void>|void}};
const bus=new EventTarget();
export const toast=(o:ToastOpts|string)=>bus.dispatchEvent(new CustomEvent('toast',{detail:typeof o==='string'?{msg:o}:o}));
export const confirmDialog=(o:ConfirmOpts)=>new Promise<boolean>(res=>bus.dispatchEvent(new CustomEvent('dlg',{detail:{o,res}})));
type T=ToastOpts&{id:number};
let n=0;
const FOCUSABLE='button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
function Dialog({o,done}:{o:ConfirmOpts;done:(v:boolean)=>void}){
 const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const box=useRef<HTMLDivElement>(null);const cancel=useRef<HTMLButtonElement>(null);const prev=useRef<Element|null>(null);
 useEffect(()=>{prev.current=document.activeElement;cancel.current?.focus();return()=>{(prev.current as HTMLElement|null)?.focus?.()}},[]);
 const key=(e:React.KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();if(!busy)done(false)}
  if(e.key==='Tab'){const f=[...box.current!.querySelectorAll<HTMLElement>(FOCUSABLE)];if(!f.length)return;const a=document.activeElement;if(e.shiftKey&&a===f[0]){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}}};
 const go=async()=>{if(busy)return;setBusy(true);setErr('');try{await o.onConfirm?.();done(true)}catch{setErr(o.failMsg||'We couldn’t finish that. Nothing was changed. Try again.');setBusy(false)}};
 return <div className="fb-scrim" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)done(false)}}>
  <div className="fb-dlg" ref={box} role="alertdialog" aria-modal="true" aria-labelledby="fb-t" aria-describedby="fb-b" onKeyDown={key}>
   <h2 id="fb-t">{o.title}</h2>
   {o.body&&<div id="fb-b" className="fb-body">{o.body}</div>}
   {err&&<p className="fb-err" role="alert">{err}</p>}
   <div className="fb-act">
    {o.extra&&<button className="n9-btn" disabled={busy} onClick={async()=>{setBusy(true);try{await o.extra!.run();done(true)}catch{setErr(o.failMsg||'We couldn’t finish that. Your work is still here.');setBusy(false)}}}>{o.extra.label}</button>}
    <button ref={cancel} className="n9-btn" disabled={busy} onClick={()=>done(false)}>{o.cancelLabel||'Cancel'}</button>
    <button className={'n9-btn '+(o.danger?'danger':'pri')} disabled={busy} aria-busy={busy} onClick={go}>{busy?'Working…':err?'Try again':o.confirmLabel}</button>
   </div></div></div>}
export function FeedbackHost(){
 const[ts,setTs]=useState<T[]>([]);const[dl,setDl]=useState<{o:ConfirmOpts;res:(v:boolean)=>void}|null>(null);const timers=useRef<Record<number,number>>({});
 const drop=(id:number)=>{clearTimeout(timers.current[id]);setTs(a=>a.filter(t=>t.id!==id))};
 // keeps Tab inside an open side panel (the n9 drawers), so keyboard focus never slips behind it
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key!=='Tab'||document.querySelector('.fb-dlg'))return;const d=document.querySelector<HTMLElement>('.n9-drawer[role=dialog]');if(!d)return;const f=[...d.querySelectorAll<HTMLElement>(FOCUSABLE)];if(!f.length)return;const a=document.activeElement;const inside=d.contains(a);if(!inside){e.preventDefault();f[0].focus()}else if(e.shiftKey&&a===f[0]){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}};window.addEventListener('keydown',k,true);return()=>window.removeEventListener('keydown',k,true)},[]);
 useEffect(()=>{
  const t=(e:Event)=>{const d=(e as CustomEvent<ToastOpts>).detail;const id=++n;setTs(a=>[...a.slice(-1),{...d,id}]);timers.current[id]=window.setTimeout(()=>drop(id),d.ms??(d.action?7000:4200))};
  const d=(e:Event)=>setDl((e as CustomEvent).detail);
  bus.addEventListener('toast',t);bus.addEventListener('dlg',d);return()=>{bus.removeEventListener('toast',t);bus.removeEventListener('dlg',d)}},[]);
 return <>
  <div className="fb-toasts" role="status" aria-live="polite" aria-atomic="false">{ts.map(t=><div key={t.id} className={'fb-toast '+(t.kind||'ok')}>
   <span className="fb-ic" aria-hidden><Icon n={t.kind==='error'?'close':'check'} s={16}/></span><span className="fb-msg">{t.msg}</span>
   {t.action&&<button className="fb-undo" onClick={()=>{drop(t.id);t.action!.run()}}>{t.action.label}</button>}
   <button className="fb-x" aria-label="Dismiss" onClick={()=>drop(t.id)}><Icon n="close" s={14}/></button></div>)}</div>
  {dl&&<Dialog o={dl.o} done={v=>{dl.res(v);setDl(null)}}/>}</>}
