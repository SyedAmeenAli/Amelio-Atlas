import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Checks,INK,Lab,Note,OR,PAPER,Range,Seg,Swatches,Tog,clamp,useRM} from './Kit';
import {hex2rgb} from '../../lib/colour';
// ---- 1. Fix one card ---------------------------------------------------------------------------------------------------------
type Part='title'|'date'|'place'|'text'|'btn';
const OFF:Record<Part,number>={title:34,date:6,place:52,text:18,btn:70};
const NAME:Record<Part,string>={title:'Title',date:'Date',place:'Place',text:'Detail',btn:'Button'};
const HEAD:Part[]=['title','date','place'];
const MESS:{tidy:number;inner:number;outer:number;order:Part[]}={tidy:0,inner:16,outer:16,order:['btn','place','title','date','text']};
export function FixCard(){
 const[s,setS]=useState(MESS);const[lines,setLines]=useState(true);const[before,setBefore]=useState(false);const d=before?MESS:s;
 const off=(p:Part)=>Math.round(OFF[p]*(1-d.tidy/100));const edges=[...new Set(d.order.map(off))].sort((a,b)=>a-b);
 const move=(i:number,k:number)=>{const o=[...s.order];const j=i+k;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];setBefore(false);setS({...s,order:o})};
 const el:Record<Part,React.ReactNode>={title:<b className="fc-t">Clay night</b>,date:<span className="fc-m">Friday 14 June, 19:00</span>,place:<span className="fc-m">Studio 4, Mill Lane</span>,text:<span className="fc-d">Make one bowl and take it home. All tools are here.</span>,btn:<span className="fc-b">Book a seat</span>};
 const okE=edges.length===1,okG=d.inner>=2&&d.outer>=d.inner*2,okO=d.order[0]==='title'&&d.order[4]==='btn'&&d.order[3]==='text';
 return <Lab stage={<div className="fc" style={{['--fc-in' as string]:'22px'}}>{lines&&edges.map(e=><i key={e} className="fc-l" style={{left:22+e}} aria-hidden="true"/>)}
   {d.order.map((p,i)=>{const prev=d.order[i-1];const gap=!prev?0:HEAD.includes(p)&&HEAD.includes(prev)?d.inner:d.outer;return <div key={p} style={{marginLeft:off(p),marginTop:gap}}>{el[p]}</div>})}</div>}>
  <Range label="Pull to one edge" v={s.tidy} set={n=>{setBefore(false);setS({...s,tidy:n})}} min={0} max={100} fmt={n=>n+'%'}/>
  <Range label="Gap inside the group" v={s.inner} set={n=>{setBefore(false);setS({...s,inner:n})}} min={0} max={40} fmt={n=>n+' px'}/>
  <Range label="Gap between groups" v={s.outer} set={n=>{setBefore(false);setS({...s,outer:n})}} min={0} max={60} fmt={n=>n+' px'}/>
  <div className="lx-field"><span>Order</span><ol className="lx-order">{s.order.map((p,i)=><li key={p}><span>{NAME[p]}</span><button type="button" aria-label={`Move ${NAME[p]} up`} disabled={i===0} onClick={()=>move(i,-1)}>↑</button><button type="button" aria-label={`Move ${NAME[p]} down`} disabled={i===4} onClick={()=>move(i,1)}>↓</button></li>)}</ol></div>
  <Tog label="Show the edges" on={lines} set={setLines}/><Tog label="Show the card before" on={before} set={setBefore}/>
  <Checks items={[[okE,edges.length===1?'One shared left edge':edges.length+' different left edges'],[okG,okG?`Groups are clear: ${d.outer} px between, ${d.inner} px inside`:'The outer gap should be at least twice the inner gap'],[okO,okO?'The order answers what, when, where, then act':'Title first, date and place next, then detail, button last']]}/></Lab>}
// ---- 2. No lonely last word --------------------------------------------------------------------------------------------------
type Wrap='wrap'|'balance'|'pretty';
export function linesOf(el:HTMLElement):string[]{const n=el.firstChild;if(!n||n.nodeType!==3)return[];const t=n.textContent||'';const out:string[]=[];let top:number|null=null;const r=document.createRange();let m:RegExpMatchArray|null;const words=[...t.matchAll(/\S+/g)];
 for(m of words){const i=m.index??0;r.setStart(n,i);r.setEnd(n,i+m[0].length);const b=r.getBoundingClientRect?.();if(!b)return[];if(top===null||Math.abs(b.top-top)>4){out.push(m[0]);top=b.top}else out[out.length-1]+=' '+m[0]}
 return out}
export function LastWord(){
 const[text,setText]=useState('Design tools for people who draw every single day');const[w,setW]=useState(62);const[mode,setMode]=useState<Wrap>('wrap');const[ls,setLs]=useState<string[]>([]);const ref=useRef<HTMLHeadingElement>(null);const seek=useRef(true);const box=useRef<HTMLDivElement>(null);
 const read=useCallback(()=>{if(ref.current)setLs(linesOf(ref.current))},[]);
 useLayoutEffect(read,[text,w,mode,read]);
 // Begin with the problem: once the fonts are ready, find a column that really leaves one word alone on this screen.
 useEffect(()=>{let on=true;void document.fonts?.ready.then(()=>{const h=ref.current,c=h?.parentElement;if(!on||!seek.current||!h||!c)return;seek.current=false;const was=c.style.width;for(const x of [62,64,60,66,58,68,56,70,54,72,74,76,78,80,84,88,92,96,100]){c.style.width=x+'%';const l=linesOf(h);if(l.length>1&&l[l.length-1].trim().split(/\s+/).length===1){setW(x);break}}c.style.width=was});return()=>{on=false}},[]);
 useEffect(()=>{void document.fonts?.ready.then(read);if(typeof ResizeObserver==='undefined'||!box.current)return;const o=new ResizeObserver(read);o.observe(box.current);return()=>o.disconnect()},[read]);
 const ok=(v:string)=>typeof CSS!=='undefined'&&!!CSS.supports?.('text-wrap',v);const last=ls[ls.length-1]||'';const n=last.split(' ').filter(Boolean).length;const alone=ls.length>1&&n===1;
 return <Lab stage={<div ref={box} className="lw"><div className="lw-col" style={{width:w+'%'}}><h3 ref={ref} style={{textWrap:mode} as React.CSSProperties}>{text||' '}</h3></div><p className="lx-cap">Column: {w}% of this area. {ls.length} line{ls.length===1?'':'s'}.</p></div>}>
  <Range label="Column width" v={w} set={setW} min={34} max={100} fmt={x=>x+'%'}/>
  <Seg label="text-wrap" v={mode} set={setMode} opts={[['wrap','Normal'],['balance','Balance'],['pretty','Pretty']]}/>
  <label className="lx-text"><span>Your headline</span><input value={text} maxLength={90} onChange={e=>setText(e.target.value)}/></label>
  <Checks items={[[!alone,ls.length<2?'Only one line, so nothing can be lonely':alone?`“${last}” is alone on the last line`:`The last line has ${n} words`]]}/>
  {mode!=='wrap'&&!ok(mode)&&<Note>This browser does not know “{mode}” yet, so it wraps as normal. That is a safe result.</Note>}</Lab>}
// ---- 3. Photo to poster ------------------------------------------------------------------------------------------------------
const CW=600,CH=800;const STEPS:[number,string][]=[[1,'1 Crop'],[2,'2 Drain'],[3,'3 Ink'],[4,'4 Dots'],[5,'5 Words']];
export function PhotoPoster(){
 const cv=useRef<HTMLCanvasElement>(null);const[img,setImg]=useState<HTMLImageElement|null>(null);const[bad,setBad]=useState(false);
 const[st,setSt]=useState(1);const[zoom,setZoom]=useState(1.1);const[x,setX]=useState(50);const[con,setCon]=useState(140);const[ink,setInk]=useState('#1E3A6E');const[dot,setDot]=useState(9);const[txt,setTxt]=useState('OPEN LATE');
 useEffect(()=>{const i=new Image();i.onload=()=>setImg(i);i.onerror=()=>setBad(true);i.src='./samples/u_I_door_1.jpg'},[]);
 useEffect(()=>{const c=cv.current;const g=c?.getContext?.('2d',{willReadFrequently:true});if(!c||!g||!img)return;let dead=false;const draw=()=>{if(dead)return;
   const iw=img.naturalWidth,ih=img.naturalHeight;const base=Math.min(iw/CW,ih/CH)/zoom;const sw=CW*base,sh=CH*base;g.drawImage(img,(iw-sw)*x/100,(ih-sh)*.5,sw,sh,0,0,CW,CH);
   if(st>=2){const d=g.getImageData(0,0,CW,CH);const a=d.data;const k=con/100;const[ir,ig,ib]=hex2rgb(ink),[pr,pg,pb]=hex2rgb(PAPER);const lum=new Float32Array(CW*CH);
    for(let i=0,j=0;i<a.length;i+=4,j++)lum[j]=clamp(((.299*a[i]+.587*a[i+1]+.114*a[i+2])/255-.5)*k+.5,0,1);
    if(st<4){for(let i=0,j=0;i<a.length;i+=4,j++){const t=lum[j];if(st===2)a[i]=a[i+1]=a[i+2]=t*255;else{a[i]=ir+(pr-ir)*t;a[i+1]=ig+(pg-ig)*t;a[i+2]=ib+(pb-ib)*t}}g.putImageData(d,0,0)}
    else{g.fillStyle=PAPER;g.fillRect(0,0,CW,CH);g.fillStyle=ink;const s=dot*2;for(let r=0,y=0;y<CH+s;y+=s*.866,r++)for(let q=r%2?s/2:0;q<CW+s;q+=s){const cx=clamp(Math.round(q),0,CW-1),cy=clamp(Math.round(y),0,CH-1);const v=1-lum[cy*CW+cx];const rad=Math.sqrt(v)*s*.62;if(rad>.4){g.beginPath();g.arc(q,y,rad,0,7);g.fill()}}}}
   if(st>=5){const words=(txt.trim()||'OPEN').toUpperCase().split(/\s+/).slice(0,3);let fs=210;g.font=`900 ${fs}px Archivo, sans-serif`;const w=Math.max(...words.map(t=>g.measureText(t).width));fs=Math.min(230,fs*(CW-72)/w);g.font=`900 ${fs}px Archivo, sans-serif`;g.textBaseline='alphabetic';const h=words.length*fs*.86+56;g.fillStyle=PAPER;g.fillRect(0,CH-h,CW,h);g.fillStyle=ink;words.forEach((t,i)=>g.fillText(t,34,CH-h+18+fs*.8+i*fs*.86))}};
  draw();void document.fonts?.load('900 100px Archivo').then(draw).catch(()=>{});return()=>{dead=true}},[img,st,zoom,x,con,ink,dot,txt]);
 const SAY=['','Crop until one thing is left to look at.','No colour now. Is the door still easy to see? If not, raise the contrast.','Two inks: one dark, one paper. The greys are mixes of both.','Each dot is as big as the picture is dark at that place.','A few big words in one calm band. Done.'];
 return <Lab stage={<div className="pp">{bad?<p className="lx-note">The sample photo could not be loaded.</p>:<canvas ref={cv} width={CW} height={CH} role="img" aria-label={`A photo of a door, step ${st} of 5: ${SAY[st]}`}/>}<p className="lx-cap">Photo: Zeno, Unsplash Licence</p></div>}>
  <Seg label="Step" v={st} set={setSt} opts={STEPS}/>
  <Note>{SAY[st]}</Note>
  <Range label="Crop closer" v={zoom} set={setZoom} min={1} max={3} step={.05} fmt={n=>n.toFixed(2)+'×'}/>
  <Range label="Move left and right" v={x} set={setX} min={0} max={100} fmt={n=>n+'%'}/>
  {st>=2&&<Range label="Contrast" v={con} set={setCon} min={60} max={260} step={5} fmt={n=>n+'%'}/>}
  {st>=3&&<Swatches label="Ink" v={ink} set={setInk} cols={[['#1E3A6E','Deep blue'],['#B23A0E','Burnt orange'],['#1F4D3A','Bottle green'],[INK,'Black']]}/>}
  {st>=4&&<Range label="Dot size" v={dot} set={setDot} min={3} max={26} fmt={n=>n+' px'}/>}
  {st>=5&&<label className="lx-text"><span>Words, up to three</span><input value={txt} maxLength={24} onChange={e=>setTxt(e.target.value)}/></label>}</Lab>}
// ---- 4. Loading and skeletons ------------------------------------------------------------------------------------------------
export function Loading(){
 const[time,setTime]=useState(900);const[wait,setWait]=useState(300);const[same,setSame]=useState(true);const[ph,setPh]=useState<'idle'|'wait'|'skel'|'done'>('idle');const[res,setRes]=useState<{t:number;w:number;jump:number}|null>(null);
 const tm=useRef<ReturnType<typeof setTimeout>[]>([]);const below=useRef<HTMLParagraphElement>(null);const top=useRef<HTMLDivElement>(null);const ys=useRef<number[]>([]);
 useEffect(()=>()=>tm.current.forEach(clearTimeout),[]);
 const y=()=>below.current&&top.current?below.current.getBoundingClientRect().top-top.current.getBoundingClientRect().top:0;
 useLayoutEffect(()=>{if(ph!=='idle')ys.current.push(y());if(ph==='done'){const a=ys.current;setRes({t:time,w:wait,jump:Math.round(Math.max(0,...a.slice(1).map((v,i)=>Math.abs(v-a[i]))))})}},[ph]);// eslint-disable-line react-hooks/exhaustive-deps
 const go=()=>{tm.current.forEach(clearTimeout);ys.current=[];setRes(null);setPh('wait');tm.current=[...(wait<time?[setTimeout(()=>setPh('skel'),wait)]:[]),setTimeout(()=>setPh('done'),time)]};
 const vis=Math.max(0,time-wait);const busy=ph==='wait'||ph==='skel';
 const row=(i:number)=><div key={i} className="ld-r"><i className="ld-i" style={{background:['#F04E18','#1F4D3A','#1E3A6E'][i]}}/><span><b>{['Lemon tart','Rye bread','Plum cake'][i]}</b><small>{['40 minutes','3 hours','1 hour'][i]}</small></span></div>;
 return <Lab stage={<div className="ld" ref={top}><b className="ld-h">Saved recipes</b><div className="ld-list" aria-busy={busy} style={ph==='wait'&&same?{height:196}:undefined}>{ph==='done'||ph==='idle'?[0,1,2].map(row):ph==='skel'?(same?[0,1,2]:[0]).map(i=><div key={i} className="ld-r skl" aria-hidden="true"><i className="ld-i"/><span><b/><small/></span></div>):null}</div><p ref={below} className="ld-f">The line below the list. Watch if it moves.</p>
   <div className="ld-t" role="img" aria-label={`Timeline: nothing for ${Math.min(wait,time)} ms, skeleton for ${vis} ms`}><span style={{flex:Math.min(wait,time)}}>nothing</span>{vis>0&&<span className="s" style={{flex:vis}}>skeleton</span>}</div></div>}>
  <Range label="The data needs" v={time} set={setTime} min={50} max={3000} step={50} fmt={n=>n+' ms'}/>
  <Range label="Wait before the skeleton" v={wait} set={setWait} min={0} max={1000} step={50} fmt={n=>n+' ms'}/>
  <Tog label="Same size as the content" on={same} set={setSame}/>
  <button type="button" className="lx-go" onClick={go}>{busy?'Loading…':ph==='done'?'Load again':'Load'}</button>
  {res?<Checks items={[[res.jump<=1,res.jump<=1?'Nothing jumped':`The line below jumped ${res.jump} px`],[res.t<=res.w||res.t-res.w>=250,res.t<=res.w?'Fast enough: no skeleton was shown':res.t-res.w>=250?`The skeleton was visible for ${res.t-res.w} ms, long enough to read`:`The skeleton flashed for only ${res.t-res.w} ms`]]}/>:<Note>{busy?'Loading…':'Set the times and press Load.'}</Note>}</Lab>}
// ---- 5. Motion basics --------------------------------------------------------------------------------------------------------
type C=[number,number,number,number];
const bz=(a:number,b:number,t:number)=>3*(1-t)*(1-t)*t*a+3*(1-t)*t*t*b+t*t*t;
/** Progress (0 to 1) of a cubic-bezier easing at a moment in time (0 to 1). */
export function ease([x1,y1,x2,y2]:C,x:number){let lo=0,hi=1;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(bz(x1,x2,m)<x)lo=m;else hi=m}return bz(y1,y2,(lo+hi)/2)}
const PRE:[string,string,C][]=[['line','Even',[.33,.33,.67,.67]],['out','Fast start',[.16,.8,.3,1]],['in','Slow start',[.7,0,.84,.2]],['both','Soft both',[.65,0,.35,1]]];
export function MotionBasics(){
 const rm=useRM();const[c,setC]=useState<C>([.33,.33,.67,.67]);const[dur,setDur]=useState(700);const[dist,setDist]=useState(100);const[at,setAt]=useState(0);const svg=useRef<SVGSVGElement>(null);const drag=useRef(-1);const track=useRef<HTMLDivElement>(null);const box=useRef<HTMLDivElement>(null);const[tw,setTw]=useState(400);
 useEffect(()=>{const e=track.current;if(!e||typeof ResizeObserver==='undefined')return;const o=new ResizeObserver(()=>setTw(e.clientWidth));o.observe(e);return()=>o.disconnect()},[]);
 const S=200,pad=26;const Y=(v:number)=>pad+S-v*S,X=(v:number)=>pad+v*S;const px=Math.round((tw-44)*dist/100);
 const setH=(i:number,x:number,y:number)=>setC(o=>{const n=[...o] as C;n[i*2]=Math.round(clamp(x,0,1)*100)/100;n[i*2+1]=Math.round(clamp(y,-.12,1.12)*100)/100;return n});
 const mv=(e:React.PointerEvent)=>{if(drag.current<0)return;const r=svg.current!.getBoundingClientRect();const k=(S+pad*2)/r.width;setH(drag.current,((e.clientX-r.left)*k-pad)/S,1-((e.clientY-r.top)*k-pad)/S)};
 const key=(e:React.KeyboardEvent,i:number)=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d)return;e.preventDefault();const s=e.shiftKey?.1:.02;setH(i,c[i*2]+d[0]*s,c[i*2+1]+d[1]*s)};
 const play=()=>{const to=at?0:1;const el=box.current;if(el?.animate&&!rm)el.animate([{transform:`translateX(${at*px}px)`},{transform:`translateX(${to*px}px)`}],{duration:dur,easing:`cubic-bezier(${c.join(',')})`});setAt(to)};
 const half=ease(c,.5),end=1-ease(c,.85);
 return <Lab stage={<div className="mo"><svg ref={svg} viewBox={`0 0 ${S+pad*2} ${S+pad*2}`} className="mo-c" role="group" aria-label="Easing curve. Time goes right, progress goes up." onPointerMove={mv} onPointerUp={()=>{drag.current=-1}} onPointerCancel={()=>{drag.current=-1}}>
    <rect x={pad} y={pad} width={S} height={S} className="mo-g"/><line x1={X(0)} y1={Y(0)} x2={X(1)} y2={Y(1)} className="mo-d"/>
    <path d={`M${X(0)} ${Y(0)}C${X(c[0])} ${Y(c[1])} ${X(c[2])} ${Y(c[3])} ${X(1)} ${Y(1)}`} className="mo-p"/>
    {[0,1].map(i=><g key={i}><line x1={X(i)} y1={Y(i)} x2={X(c[i*2])} y2={Y(c[i*2+1])} className="mo-h"/><circle data-drag tabIndex={0} role="slider" aria-label={i?'Second handle, the landing':'First handle, the start'} aria-valuemin={-12} aria-valuemax={112} aria-valuenow={Math.round(c[i*2+1]*100)} aria-valuetext={`time ${c[i*2]}, progress ${c[i*2+1]}. Use the arrow keys.`} cx={X(c[i*2])} cy={Y(c[i*2+1])} r={11} className="mo-k" onPointerDown={e=>{drag.current=i;try{svg.current!.setPointerCapture(e.pointerId)}catch{/* older browsers */}}} onKeyDown={e=>key(e,i)}/></g>)}
    <text x={X(1)} y={Y(0)+18} textAnchor="end" className="mo-x">time</text><text x={X(0)+6} y={pad+16} className="mo-x">progress</text></svg>
   <div ref={track} className="mo-t"><div className="mo-m" aria-hidden="true">{Array.from({length:11},(_,i)=><i key={i} style={{left:22+ease(c,i/10)*px}}/>)}</div><div ref={box} className="mo-b" style={{transform:`translateX(${at*px}px)`}}/></div>
   <p className="lx-cap">Each mark is one tenth of the time. Wide gaps are fast, narrow gaps are slow.</p></div>}>
  <button type="button" className="lx-go" onClick={play}>Play</button>
  <Seg label="Start from" v={PRE.find(p=>p[2].join()===c.join())?.[0]||''} set={k=>setC(PRE.find(p=>p[0]===k)![2])} opts={PRE.map(p=>[p[0],p[1]] as [string,string])}/>
  <Range label="Duration" v={dur} set={setDur} min={80} max={1500} step={10} fmt={n=>n+' ms'}/>
  <Range label="Distance" v={dist} set={setDist} min={10} max={100} fmt={()=>px+' px'}/>
  <Checks items={[[dur<=300,dur<=300?'Under 300 ms: it will not hold anyone up':dur+' ms: fine for one big moment, slow for a menu'],[half>=.7,`Half of the time covers ${Math.round(half*100)}% of the way`],[end<=.06&&end>=-.06,end<=.06&&end>=-.06?'It lands softly':'It is still moving fast when it stops']]}/>
  <p className="lx-code"><code>cubic-bezier({c.join(', ')})</code></p>
  {rm&&<Note>Your device asks for less motion, so the box jumps. The marks still show the timing.</Note>}</Lab>}
