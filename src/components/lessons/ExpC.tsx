import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Checks,INK,Lab,Note,PAPER,Range,Seg,Swatches,Tog,clamp} from './Kit';
import {linesOf} from './ExpA';
// ---- 11. Type and measure ----------------------------------------------------------------------------------------------------
const PARA='A page is easy to read when the eye never has to search. It moves along a line, turns, and finds the next line at once. If the line is too long, the way back is long too, and the eye may land on the wrong line. If it is too short, the eye turns so often that the sentence falls apart. Good settings disappear. You notice the story and not the page.';
export function TypeMeasure(){
 const[b,setB]=useState(17);const[r,setR]=useState(1.333);const[m,setM]=useState(96);const[lh,setLh]=useState(1.3);const[ph,setPh]=useState(false);const[st,setSt]=useState({lines:0,cpl:0});const p=useRef<HTMLParagraphElement>(null);const box=useRef<HTMLDivElement>(null);
 const read=useCallback(()=>{const e=p.current;if(!e)return;const l=linesOf(e);const full=l.slice(0,-1);setSt({lines:l.length,cpl:full.length?Math.round(full.reduce((n,x)=>n+x.length,0)/full.length):(l[0]||'').length})},[]);
 useLayoutEffect(read,[b,m,ph,read]);
 useEffect(()=>{void document.fonts?.ready.then(read);if(typeof ResizeObserver==='undefined'||!box.current)return;const o=new ResizeObserver(read);o.observe(box.current);return()=>o.disconnect()},[read]);
 const want=st.cpl>75?1.6:st.cpl>=45?1.4:1.3;
 return <Lab stage={<div ref={box} className={'tm'+(ph?' ph':'')}><div style={{maxWidth:m+'ch',fontSize:b}}><h3 style={{fontSize:Math.round(b*r*r*r)}}>The quiet page</h3><h4 style={{fontSize:Math.round(b*r)}}>Why some text feels easy</h4><p ref={p} style={{lineHeight:lh}}>{PARA}</p></div></div>}>
  <Range label="Text size" v={b} set={setB} min={12} max={24} fmt={n=>n+' px'}/>
  <Range label="Scale" v={r} set={setR} min={1.05} max={1.65} step={.01} fmt={n=>n.toFixed(2)+'×'}/>
  <Range label="Line length limit" v={m} set={setM} min={24} max={120} fmt={n=>n+' ch'}/>
  <Range label="Line height" v={lh} set={setLh} min={1} max={2} step={.05} fmt={n=>n.toFixed(2)}/>
  <Tog label="Phone width" on={ph} set={setPh}/>
  <Checks items={[[st.cpl>=(ph?30:45)&&st.cpl<=75,`${st.cpl} real characters per line${ph?', on a phone 30 to 50 is normal':''}`],[lh>=want-.001,lh>=want?'The line height fits this line length':`Lines this long want about ${want} or more`],[r>=1.15&&b*r*r*r<(ph?44:80),r<1.15?'The heading steps are too close':b*r*r*r>=(ph?44:80)?'The largest heading is too big for this width':`Headings: ${Math.round(b*r*r*r)} and ${Math.round(b*r)} px, text ${b} px`]]}/></Lab>}
// ---- 12. Spacing system ------------------------------------------------------------------------------------------------------
export function SpacingGrid(){
 const[cols,setCols]=useState(6);const[step,setStep]=useState(8);const[snap,setSnap]=useState(false);const[x,setX]=useState(37);const[gap,setGap]=useState(19);const[grid,setGrid]=useState(true);const[w,setW]=useState(480);const el=useRef<HTMLDivElement>(null);const drag=useRef<number|null>(null);
 useEffect(()=>{const e=el.current;if(!e||typeof ResizeObserver==='undefined')return;const o=new ResizeObserver(()=>setW(e.clientWidth));o.observe(e);return()=>o.disconnect()},[]);
 const mar=step*3,gut=step*2;const cw=(w-mar*2-gut*(cols-1))/cols;const span=Math.max(1,Math.round(cols/3));const bw=cw*span+gut*(span-1);const at=(i:number)=>mar+i*(cw+gut);
 const LIST=[1,2,3,4,6].map(n=>n*step);const near=(v:number)=>LIST.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
 const ci=clamp(Math.round((x-mar)/(cw+gut)),0,cols-span);const X=snap?at(ci):clamp(x,0,Math.max(0,w-bw)),G=snap?near(gap):gap;const on=Array.from({length:cols},(_,i)=>at(i)).some(v=>Math.abs(v-X)<1.5);const okG=LIST.includes(G);
 const key=(e:React.KeyboardEvent)=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();setX(snap?at(clamp(ci+d,0,cols-span)):clamp(X+d*(e.shiftKey?20:5),0,w-bw))};
 return <Lab stage={<div ref={el} className="sg">{grid&&Array.from({length:cols},(_,i)=><i key={i} className="sg-c" style={{left:at(i),width:cw}} aria-hidden="true"/>)}
   <div className="sg-in" style={{padding:`${mar}px ${mar}px`}}><b style={{marginBottom:G}}>Three walks by the river</b><div className="sg-row" style={{gap:gut}}>{[0,1,2].map(i=><span key={i} style={{padding:step*1.5}}>Walk {i+1}</span>)}</div></div>
   <button type="button" data-drag className="sg-b" style={{left:X,width:bw,bottom:mar}} aria-label="Orange block, drag me. Drag it, or use the left and right arrow keys." onKeyDown={key} onPointerDown={e=>{drag.current=e.clientX-X;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{/* older browsers */}}} onPointerMove={e=>{if(drag.current!==null)setX(clamp(e.clientX-drag.current,0,w-bw))}} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}><span>drag me</span></button></div>}>
  <Tog label="Snap to the grid" on={snap} set={setSnap}/>
  <Seg label="Base step" v={step} set={setStep} opts={[[4,'4 px'],[8,'8 px'],[10,'10 px']]}/>
  <Seg label="Columns" v={cols} set={setCols} opts={[[4,'4'],[6,'6'],[12,'12']]}/>
  <Range label="Gap under the heading" v={gap} set={setGap} min={0} max={60} fmt={()=>G+' px'}/>
  <Tog label="Show the columns" on={grid} set={setGrid}/>
  <Checks items={[[on,on?'The block starts on a column':'The block starts between columns'],[okG,okG?G+' px is on the list':G+' px is not on the list']]}/>
  <p className="lx-code">Allowed: <code>{LIST.join(', ')} px</code></p></Lab>}
// ---- 13. Logo basics ---------------------------------------------------------------------------------------------------------
const IDEAS=['An oven arch','+ a flame inside','+ three lines of steam','+ a ring with 24 dots'];const DETAIL=[34,13,5,2.6];
/** A 100 by 100 mark for “Ember”. Every extra idea adds smaller parts. */
export function Mark({n,size,ink=INK,acc}:{n:number;size:number;ink?:string;acc?:string}){const k=n>3?.66:n>2?.82:1;const a=acc||ink;
 return <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true"><g transform={`translate(${50-50*k} ${n>3?50-52*k:n>2?100-98*k:0}) scale(${k})`}>
  <path fillRule="evenodd" fill={ink} d={n>1?'M8 94V50a42 42 0 0184 0v44zM30 94h40V52a20 20 0 00-40 0z':'M8 94V50a42 42 0 0184 0v44H67V52a17 17 0 00-34 0v42z'}/>
  {n>1&&<path fill={a} d="M50 48c9 11 13 18 13 27a13 13 0 01-26 0c0-9 4-16 13-27z"/>}
  {n>2&&[32,50,68].map(x=><path key={x} d={`M${x} 3c5-6-5-9 0-15`} stroke={ink} strokeWidth={5} fill="none"/>)}</g>
  {n>3&&<><circle cx={50} cy={50} r={48} fill="none" stroke={ink} strokeWidth={1.4}/>{Array.from({length:24},(_,i)=><circle key={i} cx={50+43*Math.cos(i*Math.PI/12)} cy={50+43*Math.sin(i*Math.PI/12)} r={1.3} fill={a}/>)}</>}</svg>}
export function LogoBasics(){
 const[n,setN]=useState(1);const[two,setTwo]=useState(false);const[cs,setCs]=useState(6);const[inv,setInv]=useState(false);
 const px=DETAIL[n-1]*.16*(n>3?1:n>2?.82:1);const ink=inv?PAPER:INK,bg=inv?INK:PAPER,acc=two?(inv?'#FF7A45':'#D23F0C'):ink;
 return <Lab stage={<div className="lgo" style={{background:bg,color:ink}}><div className="lgo-row">{[128,48,24,16].map(s=><figure key={s}><Mark n={n} size={s} ink={ink} acc={acc}/><figcaption>{s} px</figcaption></figure>)}</div>
   <div className="lgo-cs"><span>OPEN DAILY 7 TO 4</span><div style={{margin:`${cs*.64}px 0`,outline:`1px dashed color-mix(in srgb,${ink} 45%,transparent)`,outlineOffset:cs*.64}}><Mark n={n} size={64} ink={ink} acc={acc}/></div><span>12 MILL LANE</span></div></div>}>
  <Range label="Ideas in the mark" v={n} set={setN} min={1} max={4}/>
  <Note>{IDEAS.slice(0,n).join(' ')}</Note>
  <Range label="Clear space" v={cs} set={setCs} min={0} max={60} fmt={v=>v+'% of the mark'}/>
  <Tog label="Two colours" on={two} set={setTwo}/><Tog label="On a dark background" on={inv} set={setInv}/>
  <Checks items={[[px>=2,`The smallest part is ${px.toFixed(1)} px at the 16 px size${px>=2?'':'. That is a blur'}`],[n<=2,n===1?'One idea':n===2?'Two ideas that belong together':n+' ideas. Which one should people remember?'],[cs>=25,cs>=25?'The mark has room to breathe':'The neighbours are too close']]}/></Lab>}
// ---- 14. Brand guidelines ----------------------------------------------------------------------------------------------------
type Dir={id:string;name:string;words:string;c:[string,string];font:string;up:boolean;r:number;line:string;ls:string};
const DIRS:Dir[]=[
 {id:'calm',name:'Calm',words:'slow, warm, open',c:['#1F4D3A','#EFE4D2'],font:"500 1em/1.05 'DM Sans',sans-serif",up:false,r:28,line:'Take your time.',ls:'-.02em'},
 {id:'loud',name:'Loud',words:'hot, quick, proud',c:['#F04E18','#171513'],font:"900 1em/.92 'Archivo',sans-serif",up:true,r:0,line:'Hot at seven.',ls:'-.035em'},
 {id:'craft',name:'Exact',words:'measured, honest, dry',c:['#1E3A6E','#F1ECE2'],font:"500 1em/1.15 'IBM Plex Mono',monospace",up:false,r:5,line:'Flour, water, 26 hours.',ls:'-.03em'}];
const THINGS=['Card','App icon','Poster'];const BREAK=['colour','type','corners'];
const lumi=(h:string)=>{const n=parseInt(h.slice(1),16);return((n>>16)*299+((n>>8)&255)*587+(n&255)*114)/1000};
export function BrandGuide(){
 const[d,setD]=useState('calm');const[r,setR]=useState(28);const[col,setCol]=useState(DIRS[0].c[0]);const[br,setBr]=useState<{a:number;w:number}|null>(null);const[ans,setAns]=useState<number|null>(null);const seed=useRef(0);
 const D=DIRS.find(x=>x.id===d)!;const pick=(id:string)=>{const n=DIRS.find(x=>x.id===id)!;setD(id);setR(n.r);setCol(n.c[0]);setBr(null);setAns(null)};
 const look=(i:number)=>{const o=br?.a===i?DIRS[(DIRS.indexOf(D)+1)%3]:null;const w=br?.w;const main=o&&w===0?(col.toLowerCase()==='#b5179e'?'#1E3A6E':'#B5179E'):col;const T=o&&w===1?DIRS[(DIRS.indexOf(D)+1)%3]:D;const R=o&&w===2?(r>14?0:30):r;return{bg:main,fg:lumi(main)>150?INK:'#FFFFFF',T,R}};
 const say=(t:string,T:Dir)=>T.up?t.toUpperCase():t;const swap=()=>{seed.current++;setBr({a:(seed.current*2)%3,w:(seed.current+1)%3});setAns(null)};
 const C=look(0),I=look(1),P=look(2);
 const thing=(i:number,el:React.ReactNode)=>br?<button type="button" className="bg-pick" aria-label={THINGS[i]+(ans===i?(br.a===i?', the odd one out':', this one follows the rules'):', choose as the odd one out')} onClick={()=>setAns(i)}>{el}</button>:el;
 return <Lab stage={<div className="bg"><div className="bg-g"><p className="lx-cap">The rules</p><div className="bg-r"><i style={{background:col}}/><i style={{background:D.c[1],border:'1px solid #0003'}}/><b style={{font:D.font,letterSpacing:D.ls}}>{say('Ember',D)}</b><u style={{borderRadius:r}}/></div><p>{D.words}</p></div>
   <div className="bg-a">{THINGS.map((n,i)=><figure key={n}>{thing(i,i===0?<span className="bg-card" style={{background:D.c[1],color:lumi(D.c[1])>150?INK:'#FFFFFF',borderRadius:C.R*.5}}><b style={{font:C.T.font,letterSpacing:C.T.ls}}>{say('Ember',C.T)}</b><i style={{background:C.bg,borderRadius:C.R*.4}}/></span>:i===1?<span className="bg-icon" style={{background:I.bg,color:I.fg,borderRadius:Math.min(I.R,32)}}><b style={{font:I.T.font}}>{say('e',I.T)}</b></span>:<span className="bg-post" style={{background:P.bg,color:P.fg,borderRadius:P.R*.35}}><b style={{font:P.T.font,letterSpacing:P.T.ls}}>{say(D.line,P.T)}</b></span>)}<figcaption>{n}</figcaption></figure>)}</div></div>}>
  <Seg label="Direction" v={d} set={pick} opts={DIRS.map(x=>[x.id,x.name] as [string,string])}/>
  <Swatches label="Main colour" v={col} set={setCol} cols={[['#1F4D3A','Green'],['#F04E18','Orange'],['#1E3A6E','Blue'],['#E3B23C','Yellow'],[INK,'Ink']]}/>
  <Range label="Corners" v={r} set={setR} min={0} max={32} fmt={n=>n+' px'}/>
  <button type="button" className="lx-go" onClick={br?()=>{setBr(null);setAns(null)}:swap}>{br?'Put it back':'Break one rule'}</button>
  <Note>{!br?'Card, icon and poster all follow the same four choices.':ans===null?'One thing broke a rule. Click the odd one out.':ans===br.a?`Yes. The ${THINGS[br.a].toLowerCase()} uses the wrong ${BREAK[br.w]}.`:`The ${THINGS[ans].toLowerCase()} follows the rules. Look again.`}</Note></Lab>}
// ---- 15. Touch ---------------------------------------------------------------------------------------------------------------
const TW=236,TH=430;
export function TouchReach(){
 const[hand,setHand]=useState<'r'|'l'>('r');const[size,setSize]=useState(30);const[p,setP]=useState({x:24,y:44});const box=useRef<HTMLDivElement>(null);const drag=useRef<{x:number;y:number}|null>(null);const[z,setZ]=useState(true);
 const put=(x:number,y:number)=>setP({x:clamp(x,4,TW-4),y:clamp(y,30,TH-4)});
 const zone=(h:'r'|'l')=>{const px=h==='r'?TW+6:-6,py=TH-70;const d=Math.hypot(p.x-px,p.y-py);return d<48?'cramped':d<190?'easy':d<285?'a stretch':'out of reach'};
 const key=(e:React.KeyboardEvent)=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();const s=e.shiftKey?30:10;put(p.x+d[0]*s,p.y+d[1]*s)};
 const cx=hand==='r'?TW+6:-6,cy=TH-70;const a=zone('r'),b=zone('l');
 return <Lab stage={<div className="tr" ref={box} style={{width:TW,height:TH}}>{z&&<svg viewBox={`0 0 ${TW} ${TH}`} aria-hidden="true"><circle cx={cx} cy={cy} r={285} className="z2"/><circle cx={cx} cy={cy} r={190} className="z1"/><circle cx={cx} cy={cy} r={48} className="z0"/><text x={hand==='r'?TW-14:14} y={cy-120} textAnchor={hand==='r'?'end':'start'}>easy</text><text x={hand==='r'?TW-14:14} y={cy-222} textAnchor={hand==='r'?'end':'start'}>a stretch</text></svg>}
   <b className="tr-h">Timer</b><span className="tr-n">04:20</span>
   <button type="button" data-drag className="tr-b" style={{left:p.x-size/2,top:p.y-size/2,width:size,height:size}} aria-label={`Main button. Right hand: ${a}. Left hand: ${b}. Drag it, or use the arrow keys.`} onKeyDown={key} onPointerDown={e=>{drag.current={x:e.clientX-p.x,y:e.clientY-p.y};try{e.currentTarget.setPointerCapture(e.pointerId)}catch{/* older browsers */}}} onPointerMove={e=>{if(drag.current)put(e.clientX-drag.current.x,e.clientY-drag.current.y)}} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}><i aria-hidden="true"/></button></div>}>
  <Seg label="Hand" v={hand} set={setHand} opts={[['l','Left'],['r','Right']]}/>
  <Range label="Button size" v={size} set={setSize} min={16} max={84} fmt={n=>n+' px'}/>
  <Tog label="Show the reach zones" on={z} set={setZ}/>
  <Checks items={[[size>=24,size>=24?'At least 24 px: the AA minimum':'Under 24 px: below the AA minimum'],[size>=44,size>=44?'At least 44 px: comfortable':'Under 44 px: easy to miss'],[a==='easy','Right thumb: '+a],[b==='easy','Left thumb: '+b]]}/>
  <Note>The zones are a simple drawing, not a measurement. Hands and phones differ, so test on your own.</Note></Lab>}
