import {ReactNode,useEffect,useId,useState} from 'react';
// Small shared parts for the lesson experiments. Everything is a normal HTML control, so keyboard and screen readers work without extra code.
export function useRM(){const q='(prefers-reduced-motion: reduce)';const has=typeof matchMedia==='function';const[rm,set]=useState(()=>has&&matchMedia(q).matches);
 useEffect(()=>{if(!has)return;const m=matchMedia(q);const f=()=>set(m.matches);m.addEventListener?.('change',f);return()=>m.removeEventListener?.('change',f)},[has]);return rm}
export function Range({label,v,set,min,max,step=1,fmt,off}:{label:string;v:number;set:(n:number)=>void;min:number;max:number;step?:number;fmt?:(n:number)=>string;off?:boolean}){
 const t=fmt?fmt(v):String(v);
 return <label className={'lx-range'+(off?' off':'')}><span>{label}<output>{t}</output></span><input type="range" min={min} max={max} step={step} value={v} disabled={off} aria-valuetext={t} onChange={e=>set(+e.target.value)}/></label>}
export function Seg<T extends string|number>({label,opts,v,set}:{label:string;opts:[T,string][];v:T;set:(t:T)=>void}){const id=useId();
 return <div className="lx-field"><span id={id}>{label}</span><div className="lx-seg" role="group" aria-labelledby={id}>{opts.map(([k,l])=><button key={k} type="button" aria-pressed={v===k} onClick={()=>set(k)}>{l}</button>)}</div></div>}
export const Tog=({label,on,set}:{label:string;on:boolean;set:(b:boolean)=>void})=><label className="lx-tog"><input type="checkbox" role="switch" checked={on} onChange={e=>set(e.target.checked)}/><span>{label}</span></label>;
export function Swatches({label,cols,v,set}:{label:string;cols:[string,string][];v:string;set:(c:string)=>void}){const id=useId();
 return <div className="lx-field"><span id={id}>{label}</span><div className="lx-sw" role="group" aria-labelledby={id}>{cols.map(([c,n])=><button key={c} type="button" aria-pressed={v===c} aria-label={n} title={n} style={{background:c}} onClick={()=>set(c)}/>)}</div></div>}
/** A live checklist. Each line says in words whether it passes, so the tick is never the only sign. */
export const Checks=({items}:{items:[ok:boolean,text:string][]})=><ul className="lx-checks" aria-live="polite">{items.map(([ok,t],i)=><li key={i} className={ok?'ok':''}><i aria-hidden="true">{ok?'✓':'–'}</i><span><b className="lx-sr">{ok?'Passes: ':'Not yet: '}</b>{t}</span></li>)}</ul>;
export const Note=({children}:{children:ReactNode})=><p className="lx-note" aria-live="polite">{children}</p>;
/** Stage on the left, controls on the right. On a phone the stage stays on top. */
export const Lab=({stage,children,plain}:{stage:ReactNode;children:ReactNode;plain?:boolean})=><div className="lx"><div className={'lx-stage'+(plain?' plain':'')}>{stage}</div><div className="lx-ctl">{children}</div></div>;
export const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));
export const INK='#171513',PAPER='#F8F0E7',OR='#F04E18';
export const hsl=(h:number,s:number,l:number)=>{s/=100;l/=100;const k=(n:number)=>(n+h/30)%12;const a=s*Math.min(l,1-l);const f=(n:number)=>Math.round(255*(l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1))))).toString(16).padStart(2,'0');return'#'+f(0)+f(8)+f(4)};
