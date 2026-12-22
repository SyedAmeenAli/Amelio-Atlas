import {ReactNode,useEffect,useRef,useState} from 'react';
import {flushSync} from 'react-dom';
import {acquire,listen,release,tell} from '../lib/tabs';
import {hasFailed,settled} from '../lib/autosave';
import {traceStore} from '../lib/trace';
import {mbStore} from '../lib/moodboard';
// Lets one tab at a time edit a project, so two tabs can never save over each other.
// The other tab shows a calm screen instead of the studio, with a button to move the editing over. Moving saves first.
type S='wait'|'mine'|'busy'|'asking'|'slow'|'refused';
export default function ProjectLock({k,href,children}:{/** which project, e.g. poster:p123. Empty = nothing to protect yet */k?:string;href?:string;children:ReactNode}){
 const[s,setS]=useState<S>(k?'wait':'mine');const ask=useRef<()=>void>(()=>{});const st=useRef(s);st.current=s;
 useEffect(()=>{if(!k)return;
  let dead=false,mine=false,wait:AbortController|null=null,slow=0;
  const open=async()=>{mine=true;clearTimeout(slow);
   await settled();await Promise.all([traceStore.pull(),mbStore.pull()]).catch(()=>{});// start from what the other tab saved last
   if(!dead&&mine)setS('mine')};
  // waits for its turn: also opens by itself when the other tab is closed
  const queue=()=>{wait=new AbortController();void acquire(k,wait.signal).then(ok=>{if(!ok)return;if(dead){void release(k,Promise.resolve());return}void open()})};
  void acquire(k).then(ok=>{if(dead){if(ok)void release(k,settled());return}if(ok)void open();else{setS('busy');queue()}});
  ask.current=()=>{setS('asking');tell('ask',k);clearTimeout(slow);slow=window.setTimeout(()=>{if(!dead&&!mine)setS('slow')},5000)};
  const off=listen(m=>{if(m.k!==k)return;
   if(m.t==='refused'&&st.current==='asking'){clearTimeout(slow);setS('refused')}
   if(m.t!=='ask')return;
   if(!mine){wait?.abort();setTimeout(()=>{if(!dead&&!mine)queue()},1500);return}// a third tab steps back so the one that asked goes first
   void(async()=>{await settled();if(hasFailed()){tell('refused',k);return}if(dead||!mine)return;
    mine=false;flushSync(()=>setS('busy'));await release(k,settled());if(!dead)queue()})()});
  return()=>{dead=true;off();clearTimeout(slow);wait?.abort();if(mine)void release(k,settled())}},[k]);
 if(s==='mine')return <>{children}</>;
 if(s==='wait')return <div className="wrap note" role="status">Opening…</div>;
 return <div className="wrap n9"><section className="rs" aria-labelledby="pl-t"><p className="n9-eye">Open somewhere else</p>
  <h1 id="pl-t" className="n9-h1">This project is open in another tab.</h1>
  <p className="n9-lead">Only one tab can edit it at a time, so the two can’t save over each other. Nothing is lost. When you move it here, the other tab saves first and then steps aside.</p>
  <div className="rs-act"><button className="n9-btn pri" disabled={s==='asking'} aria-busy={s==='asking'} onClick={()=>{if(href&&!location.hash.startsWith(href)){location.hash=href;return}ask.current()}}>{s==='asking'?'Moving it here…':'Edit here instead'}</button><a className="n9-btn" href="#/projects">My Projects</a></div>
  <p className="n9-note" role="status">{s==='slow'?'The other tab is not answering. Close it, and the project opens here by itself.':s==='refused'?'The other tab has a change it could not save, so it kept the project. Go to that tab and choose “Try again” or “Retry” first.':''}</p></section></div>}
