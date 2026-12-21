import {useMemo,useRef,useState} from 'react';
import {Curves,Hist,ID,Pt,curveLut,isIdentityCurve} from '../lib/curves';
const COL:Record<string,string>={m:'#191817',r:'#C8321E',g:'#2E8B3F',b:'#2448C8'};
const NAME:Record<string,string>={m:'All colours',r:'Red',g:'Green',b:'Blue'};
export default function CurveEditor({cur,set,hist}:{cur:Curves;set:(c:Curves)=>void;hist:Hist}){
 const[ch,setCh]=useState<'m'|'r'|'g'|'b'>('m');const[sel,setSel]=useState(-1);const svg=useRef<SVGSVGElement>(null);const drag=useRef(-1);
 const pts:Pt[]=cur[ch]&&cur[ch].length>=2?cur[ch]:ID;const live=useRef<{p:Pt[];c:Curves}>({p:pts,c:cur});live.current={p:pts,c:cur};
 const put=(p:Pt[])=>{live.current={p,c:live.current.c};const n={...live.current.c};if(isIdentityCurve(p))delete n[ch];else n[ch]=p;set(n)};
 const xy=(e:{clientX:number;clientY:number}):Pt=>{const r=svg.current!.getBoundingClientRect();return[Math.round(Math.min(255,Math.max(0,(e.clientX-r.left)/r.width*255))),Math.round(Math.min(255,Math.max(0,255-(e.clientY-r.top)/r.height*255)))]};
 const move=(i:number,q:Pt)=>{const pts=live.current.p;const p=pts.map(a=>[...a] as Pt);const last=p.length-1;if(i===0||i===last)p[i]=[p[i][0],q[1]];else p[i]=[Math.min(p[i+1][0]-1,Math.max(p[i-1][0]+1,q[0])),q[1]];put(p)};
 const down=(e:React.PointerEvent)=>{e.preventDefault();const pts=live.current.p;const q=xy(e);let near=-1,best=14;pts.forEach((a,i)=>{const d=Math.hypot(a[0]-q[0],a[1]-q[1]);if(d<best){best=d;near=i}});
  try{svg.current!.setPointerCapture(e.pointerId)}catch{}
  if(near>=0){drag.current=near;setSel(near);return}
  const p=[...pts.map(a=>[...a] as Pt),q].sort((a,b)=>a[0]-b[0]);const i=p.findIndex(a=>a===p.find(z=>z[0]===q[0]&&z[1]===q[1]));
  if(p.some((a,k)=>k!==i&&a[0]===q[0]))return;put(p);drag.current=i;setSel(i)};
 const mv=(e:React.PointerEvent)=>{if(drag.current>=0)move(drag.current,xy(e))};
 const up=()=>{drag.current=-1};
 const del=(i:number)=>{const pts=live.current.p;if(i===0||i===pts.length-1)return;put(pts.filter((_,k)=>k!==i));setSel(-1)};
 const key=(e:React.KeyboardEvent,i:number)=>{const pts=live.current.p;const s=e.shiftKey?10:1;const a=pts[i];let q:Pt|null=null;
  if(e.key==='ArrowUp')q=[a[0],a[1]+s];else if(e.key==='ArrowDown')q=[a[0],a[1]-s];else if(e.key==='ArrowLeft')q=[a[0]-s,a[1]];else if(e.key==='ArrowRight')q=[a[0]+s,a[1]];
  else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();del(i);return}
  if(q){e.preventDefault();move(i,[Math.min(255,Math.max(0,q[0])),Math.min(255,Math.max(0,q[1]))])}};
 const lut=useMemo(()=>curveLut(pts),[pts]);
 const h=ch==='m'?hist.l:hist[ch];const mx=Math.max(1,...h);
 const path='M'+Array.from(lut,(y,x)=>`${x} ${255-y}`).join(' L');
 const hp='M0 255 '+h.map((v,i)=>`L${i} ${255-Math.sqrt(v/mx)*255*.8}`).join(' ')+' L255 255Z';
 return <div style={{display:'grid',gap:6}}>
  <div className="row" role="group" aria-label="Curve channel">{(['m','r','g','b'] as const).map(k=><button key={k} className={'chip'+(ch===k?' on':'')} aria-pressed={ch===k} onClick={()=>{setCh(k);setSel(-1)}}>{NAME[k]}{!isIdentityCurve(cur[k])?' •':''}</button>)}</div>
  <svg ref={svg} viewBox="-6 -6 267 267" width="100%" style={{maxWidth:280,touchAction:'none',background:'#fff',border:'1px solid var(--bd)',borderRadius:8,cursor:'crosshair',userSelect:'none'}} onPointerDown={down} onPointerMove={mv} onPointerUp={up} onPointerCancel={up} role="group" aria-label={'Curve editor, '+NAME[ch]+'. Click to add a point, drag to move, double-click a point to remove it.'}>
   <path d={hp} fill={COL[ch]} opacity={.14}/>
   {[64,128,192].map(v=><g key={v} stroke="#0002" strokeWidth={1}><line x1={v} y1={0} x2={v} y2={255}/><line x1={0} y1={v} x2={255} y2={v}/></g>)}
   <line x1={0} y1={255} x2={255} y2={0} stroke="#0003" strokeDasharray="4 4"/>
   <path d={path} fill="none" stroke={COL[ch]} strokeWidth={2}/>
   {pts.map((p,i)=><circle key={i} cx={p[0]} cy={255-p[1]} r={sel===i?6:5} fill={sel===i?COL[ch]:'#fff'} stroke={COL[ch]} strokeWidth={2} tabIndex={0} role="slider" aria-label={`Point ${i+1} of ${pts.length}: input ${p[0]}, output ${p[1]}`} aria-valuenow={p[1]} aria-valuemin={0} aria-valuemax={255} onFocus={()=>setSel(i)} onKeyDown={e=>key(e,i)} onDoubleClick={()=>del(i)} style={{outline:'none'}}/>)}
  </svg>
  <p className="hint" style={{margin:0}}>Left = shadows, right = highlights; up brightens. Click to add a point, drag to move, double-click (or Delete) to remove, arrow keys nudge a focused point (Shift = bigger steps). {sel>=0&&pts[sel]?`Point ${sel+1}: in ${pts[sel][0]}, out ${pts[sel][1]}.`:''}</p>
 </div>}
