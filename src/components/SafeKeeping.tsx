import {useCallback,useEffect,useState} from 'react';
import {confirmDialog,toast} from '../lib/feedback';
import {download} from '../lib/io';
import {LAST,dropOldCopies,makeBackup,oldCopies,openBackup} from '../lib/backup';
import {keep,read} from '../lib/ls';
import Icon from './Icons';
// My Projects: one place to back everything up, bring it back, and see how safe this browser's copy is.
const mb=(n:number)=>n<104858?Math.max(1,Math.round(n/1024))+' KB':n<1048576*1000?(n/1048576).toFixed(1)+' MB':(n/1073741824).toFixed(n<9.5*1073741824?1:0)+' GB';
const day=(t:number)=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const s=(n:number,w:string)=>n+' '+w+(n===1?'':'s');
export default function SafeKeeping({tick,onDone}:{/** changes when the project list changes */tick:unknown;onDone:()=>void}){
 const[last,setLast]=useState(()=>+(read(LAST)||0));const[used,setUsed]=useState('');const[safe,setSafe]=useState<boolean|null>(null);const[busy,setBusy]=useState('');const[err,setErr]=useState('');const[old,setOld]=useState(0);
 const look=useCallback(()=>{navigator.storage?.estimate?.().then(e=>{if(e.usage!=null)setUsed(mb(e.usage)+(e.quota?' of about '+mb(e.quota):''))}).catch(()=>{});navigator.storage?.persisted?.().then(setSafe).catch(()=>{});oldCopies().then(o=>setOld(o.bytes)).catch(()=>{})},[]);
 useEffect(look,[look,tick]);
 const protect=async(quiet=false)=>{const ok=await navigator.storage?.persist?.().catch(()=>false);setSafe(!!ok);if(!quiet)toast(ok?{msg:'Protected. This browser will not clear your work by itself when space runs low.'}:{msg:'The browser said no for now. Browsers usually agree once you have used or bookmarked the site more. A backup is the safer choice.',ms:9000})};
 const back=async()=>{if(busy)return;setErr('');setBusy('Collecting your work…');try{const b=await makeBackup((i,n)=>{if(i%5===0)setBusy(`Packing file ${i+1} of ${n}…`)});download(b.name,b.blob);const now=Date.now();keep(LAST,String(now));setLast(now);toast({msg:`Backup ready: ${s(b.projects,'project')} and ${s(b.files,'file')}. Check your Downloads folder, then keep a copy outside this computer.`,ms:9000});void protect(true)}
  catch(e){const m=String((e as Error)?.message||'');setErr(/backup file can hold/.test(m)?m:'We couldn’t make the backup. Your work is unchanged. Try again.')}setBusy('')};
 const restore=async(e:React.ChangeEvent<HTMLInputElement>)=>{const f=e.target.files?.[0];e.target.value='';if(!f||busy)return;setErr('');setBusy('Checking the backup…');
  try{const o=await openBackup(f,(i,n)=>{if(i%5===0)setBusy(`Checking file ${i+1} of ${n}…`)});const p=o.plan;const some=p.add+p.copy+p.saved>0;const kept=p.kept.length?` Not restored, because only one can exist and yours is different: ${p.kept.join(', ')}.`:'';
   if(!some){toast({msg:'Everything in this backup is already here, so there was nothing to add.'+kept,ms:9000});setBusy('');return}
   setBusy('');
   await confirmDialog({title:`Restore the backup from ${day(p.at)}?`,confirmLabel:'Restore',
    body:<><p style={{margin:0}}>Nothing you have now is replaced or removed. This adds:</p><ul className="sv-plan">
     {p.add>0&&<li><b>{p.add}</b> {p.add===1?'project':'projects'} not in this browser</li>}{p.copy>0&&<li><b>{p.copy}</b> as {p.copy===1?'a separate copy':'separate copies'}, named “(from backup)”, because the version here is different</li>}{p.saved>0&&<li><b>{p.saved}</b> saved {p.saved===1?'item':'items'}</li>}{p.skip>0&&<li className="n9-note">{p.skip} already here and the same: skipped</li>}</ul>
     {kept&&<p className="n9-note" style={{margin:'8px 0 0'}}>{kept}</p>}</>,
    onConfirm:async()=>{const r=await o.apply();onDone();toast({msg:`Restored ${s(r.add+r.copy,'project')} and ${s(r.saved,'saved item')}.`,ms:7000})},
    failMsg:'It did not fit in this browser’s storage, so nothing was changed. Free up some space, then try again.'})}
  catch(x){setErr(String((x as Error)?.message||'That file could not be read.'))}setBusy('');look()};
 const drop=()=>confirmDialog({title:'Remove the older copy?',body:'Your Logo, Trace, Moodboard and Collections work now lives in larger storage. This removes only the leftover older copy. Make a backup first if you are unsure. It cannot be undone.',confirmLabel:'Remove older copy',danger:true,onConfirm:async()=>{await dropOldCopies();look();toast({msg:'Older copy removed. Your projects are unchanged.'})},failMsg:'We couldn’t remove it. Nothing was changed.'});
 return <section className="sk" aria-labelledby="sk-t"><div className="sk-h"><h2 id="sk-t">Keep your work safe</h2><p className="n9-note">One file with every project, uploaded picture and saved item. It is also how you move your work to another browser or computer. Private image-service keys are left out.</p></div>
  <dl className="sk-f"><div><dt>Last backup</dt><dd>{last?day(last):'Never'}</dd></div><div><dt>Space used</dt><dd>{used||'Unknown'}</dd></div><div><dt>Protected by browser</dt><dd>{safe?'Yes':'Not yet'}{safe===false&&!!navigator.storage?.persist&&<button className="sk-l" onClick={()=>void protect()}>Ask the browser</button>}</dd></div></dl>
  <div className="sk-a"><button className="n9-btn pri" disabled={!!busy} aria-busy={!!busy} onClick={back}><Icon n="download" s={14}/> Back up everything</button><label className="n9-btn pj-imp" aria-disabled={!!busy}><Icon n="undo" s={14}/> Restore<input type="file" accept=".zip,application/zip" aria-label="Restore from a backup file" disabled={!!busy} onChange={restore}/></label></div>
  <p className="n9-note sk-s" role="status">{busy}</p>{err&&<div className="n9-err" role="alert">{err}</div>}
  {old>0&&<p className="n9-note sk-o">An older copy of your Logo, Trace, Moodboard and Collections work ({mb(old)}) is still kept as a safety net. <button className="sk-l" onClick={drop}>Remove older copy</button></p>}</section>}
