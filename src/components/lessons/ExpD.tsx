import {useId,useLayoutEffect,useRef,useState} from 'react';
import {Checks,INK,Lab,Note,Range,Seg,Swatches,Tog,clamp,useRM} from './Kit';
import {ratio} from '../../lib/colour';
// ---- 16. Focus and motion ----------------------------------------------------------------------------------------------------
export function FocusMotion(){
 const rm=useRM();const[ring,setRing]=useState(false);const[w,setW]=useState(3);const[gap,setGap]=useState(2);const[c,setC]=useState('#2448C8');const[less,setLess]=useState(false);const[n,setN]=useState(0);const[open,setOpen]=useState(false);const pan=useRef<HTMLDivElement>(null);const quiet=less||rm;const cr=ratio(c,'#FBF7F0');
 useLayoutEffect(()=>{if(open)pan.current?.animate?.(quiet?[{opacity:0},{opacity:1}]:[{transform:'translateX(100%)'},{transform:'none'}],{duration:quiet?140:420,easing:'cubic-bezier(.2,.8,.2,1)'})},[open]);// eslint-disable-line react-hooks/exhaustive-deps
 const st={['--fr-w' as string]:w+'px',['--fr-g' as string]:gap+'px',['--fr-c' as string]:c} as React.CSSProperties;
 return <Lab stage={<div className={'fm'+(ring?' on':' off')} style={st} role="group" aria-label="Keyboard practice area" onFocus={()=>setN(x=>x+1)}><b className="fm-h">Your booking</b><p className="lx-cap">Click here, then use Tab, Shift + Tab and Enter.</p>
   <div className="fm-r"><button type="button">Change date</button><button type="button">Add a guest</button></div><div className="fm-r"><button type="button">Send receipt</button><button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Close panel':'Open panel'}</button></div><button type="button" className="fm-x">Cancel booking</button>
   {open&&<div ref={pan} className="fm-p"><b>The panel</b><p>{quiet?'It faded in. Nothing travelled.':'It slid in from the right.'}</p></div>}</div>}>
  <Tog label="Focus ring" on={ring} set={setRing}/>
  <Range label="Ring width" v={w} set={setW} min={1} max={6} fmt={x=>x+' px'} off={!ring}/>
  <Range label="Gap to the control" v={gap} set={setGap} min={0} max={8} fmt={x=>x+' px'} off={!ring}/>
  <Swatches label="Ring colour" v={c} set={setC} cols={[['#2448C8','Blue'],['#171513','Ink'],['#C23F12','Orange'],['#D9CFC1','Pale sand']]}/>
  <Tog label="Less motion" on={less} set={setLess}/>
  <Checks items={[[ring,ring?'The ring is visible':'No ring. You are guessing where you are'],[ring&&w>=2,`Ring width ${w} px${w>=2?'':', 2 px or more is easier to see'}`],[ring&&cr>=3,`Ring contrast ${cr.toFixed(1)} : 1 against the paper${cr>=3?'':', it needs 3'}`]]}/>
  <Note>{n?`You have reached ${n} control${n===1?'':'s'} so far.`:'Nothing reached yet.'}</Note></Lab>}
// ---- 17. Visual metaphors ----------------------------------------------------------------------------------------------------
type Th='cup'|'book'|'lamp';type Id='sun'|'leaf'|'moon';
const Carrier=({id}:{id:Id})=>id==='sun'?<g><circle r={34} fill="#F04E18"/>{Array.from({length:12},(_,i)=><rect key={i} x={-3} y={-58} width={6} height={16} fill="#F04E18" transform={`rotate(${i*30})`}/>)}</g>:id==='leaf'?<g><path d="M0 46C-46 24-44-26 0-60C44-26 46 24 0 46z" fill="#2F6B4C"/><path d="M0 46V-40M0 14L-20-4M0 14L20-4M0-10L-14-24M0-10L14-24" stroke="#F8F0E7" strokeWidth={3} fill="none"/></g>:<path d="M14-46a46 46 0 100 92a56 56 0 010-92z" fill="#D9A21B"/>;
const Thing=({t,f}:{t:Th;f:number})=>t==='cup'?<g><path d="M88 176h108v34a44 44 0 01-44 44h-20a44 44 0 01-44-44z" fill={INK}/><path d="M196 188h12a18 18 0 010 36h-14" fill="none" stroke={INK} strokeWidth={9}/><rect x={74} y={262} width={136} height={8} fill={INK}/></g>
 :t==='book'?<g><path d="M142 196C112 178 78 178 44 188V262C78 252 112 252 142 270z" fill={INK}/><path d="M142 196C172 178 206 178 240 188V262C206 252 172 252 142 270z" fill="#3A352F"/></g>
 :<g><rect x={138} y={150} width={8} height={112} fill={INK}/><rect x={100} y={260} width={84} height={9} fill={INK}/><path d="M112 88h60l22 66H90z" fill={INK} opacity={1-f}/></g>;
export function Metaphor(){
 const[t,setT]=useState<Th>('cup');const[i,setI]=useState<Id>('sun');const[j,setJ]=useState(0);const[why,setWhy]=useState('');const f=j/100;
 const end:Record<Th,[number,number,number]>={cup:[142,170,1.05],book:[142,168,1.15],lamp:[142,128,1.02]};const[ex,ey,es]=end[t];const x=262+(ex-262)*f,y=80+(ey-80)*f,s=.72+(es-.72)*f;const n=why.trim().split(/\s+/).filter(Boolean).length;const N:Record<Th,string>={cup:'cup of coffee',book:'book',lamp:'lamp'};
 return <Lab stage={<svg className="mt" viewBox="0 0 320 300" role="img" aria-label={`A ${N[t]} and a ${i}, ${j<15?'side by side':j<85?'partly joined':'joined into one picture'}`}><g transform={`translate(${x} ${y}) scale(${s})`}><Carrier id={i}/></g><Thing t={t} f={t==='lamp'?f:0}/></svg>}>
  <Seg label="Thing" v={t} set={setT} opts={[['cup','Coffee'],['book','Book'],['lamp','Lamp']]}/>
  <Seg label="Idea" v={i} set={setI} opts={[['sun','Sun'],['leaf','Leaf'],['moon','Moon']]}/>
  <Range label="Join them" v={j} set={setJ} min={0} max={100} fmt={v=>v<15?'side by side':v<85?'half way':'one picture'}/>
  <label className="lx-text"><span>This {N[t]} is like a {i} because…</span><input value={why} maxLength={80} placeholder="finish the sentence" onChange={e=>setWhy(e.target.value)}/></label>
  <Checks items={[[j>=85,j>=85?'The two things share one shape':'Still two pictures'],[n>=3,n>=3?'You can say what it means':'Finish the sentence in three words or more']]}/>
  <Note>Only you can judge if the sentence is true. If it feels forced, try another pair.</Note></Lab>}
// ---- 18. 3D product moments --------------------------------------------------------------------------------------------------
type V3=[number,number,number];const rad=Math.PI/180;
/** Rotates a face direction the way CSS does: rotateX(tilt) rotateY(turn). Towards the viewer is +z. */
export const turnV=([x,y,z]:V3,turn:number,tilt:number):V3=>{const a=turn*rad,b=tilt*rad;const x1=x*Math.cos(a)+z*Math.sin(a),z1=-x*Math.sin(a)+z*Math.cos(a);return[x1,y*Math.cos(b)-z1*Math.sin(b),y*Math.sin(b)+z1*Math.cos(b)]};
const FACE:[string,V3,number,number,string][]=[['front',[0,0,1],136,196,'translateZ(38px)'],['back',[0,0,-1],136,196,'rotateY(180deg) translateZ(38px)'],['right',[1,0,0],76,196,'rotateY(90deg) translateZ(68px)'],['left',[-1,0,0],76,196,'rotateY(-90deg) translateZ(68px)'],['top',[0,-1,0],136,76,'rotateX(90deg) translateZ(98px)'],['bottom',[0,1,0],136,76,'rotateX(-90deg) translateZ(98px)']];
export function Product3D(){
 const[turn,setTurn]=useState(0);const[tilt,setTilt]=useState(0);const[lx,setLx]=useState(0);const[near,setNear]=useState(1);const drag=useRef<{x:number;y:number;t:number;u:number}|null>(null);
 const L:V3=[Math.sin(lx*rad)*.86,-.5,Math.cos(lx*rad)*.86];
 const F=FACE.map(([n,v,w,h,tf])=>{const r=turnV(v,turn,tilt);return{n,w,h,tf,see:r[2]>.08,b:clamp(.3+.7*Math.max(0,r[0]*L[0]+r[1]*L[1]+r[2]*L[2]),0,1),z:r[2]}});
 const vis=F.filter(f=>f.see);const tones=vis.map(f=>f.b).sort((a,b)=>a-b);const sep=tones.length>1?Math.min(...tones.slice(1).map((t,i)=>t-tones[i])):0;const front=F[0].z;
 const col=(b:number)=>`rgb(${Math.round(240*b+8)} ${Math.round(98*b+6)} ${Math.round(46*b+6)})`;
 const go=(t:number,u:number,n:number)=>{setTurn(t);setTilt(u);setNear(n)};
 return <Lab stage={<div className="p3" data-drag onPointerDown={e=>{drag.current={x:e.clientX,y:e.clientY,t:turn,u:tilt};try{e.currentTarget.setPointerCapture(e.pointerId)}catch{/* older browsers */}}} onPointerMove={e=>{const d=drag.current;if(d){setTurn(clamp(Math.round(d.t+(e.clientX-d.x)*.6),-180,180));setTilt(clamp(Math.round(d.u-(e.clientY-d.y)*.4),-50,50))}}} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}>
   <div className="p3-w" role="img" aria-label={`A tea box, turned ${turn} degrees, tilted ${tilt} degrees. ${vis.length} side${vis.length===1?'':'s'} visible.`} style={{transform:`scale(${near})`}}><div className="p3-b" style={{transform:`rotateX(${tilt}deg) rotateY(${turn}deg)`}}>{F.map(f=><div key={f.n} className="p3-f" style={{width:f.w,height:f.h,marginLeft:-f.w/2,marginTop:-f.h/2,transform:f.tf,background:col(f.b)}}>{f.n==='front'&&<><b style={{color:f.b<.79?'#fff':undefined}}>Ember</b><span>smoked tea</span></>}{f.n==='right'&&<span className="v" style={{color:f.b<.79?'#fff':'#171513'}}>20 bags</span>}</div>)}</div></div><p className="lx-cap">Drag the box to turn it</p></div>}>
  <Range label="Turn" v={turn} set={setTurn} min={-180} max={180} fmt={n=>n+'°'}/>
  <Range label="Tilt" v={tilt} set={setTilt} min={-50} max={50} fmt={n=>n+'°'}/>
  <Range label="Light from" v={lx} set={setLx} min={-90} max={90} fmt={n=>n===0?'the front':Math.abs(n)+'° '+(n<0?'left':'right')}/>
  <div className="lx-field"><span>Moments</span><div className="lx-seg"><button type="button" onClick={()=>go(-28,-18,1)}>The whole</button><button type="button" onClick={()=>go(-70,-12,1)}>Half turn</button><button type="button" onClick={()=>go(-14,-8,1.7)}>One detail</button></div></div>
  <Checks items={[[vis.length>=3,vis.length+` side${vis.length===1?'':'s'} visible${vis.length>=3?'':', three look more solid'}`],[front>=.6,front>=.6?'You can read the front':'The front is turned too far away'],[vis.length>1&&sep>=.09,vis.length>1&&sep>=.09?'Every side has its own tone':'Two sides have nearly the same tone']]}/></Lab>}
// ---- 19. Interface text ------------------------------------------------------------------------------------------------------
type Sit={id:string;name:string;scene:string;t:string;b:string;y:string;n:string};
const SIT:Sit[]=[
 {id:'del',name:'Delete photos',scene:'Someone wants to delete 3 photos. It cannot be undone.',t:'Are you sure?',b:'Please note that this action is irreversible.',y:'OK',n:'Cancel'},
 {id:'pay',name:'Payment failed',scene:'The bank refused a card. No money was taken.',t:'Oops! Error 402',b:'An unexpected error has occurred during processing.',y:'Submit',n:'Close'},
 {id:'leave',name:'Leave without saving',scene:'Someone closes a letter that is not saved.',t:'Warning: unsaved changes detected in the document',b:'Do you want to proceed?',y:'Yes',n:'No'}];
const VERBS='add book buy call change check choose close continue copy create delete discard download edit find finish get go invite join keep leave open pay read remove rename restore retry return save search see send set share show sign start stop stay try undo update upload use view write'.split(' ');
const VAGUE=['ok','okay','yes','no','submit','cancel','close','continue','proceed','confirm'];
const STIFF=['oops','please','kindly','invalid','error','irreversible','unexpected','occurred','proceed','detected','processing','whoops'];
const W=(s:string)=>s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(Boolean);
/** Simple word rules. They catch the usual problems and nothing more. */
export function checkText(o:{t:string;b:string;y:string;n:string}):[boolean,string][]{
 const y=W(o.y),n=W(o.n);const stiff=[...new Set([...W(o.t),...W(o.b)].filter(w=>STIFF.includes(w)))];const tw=W(o.t).length;
 return[[y.length>=2&&VERBS.includes(y[0]),y.length<2?`“${o.y||'…'}” alone does not say what happens`:VERBS.includes(y[0])?'The main button starts with a verb and names the thing':`Try to start the main button with a verb. “${y[0]}” is not on my short list`],
  [n.length>=2||(n.length===1&&!VAGUE.includes(n[0])),n.length&&(n.length>=2||!VAGUE.includes(n[0]))?'The other button says what stays':`“${o.n||'…'}” does not say what stays`],
  [tw>0&&tw<=7,tw<=7?`The title has ${tw} word${tw===1?'':'s'}`:`The title has ${tw} words, seven or fewer is easier`],
  [!stiff.length,stiff.length?'Stiff words: '+stiff.join(', '):'No stiff words']]}
export function InterfaceText(){
 const[id,setId]=useState('del');const S=SIT.find(x=>x.id===id)!;const[v,setV]=useState({t:S.t,b:S.b,y:S.y,n:S.n});const[only,setOnly]=useState(false);
 const pick=(k:string)=>{const s=SIT.find(x=>x.id===k)!;setId(k);setV({t:s.t,b:s.b,y:s.y,n:s.n})};
 const In=(k:'t'|'b'|'y'|'n',l:string,m:number)=><label className="lx-text"><span>{l}</span><input value={v[k]} maxLength={m} onChange={e=>setV({...v,[k]:e.target.value})}/></label>;
 return <Lab stage={<div className="it"><p className="lx-cap">{S.scene}</p><div className={'it-d'+(only?' only':'')} role="group" aria-label="Your message"><b>{v.t||' '}</b><p>{v.b||' '}</p><div><span className="q">{v.n||' '}</span><span className="p">{v.y||' '}</span></div></div></div>}>
  <Seg label="Situation" v={id} set={pick} opts={SIT.map(s=>[s.id,s.name] as [string,string])}/>
  {In('t','Title',70)}{In('b','Extra line',90)}{In('y','Main button',24)}{In('n','Other button',24)}
  <Tog label="Cover the words, show only the buttons" on={only} set={setOnly}/>
  <Checks items={checkText(v)}/></Lab>}
// ---- 20. Client presentation -------------------------------------------------------------------------------------------------
type Sl={id:string;t:string;s:string};
const DECK:Sl[]=[{id:'about',t:'About our studio',s:'Who we are, awards'},{id:'work',t:'The work',s:'One design on a real screen'},{id:'dec',t:'The decision',s:'What we need from you today'},{id:'goal',t:'Your goal',s:'In your own words'},{id:'why',t:'Why it works',s:'How it reaches the goal'},{id:'learn',t:'What we learned',s:'Three things from your customers'}];
export function ClientStory(){
 const[a,setA]=useState(DECK);const[out,setOut]=useState<string[]>([]);const[min,setMin]=useState(30);const[per,setPer]=useState(4);const hid=useId();
 const on=a.filter(s=>!out.includes(s.id));const at=(k:string)=>on.findIndex(s=>s.id===k);const has=(k:string)=>at(k)>=0;const talk=on.length*per;
 const move=(i:number,k:number)=>{const j=i+k;if(j<0||j>=a.length)return;const n=[...a];[n[i],n[j]]=[n[j],n[i]];setA(n)};
 return <Lab plain stage={<div className="cs"><p id={hid} className="lx-cap">Your deck, from first to last</p><ol aria-labelledby={hid}>{a.map((s,i)=>{const off=out.includes(s.id);return <li key={s.id} className={off?'off':''}><em aria-hidden="true">{off?'–':at(s.id)+1}</em><span><b>{s.t}</b><small>{s.s}</small></span><span className="cs-b"><button type="button" aria-label={`Move ${s.t} up`} disabled={i===0} onClick={()=>move(i,-1)}>↑</button><button type="button" aria-label={`Move ${s.t} down`} disabled={i===a.length-1} onClick={()=>move(i,1)}>↓</button><button type="button" aria-label={`${off?'Add':'Skip'} ${s.t}`} onClick={()=>setOut(off?out.filter(x=>x!==s.id):[...out,s.id])}>{off?'Add':'Skip'}</button></span></li>})}</ol>
   <div className="cs-t" role="img" aria-label={`${talk} minutes of talking in a ${min} minute meeting`}><i style={{width:Math.min(100,talk/min*100)+'%'}}/><span>{Math.min(talk,min)} min you</span><span>{Math.max(0,min-talk)} min them</span></div></div>}>
  <Range label="Length of the meeting" v={min} set={setMin} min={10} max={60} step={5} fmt={n=>n+' min'}/>
  <Range label="Time per slide" v={per} set={setPer} min={1} max={8} fmt={n=>n+' min'}/>
  <Checks items={[[at('goal')===0,at('goal')===0?'You start with their goal':'Start with their goal, not with you'],[has('learn')&&has('work')&&at('learn')<at('work'),'What you learned comes before the work'],[has('why')&&has('work')&&at('why')===at('work')+1,'The reason comes right after the work'],[has('dec')&&at('dec')===on.length-1,'You end with one clear decision'],[talk<=min/2,talk<=min/2?`You talk for ${talk} of ${min} minutes`:`You talk for ${talk} of ${min} minutes, too little time is left for them`]]}/></Lab>}
