import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {connectUnsplash,loadKeys,saveKeys,unsplashState,waitText} from '../lib/openSources';
import '../nine.css';
// One window to connect Unsplash, opened from the Gallery and from the Open Source Finder.
// The key is tried before it is kept. It stays in this browser: it is not in the code, not in backups, and only Unsplash ever receives it.
const NEW='https://unsplash.com/oauth/applications';
/** One line about the connection, in plain words. */
export function unsplashLine(){const s=unsplashState();if(!s.on)return'Not connected';if(s.bad)return'Unsplash did not accept the key';if(s.until)return`This hour’s free searches are used up. Back in ${waitText(s.until)}`;return s.left===null?'Connected':`Connected · about ${s.left} searches left this hour`}
export default function UnsplashConnect({onClose,onDone}:{onClose:()=>void;onDone:(on:boolean)=>void}){
 const[v,setV]=useState('');const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const[on,setOn]=useState(()=>unsplashState().on&&!unsplashState().bad);const[see,setSee]=useState(false);const box=useRef<HTMLDivElement>(null);const inp=useRef<HTMLInputElement>(null);
 useEffect(()=>{const back=document.activeElement as HTMLElement|null;(inp.current||box.current?.querySelector('button'))?.focus();return()=>{if(back&&document.contains(back))back.focus({preventScroll:true})}},[]);
 const key=(e:React.KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();onClose()}
  if(e.key==='Tab'&&box.current){const f=[...box.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input')];const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}};
 const go=async(e:React.FormEvent)=>{e.preventDefault();if(busy)return;setBusy(true);setErr('');try{await connectUnsplash(v);setV('');setOn(true);onDone(true)}catch(x){setErr((x as Error).message);inp.current?.focus()}finally{setBusy(false)}};
 return createPortal(<div className="n9 un-wrap" onKeyDown={key} onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className="un-dlg" role="dialog" aria-modal="true" aria-labelledby="un-t" ref={box}>
  <h2 id="un-t">{on?'Unsplash is connected':'Connect Unsplash'}</h2>
  {on?<><p>Unsplash photos now join your searches in the Gallery and the Open Source Finder.</p><p className="un-now" role="status">{unsplashLine()}</p><p className="n9-note">Unsplash allows 50 requests an hour on a free key. When they are used up, the other collections carry on by themselves. AMELIO keeps about half for your searches.</p>
   <div className="un-row"><button className="n9-btn pri" onClick={onClose}>Done</button><button className="n9-btn" onClick={()=>{saveKeys({...loadKeys(),unsplash:undefined});setOn(false);onDone(false)}}>Disconnect</button></div></>
  :<><p>Adds millions of modern photos to your searches. It is free and takes about three minutes, once in each browser you use.</p>
   <ol><li><a className="n9-link" href={NEW} target="_blank" rel="noreferrer noopener">Open Unsplash developers</a> and sign in, or make a free account.</li><li>Press <b>New Application</b>, accept the rules and give it a name, for example “My atlas”.</li><li>On the page of that application, find <b>Keys</b> and copy the <b>Access Key</b>. Leave the Secret Key alone.</li><li>Paste it here.</li></ol>
   <form onSubmit={go}><label className="n9-field" data-nohint="1">Access Key<input ref={inp} className="n9-in" type={see?'text':'password'} name="unsplash-access" autoComplete="off" spellCheck={false} data-1p-ignore data-lpignore="true" value={v} onChange={e=>{setV(e.target.value);setErr('')}} aria-invalid={!!err} aria-describedby="un-e"/></label>
    <p id="un-e" className="un-err" role="alert">{err}</p>
    <div className="un-row"><button className="n9-btn pri" type="submit" disabled={busy||!v.trim()}>{busy?'Checking…':'Connect'}</button><button className="n9-btn" type="button" aria-pressed={see} onClick={()=>setSee(s=>!s)}>{see?'Hide key':'Show key'}</button><button className="n9-btn" type="button" onClick={onClose}>Not now</button></div></form>
   <p className="n9-note">The key stays in this browser and is sent only to Unsplash. Never post it anywhere public. It is not part of your backups, so on another browser or phone you paste it again.</p></>}
 </div></div>,document.body)}
