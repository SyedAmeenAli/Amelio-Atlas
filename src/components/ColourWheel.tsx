import {useRef} from 'react';
import {Kind,lch,spread,toLch} from '../lib/palette';
// The colour wheel: drag the big dot to choose the main colour. The small dots show which colours the chosen rule adds.
// Angle is the hue, distance from the middle is how strong the colour is.
const MAX=.2;const TURN=Array.from({length:37},(_,i)=>lch(.68,.17,i*10)).join(',');
export default function ColourWheel({base,main,second,rule,kind,onPick,onStart}:{base:string;main:string;second:string;rule:boolean;kind:Kind;onPick:(hex:string)=>void;onStart:()=>void}){
 const el=useRef<HTMLDivElement>(null);const[L,C,H]=toLch(base);const strong=Math.min(1,Math.max(.18,C/MAX));const hue=useRef(H);if(C>.012)hue.current=H;const h=hue.current;const light=Math.min(.7,Math.max(.36,L));
 const at=(deg:number,r:number)=>({left:50+Math.sin(deg*Math.PI/180)*r*43+'%',top:50-Math.cos(deg*Math.PI/180)*r*43+'%'});
 const set=(e:React.PointerEvent)=>{const r=el.current!.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;const d=(Math.atan2(x,-y)*180/Math.PI+360)%360;hue.current=d;onPick(lch(light,Math.min(1,Math.max(.18,Math.hypot(x,y)/.43))*MAX,d))};
 const[,c2,h2]=toLch(second);const dots=rule?spread(kind).slice(1).map(o=>({d:h+o,r:strong,bg:lch(light,strong*MAX,(h+o+360)%360)})):c2>.02?[{d:h2,r:Math.min(1,Math.max(.18,c2/MAX)),bg:second}]:[];
 const drag=useRef(false);const turn=(d:number,s=0)=>{onStart();const n=(h+d+360)%360;hue.current=n;onPick(lch(light,Math.min(1,Math.max(.18,strong+s))*MAX,n))};
 return <div className="co-wheel" ref={el} style={{background:`radial-gradient(circle,${lch(.86,0,0)} 0%,transparent 68%),conic-gradient(${TURN})`}} onPointerDown={e=>{if(e.button)return;drag.current=true;onStart();try{e.currentTarget.setPointerCapture(e.pointerId)}catch{/* the pointer is already gone */}set(e)}} onPointerMove={e=>{if(drag.current)set(e)}} onPointerUp={()=>{drag.current=false}} onPointerCancel={()=>{drag.current=false}}>
  <svg viewBox="0 0 100 100" aria-hidden="true">{[{d:h,r:strong},...dots].map((o,i)=>{const p=at(o.d,o.r);return <line key={i} x1="50" y1="50" x2={parseFloat(p.left)} y2={parseFloat(p.top)}/>})}</svg>
  {dots.map((o,i)=><i key={i} className="co-dot" style={{...at(o.d,o.r),background:o.bg}}/>)}
  <span className="co-knob" role="slider" tabIndex={0} aria-label="Main colour on the wheel. Left and right change the colour, up and down change how strong it is." aria-valuemin={0} aria-valuemax={360} aria-valuenow={Math.round(h)} aria-valuetext={main} style={{...at(h,strong),background:main}} onKeyDown={e=>{const m:Record<string,()=>void>={ArrowRight:()=>turn(5),ArrowLeft:()=>turn(-5),ArrowUp:()=>turn(0,.08),ArrowDown:()=>turn(0,-.08)};if(m[e.key]){e.preventDefault();m[e.key]()}}}/>
 </div>}
