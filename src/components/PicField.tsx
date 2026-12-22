import '../shelf.css';
import {useRef,useState} from 'react';
import {Work,blobUrl} from '../lib/shelf';
import type {Studio} from '../lib/projectsHub';
import {forDesign,parseRef,workFromFile} from '../lib/sendWork';
import FromWork,{FromSource} from './FromWork';
/** A picture inside a UI / UX block: from your work or from a file, with a way back to the placeholder. Pictures are reduced to 1800 px. */
export default function PicField({label,value,from,onSet,not}:{label:string;value:unknown;from:unknown;onSet:(src:string,from:string,name:string)=>void;not?:{studio:Studio;id?:string}}){
 const[err,setErr]=useState('');const file=useRef<HTMLInputElement>(null);const now=useRef(onSet);now.current=onSet;const has=typeof value==='string'&&value.startsWith('data:image/');
 const put=async(w:Work)=>{const p=await forDesign(w,1800);setErr('');now.current(await blobUrl(p.blob),w.source?JSON.stringify(w.source):'',w.name)};
 return <div className="f" role="group" aria-label={label}>{label}<div className="sh-pic">{has&&<span className="sh-th"><img src={value as string} alt=""/></span>}<div>
  <FromWork cls="tv-b sm" icon={false} label={has?'Replace from my work':'From my work'} onPick={put} not={not}/><button type="button" className="tv-b sm" onClick={()=>file.current?.click()}>Upload</button>{has&&<button type="button" className="tv-b sm" onClick={()=>onSet('','','')}>Remove</button>}
  <input ref={file} type="file" hidden accept="image/svg+xml,image/png,image/jpeg,image/webp,image/gif" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)workFromFile(f).then(put).catch(x=>setErr((x as Error).message))}}/></div></div>
  {has&&<FromSource from={parseRef(from)} onUpdate={put}/>}{err&&<p className="n9-err" role="alert">{err}</p>}</div>}
