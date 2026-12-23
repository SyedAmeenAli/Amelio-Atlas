import '../shelf.css';
import {useRef,useState} from 'react';import {Part} from './Recovery';import {part} from '../lib/load';
import type {SrcRef,Work} from '../lib/shelf';
import type {Studio} from '../lib/projectsHub';
import {SRC_ROUTE,renderWork,useFresh} from '../lib/sendWork';
import {toast} from '../lib/feedback';
import Icon from './Icons';
const Picker=part(()=>import('./ShelfPicker'));
/** Opens the shared picker. It is loaded only when someone asks for it. */
export default function FromWork({onPick,not,cls='tv-b',label='From my work',title,icon=true,only}:{onPick:(w:Work)=>void|Promise<void>;not?:{studio:Studio;id?:string};cls?:string;label?:string;title?:string;icon?:boolean;only?:string}){
 const[on,set]=useState(false);const btn=useRef<HTMLButtonElement>(null);const close=()=>{set(false);setTimeout(()=>{if(!document.activeElement||document.activeElement===document.body)btn.current?.focus({preventScroll:true})},30)};
 return <><button ref={btn} type="button" className={cls} aria-haspopup="dialog" onClick={()=>set(true)}>{icon&&<Icon n="folder" s={14}/>} {label}</button>{on&&<Part onClose={close} wait={<span className="n9-note" role="status">Opening…</span>}><Picker onPick={onPick} onClose={close} not={not} title={title} only={only}/></Part>}</>}
export const PickerLazy=(p:React.ComponentProps<typeof Picker>)=><Part onClose={p.onClose}><Picker {...p}/></Part>;
export const srcHref=(s:SrcRef)=>(SRC_ROUTE[s.studio]||'#/projects/')+s.id;
export const SrcLink=({s}:{s:SrcRef})=><a href={srcHref(s)}>{s.title||s.studio}</a>;
/** Says where a placed picture came from. When the original has changed since, it offers the new version. It never swaps anything by itself. */
export function FromSource({from,onUpdate}:{from?:SrcRef|null;onUpdate?:(w:Work)=>void|Promise<void>}){const f=useFresh(from);const[busy,setBusy]=useState(false);if(!from)return null;
 const go=async()=>{if(!onUpdate||busy)return;setBusy(true);try{await onUpdate(await renderWork(from.studio,from.id,from.page));toast({msg:`Updated from “${from.title}”`})}catch(e){toast({msg:(e as Error)?.message||'It could not be updated. Your copy is unchanged.',kind:'error'})}setBusy(false)};
 return <div className="sh-from"><p>From {from.studio}: {f==='gone'?<b>{from.title}</b>:<SrcLink s={from}/>}</p>{f==='gone'&&<p>The original is not here any more. This copy stays.</p>}{f==='newer'&&onUpdate&&<><p>The original has changed since.</p><button type="button" className="n9-btn n9-sm" disabled={busy} onClick={()=>void go()}>{busy?'Updating…':'Update from source'}</button></>}</div>}
