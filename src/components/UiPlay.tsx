import {useEffect,useMemo,useRef,useState} from 'react';
import type {Theme} from '../lib/uiKit';
import type {Cmp,FrameD} from '../lib/uiProjects';
import {htmlFor} from '../lib/uiRender';
import {vpDims} from './UiThumb';
type P={frames:FrameD[];comps:Cmp[];theme:Theme;from:number;empty:boolean;onClose:()=>void};
/** Plays the prototype: clicking a linked block moves to its screen with the transition chosen on that block. */
export default function UiPlay({frames,comps,theme,from,empty,onClose}:P){
 const[cur,setCur]=useState(from);const[stack,setStack]=useState<number[]>([]);const[anim,setAnim]=useState<{k:string;n:number}>({k:'none',n:0});const[note,setNote]=useState('');
 const fr=useRef(frames);fr.current=frames;const st=useRef({cur,stack});st.current={cur,stack};
 const f=frames.find(q=>q.id===cur)||frames[0];const d=vpDims(f.vp,f.cw,f.ch);
 const[vw,setVw]=useState({w:innerWidth,h:innerHeight});useEffect(()=>{const r=()=>setVw({w:innerWidth,h:innerHeight});window.addEventListener('resize',r);return()=>window.removeEventListener('resize',r)},[]);
 const k=Math.min(1,(vw.h-170)/d.h,(vw.w-48)/d.w);
 const src=useMemo(()=>htmlFor(f.blocks,comps,theme,f.al,empty),[f,comps,theme,empty]);
 const links=f.blocks.filter(b=>b.go&&frames.some(t=>t.id===b.go)).length;
 const go=(id:number,tx:string)=>{setStack(s=>[...s,st.current.cur]);setCur(id);setAnim(a=>({k:tx||'none',n:a.n+1}));setNote('')};
 const back=()=>{const s=st.current.stack;if(!s.length)return;setCur(s[s.length-1]);setStack(s.slice(0,-1));setAnim(a=>({k:'fade',n:a.n+1}));setNote('')};
 const restart=()=>{setCur(from);setStack([]);setAnim(a=>({k:'fade',n:a.n+1}));setNote('')};
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[onClose]);
 const onLoad=(e:React.SyntheticEvent<HTMLIFrameElement>)=>{const doc=e.currentTarget.contentDocument;if(!doc)return;doc.addEventListener('click',ev=>{ev.preventDefault();const el=(ev.target as Element).closest('.blk') as HTMLElement|null;const cf=fr.current.find(q=>q.id===st.current.cur);const b=el&&cf?.blocks.find(q=>q.id===+(el.dataset.bid||0));if(b?.go&&fr.current.some(q=>q.id===b.go))go(b.go,b.tx||'none');else setNote(b?.go?'That link points to a screen that no longer exists.':'Nothing happens here: this block has no link.')})};
 return <div className="uis-play" role="dialog" aria-modal="true" aria-label="Prototype preview">
  <div className="uis-ph"><b>Preview</b><span className="mono">{f.name} · {d.w}×{d.h}</span><span className="sp"/><button className="tv-b sm" disabled={!stack.length} onClick={back}>← Back</button><button className="tv-b sm" onClick={restart}>Restart</button><button className="tv-b sm pri" onClick={onClose}>Close preview</button></div>
  <div className="uis-pb"><div className={'uis-dev'+(d.w<500?' ph':'')} style={{width:d.w*k,height:d.h*k}}>
   <iframe key={cur+'-'+anim.n} className={'uis-pf a-'+anim.k} title={'Preview of '+f.name} sandbox="allow-same-origin" srcDoc={src} onLoad={onLoad} style={{width:d.w,height:d.h,transform:`scale(${k})`}}/></div></div>
  <p className="uis-pn" role="status">{note||(links?`${links} linked block${links===1?'':'s'} on this screen. Click one to follow it.`:frames.length>1?'Dead end: this screen has no links out. Use Back, or link a block in Prototype mode.':'This project has one screen. Add another and link a block to it.')}</p></div>}
