import {useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import {Checks,INK,Lab,Note,Range,Seg,Swatches,Tog,hsl,useRM} from './Kit';
import {ratio} from '../../lib/colour';
// ---- 6. Page transitions -----------------------------------------------------------------------------------------------------
type Kind='none'|'fade'|'push'|'grow';
const ROOMS:[string,string,string][]=[['Harbour','#1E3A6E','Boats, ropes and cold light.'],['Bakery','#F04E18','Flour, heat and early hours.'],['Forest','#1F4D3A','Bark, rain and green shade.']];
export function PageMoves(){
 const rm=useRM();const[k,setK]=useState<Kind>('push');const[ms,setMs]=useState(360);const[rev,setRev]=useState(true);const[open,setOpen]=useState<number|null>(null);const[from,setFrom]=useState(0);
 const page=useRef<HTMLDivElement>(null);const list=useRef<HTMLDivElement>(null);const wrap=useRef<HTMLDivElement>(null);const cards=useRef<(HTMLButtonElement|null)[]>([]);const back=useRef<HTMLButtonElement>(null);const first=useRef(true);const busy=useRef(false);
 const frames=(i:number):[Keyframe[],Keyframe[]|null]=>{
  if(k==='none')return[[{opacity:1},{opacity:1}],null];
  if(k==='fade'||rm)return[[{opacity:0},{opacity:1}],null];
  if(k==='push')return[[{transform:'translateX(100%)'},{transform:'none'}],[{transform:'none'},{transform:'translateX(-30%)'}]];
  const a=wrap.current!.getBoundingClientRect(),b=cards.current[i]!.getBoundingClientRect();
  return[[{clipPath:`inset(${b.top-a.top}px ${a.right-b.right}px ${a.bottom-b.bottom}px ${b.left-a.left}px round 10px)`},{clipPath:'inset(0px 0px 0px 0px round 0px)'}],null]};
 const dur=k==='none'?1:rm?120:ms;const o:KeyframeAnimationOptions={duration:dur,easing:'cubic-bezier(.2,.8,.2,1)',fill:'none'};
 useLayoutEffect(()=>{if(first.current){first.current=false;return}if(open!==null){const[p,l]=frames(open);page.current?.animate?.(p,o);if(l)list.current?.animate?.(l,o);back.current?.focus({preventScroll:true})}},[open]);// eslint-disable-line react-hooks/exhaustive-deps
 const close=()=>{if(open===null||busy.current)return;const i=open;const fin=()=>{busy.current=false;setOpen(null);setTimeout(()=>cards.current[i]?.focus({preventScroll:true}),0)};const el=page.current;if(!el?.animate){fin();return}
  const[p,l]=frames(i);busy.current=true;const wrong:Keyframe[]=k==='push'&&!rm?[{transform:'none'},{transform:'translateX(-100%)'}]:k==='grow'&&!rm?[{transform:'none'},{transform:'translateY(100%)'}]:[...p].reverse();
  const a=el.animate(rev?[...p].reverse():wrong,{...o,fill:'forwards'});if(rev&&l)list.current?.animate?.([...l].reverse(),o);a.onfinish=fin;a.oncancel=fin};
 const SAY:Record<Kind,string>={none:'A hard cut. It is fast, but the person has to work out what changed.',fade:'It says “something changed”, but not where you are. Good for tabs and for less motion.',push:'It says “one step forward”. Good for lists, steps and settings.',grow:'It says “you are inside this thing”. Good for photos and cards.'};
 return <Lab stage={<div className="pm" ref={wrap}><div ref={list} className="pm-s" inert={open!==null}><b className="pm-h">Places</b>{ROOMS.map(([n,c],i)=><button key={n} type="button" ref={e=>{cards.current[i]=e}} className="pm-c" onClick={()=>{if(!busy.current){setFrom(i);setOpen(i)}}}><i style={{background:c}} aria-hidden="true"/><span>{n}</span></button>)}</div>
   {open!==null&&<div ref={page} className="pm-s pm-d"><div className="pm-hero" style={{background:ROOMS[from][1]}}><button ref={back} type="button" className="pm-back" onClick={close}>← Back</button></div><b className="pm-h">{ROOMS[from][0]}</b><p>{ROOMS[from][2]}</p></div>}</div>}>
  <Seg label="Style" v={k} set={setK} opts={[['none','None'],['fade','Fade'],['push','Push'],['grow','Grow']]}/>
  <Range label="Duration" v={ms} set={setMs} min={100} max={1200} step={20} fmt={n=>n+' ms'} off={k==='none'}/>
  <Tog label="Back plays in reverse" on={rev} set={setRev}/>
  <Note>{SAY[k]}</Note>
  {!rev&&<Note>Going back now moves the wrong way. After two taps, the map in your head is gone.</Note>}
  {rm&&<Note>Your device asks for less motion, so every style becomes a short fade.</Note>}</Lab>}
// ---- 7. Button states --------------------------------------------------------------------------------------------------------
const FILL:[string,string][]=[[INK,'Ink'],['#F04E18','Orange'],['#1F6B4F','Green'],['#2448C8','Blue'],['#EAC9A6','Sand']];
const bestOn=(bg:string)=>ratio(INK,bg)>=ratio('#FFFFFF',bg)?INK:'#FFFFFF';
export function ButtonStates(){
 const[r,setR]=useState(12);const[h,setH]=useState(36);const[f,setF]=useState('#F04E18');const[lab,setLab]=useState('Book a seat');const[st,setSt]=useState<'rest'|'load'|'done'>('rest');const t=useRef<ReturnType<typeof setTimeout>[]>([]);useEffect(()=>()=>t.current.forEach(clearTimeout),[]);
 const go=()=>{if(st!=='rest')return;setSt('load');t.current=[setTimeout(()=>setSt('done'),1300),setTimeout(()=>setSt('rest'),2900)]};
 const fg=bestOn(f),c=ratio(fg,f);const v={['--bs-r' as string]:r+'px',['--bs-h' as string]:h+'px',['--bs-f' as string]:f,['--bs-t' as string]:fg,['--bs-m' as string]:ratio(fg,'#FFFFFF')>3?'#FFFFFF':ratio(f,'#000000')<1.5?'#8A8176':'#000000'} as React.CSSProperties;const name=lab.trim()||'Button';
 const S:[string,string,string][]=[['rest','Rest',name],['hover','Hover',name],['focus','Focus',name],['press','Pressed',name],['off','Disabled',name],['load','Loading','Booking…'],['done','Done','✓ Booked']];
 return <Lab stage={<div className="bs" style={v}><div className="bs-live"><p className="lx-cap">The real button. Hover it, tab to it, press it.</p><button type="button" className={'bs-b real '+(st==='rest'?'':st)} aria-disabled={st!=='rest'} onClick={go}><span aria-live="polite">{st==='load'?'Booking…':st==='done'?'✓ Booked':name}</span></button></div>
   <ul className="bs-set" aria-label="The whole set">{S.map(([k,n,t2])=><li key={k}><span className={'bs-b '+k} aria-hidden="true">{t2}</span><em>{n}</em></li>)}</ul></div>}>
  <label className="lx-text"><span>Label</span><input value={lab} maxLength={18} onChange={e=>setLab(e.target.value)}/></label>
  <Swatches label="Colour" cols={FILL} v={f} set={setF}/>
  <Range label="Height" v={h} set={setH} min={24} max={64} fmt={n=>n+' px'}/>
  <Range label="Corners" v={r} set={n=>setR(n)} min={0} max={32} fmt={n=>n+' px'}/>
  <Checks items={[[h>=44,h>=44?h+' px high: comfortable for a finger':h+' px high: fine for a mouse, small for a finger (44 is comfortable)'],[c>=4.5,`Label contrast ${c.toFixed(1)} : 1${c>=4.5?'':', it needs 4.5'}`],[lab.trim().split(/\s+/).filter(Boolean).length>=2,'The label says what will happen, in two words or more']]}/>
  <Note>The label switches between ink and white, whichever is easier to read.</Note></Lab>}
// ---- 8. Kind errors ----------------------------------------------------------------------------------------------------------
type When='type'|'leave'|'send';type FK='mail'|'code';
export function FormErrors(){
 const[when,setWhen]=useState<When>('type');const[kind,setKind]=useState<'vague'|'kind'>('vague');const[v,setV]=useState<Record<FK,string>>({mail:'',code:''});const[show,setShow]=useState<Record<FK,boolean>>({mail:false,code:false});const[sent,setSent]=useState(false);const[early,setEarly]=useState(0);const id=useId();
 const err=(k:FK,x=v[k]):string=>{const t=x.trim();if(k==='mail'){if(!t)return kind==='vague'?'Required':'Add your email so we can send the ticket.';if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(t))return kind==='vague'?'Invalid input':t.includes('@')?'Finish the part after @, like sam@mail.com.':'An email needs an @, like sam@mail.com.'}
  else{const n=t.replace(/\D/g,'').length;if(!t)return kind==='vague'?'Required':'Add the 6-digit code from your letter.';if(n!==6||/\D/.test(t))return kind==='vague'?'Invalid input':/\D/.test(t)?'Use numbers only, like 204518.':`The code has 6 digits. You typed ${n}.`}return''};
 const type=(k:FK,x:string)=>{setSent(false);setV({...v,[k]:x});const e=!!err(k,x);if(when==='type'){setShow({...show,[k]:true});if(e)setEarly(early+1)}else if(show[k]&&!e)setShow({...show,[k]:false})};
 const F=(k:FK,label:string,hint:string)=>{const e=show[k]?err(k):'';return <div className="fe-f"><label htmlFor={id+k}>{label}</label><span id={id+k+'h'} className="fe-h">{hint}</span><input id={id+k} value={v[k]} autoComplete="off" inputMode={k==='code'?'numeric':'email'} spellCheck={false} aria-invalid={!!e} aria-describedby={id+k+'h '+id+k+'e'} onChange={q=>type(k,q.target.value)} onBlur={()=>{if(when==='leave'&&v[k])setShow({...show,[k]:true})}}/><span id={id+k+'e'} className="fe-e" aria-live="polite">{e&&<><i aria-hidden="true">!</i>{e}</>}</span></div>};
 const send=(e:React.FormEvent)=>{e.preventDefault();const bad=(['mail','code'] as FK[]).filter(k=>err(k));setShow({mail:true,code:true});setSent(!bad.length);if(bad.length)document.getElementById(id+bad[0])?.focus()};
 const pick=(w:When)=>{setWhen(w);setShow({mail:false,code:false});setEarly(0);setSent(false)};
 return <Lab stage={<form className="fe" onSubmit={send} noValidate><b className="fe-t">Collect your ticket</b>{F('mail','Email','We send the ticket here')}{F('code','Booking code','6 digits')}<button className="lx-go" type="submit">Get my ticket</button><p className="fe-ok" role="status">{sent?'Done. This is a demo, so nothing was sent.':''}</p></form>}>
  <Seg label="Check" v={when} set={pick} opts={[['type','While typing'],['leave','On leaving'],['send','On sending']]}/>
  <Seg label="Message" v={kind} set={setKind} opts={[['vague','Vague'],['kind','Helpful']]}/>
  <Note>{when==='type'?`You were interrupted ${early} time${early===1?'':'s'} while typing. Type a correct email and watch the number.`:when==='leave'?'The field waits until you leave it. The error disappears as soon as the text is right.':'Nothing is said until you press the button. Then the cursor goes to the first problem.'}</Note>
  <Note>What you type stays on this page and is not saved.</Note></Lab>}
// ---- 9. Five states ----------------------------------------------------------------------------------------------------------
type FS='empty'|'load'|'error'|'few'|'full';
const FOOD=['Lemon tart','Rye bread','Plum cake with walnuts and a very long name','Soup','Pickled beans','Flat bread','Rice pudding','Onion pie'];
export function FiveStates(){
 const[s,setS]=useState<FS>('empty');const[care,setCare]=useState(false);const[n,setN]=useState(40);const[q,setQ]=useState('');const count=s==='full'?n:4;
 const items=Array.from({length:count},(_,i)=>FOOD[i%FOOD.length]+(i>=FOOD.length?' '+(Math.floor(i/FOOD.length)+1):'')).filter(t=>!care||s!=='full'||t.toLowerCase().includes(q.trim().toLowerCase()));
 const SAY:Record<FS,[string,string]>={empty:['The screen looks broken. Nobody knows what to do here.','It says what will live here and offers one way to begin.'],load:['A lonely word. How long? What is coming?','The shape of the list is already there, so nothing will jump.'],error:['A code for the developer. Are my recipes gone?','It calms the first fear, then offers a way on.'],few:['Four items. The version everybody designs.','Long names wrap instead of being cut off.'],full:[`${n} items with no way to find one.`,'A count and a search. The list can grow.']};
 return <Lab stage={<div className={'fs'+(care?' care':'')}><b className="fs-h">Saved recipes{care&&s==='full'&&<small>{items.length} of {n}</small>}</b><div className="fs-b" role="region" aria-label="Example screen" tabIndex={0}>
   {s==='empty'&&(care?<div className="fs-m"><i className="fs-pl" aria-hidden="true"/><b>Your recipes will live here</b><p>Save one and it stays, even without internet.</p><span className="fs-a">Add a recipe</span></div>:<p className="fs-x">No data</p>)}
   {s==='load'&&(care?<ul aria-label="Loading">{[0,1,2,3].map(i=><li key={i} className="skl"><i/><span/></li>)}</ul>:<p className="fs-x">Loading</p>)}
   {s==='error'&&(care?<div className="fs-m"><b>We could not load your recipes</b><p>They are safe. Check your connection and try again.</p><span className="fs-a">Try again</span></div>:<p className="fs-x">Error 503</p>)}
   {(s==='few'||s==='full')&&<>{care&&s==='full'&&<input className="fs-q" value={q} onChange={e=>setQ(e.target.value)} placeholder="Find a recipe" aria-label="Find a recipe in the example"/>}<ul>{items.map((t,i)=><li key={i}><i aria-hidden="true"/><span>{t}</span></li>)}</ul>{!items.length&&<p className="fs-x">Nothing matches “{q}”.</p>}</>}</div></div>}>
  <Seg label="State" v={s} set={setS} opts={[['empty','Empty'],['load','Loading'],['error','Error'],['few','A few'],['full','Full']]}/>
  <Tog label="Cared for" on={care} set={setCare}/>
  <Range label="Items when full" v={n} set={setN} min={8} max={120} off={s!=='full'}/>
  <Note>{SAY[s][care?1:0]}</Note></Lab>}
// ---- 10. Colour on real screens ----------------------------------------------------------------------------------------------
export function ScreenColour(){
 const[dark,setDark]=useState(false);const[q,setQ]=useState(64);const[l,setL]=useState(84);const[a,setA]=useState(52);const[lab,setLab]=useState<'#FFFFFF'|typeof INK>('#FFFFFF');const[sun,setSun]=useState(false);const[grey,setGrey]=useState(false);
 const bg=dark?'#1F1D1A':'#FBF7F0',tx=dark?'#F3EBDF':'#171513',quiet=hsl(32,8,q),line=hsl(32,10,l),act=hsl(16,88,a);
 const P:[string,string,string,number][]=[['Text on background',tx,bg,4.5],['Quiet text on background',quiet,bg,4.5],['Field edge on background',line,bg,3],['Label on the action',lab,act,4.5]];
 return <Lab stage={<div className="sc-w"><div className="sc" aria-hidden="true" style={{background:bg,color:tx,filter:grey?'grayscale(1)':undefined}}><b>Where to?</b><small style={{color:quiet}}>Trains leave every 20 minutes</small><span className="sc-f" style={{borderColor:line,color:quiet}}>From</span><span className="sc-f" style={{borderColor:line}}>Harbour</span><span className="sc-a" style={{background:act,color:lab}}>Find trains</span>{sun&&<i className="sc-sun"/>}</div>
   <table className="sc-t"><caption className="lx-sr">Contrast of each pair</caption><thead><tr><th scope="col">Pair</th><th scope="col">Ratio</th><th scope="col">Needs</th></tr></thead><tbody>{P.map(([n,x,y,need])=>{const r=ratio(x,y);return <tr key={n}><th scope="row"><i style={{background:y}} aria-hidden="true"><b style={{background:x}}/></i>{n}</th><td>{r.toFixed(1)}</td><td className={r>=need?'ok':'no'}>{need} · {r>=need?'pass':'fail'}</td></tr>})}</tbody></table></div>}>
  <Range label="Quiet text, lightness" v={q} set={setQ} min={10} max={95} fmt={n=>n+'%'}/>
  <Range label="Field edge, lightness" v={l} set={setL} min={10} max={95} fmt={n=>n+'%'}/>
  <Range label="Action colour, lightness" v={a} set={setA} min={20} max={80} fmt={n=>n+'%'}/>
  <Seg label="Label on the action" v={lab} set={setLab} opts={[['#FFFFFF','White'],[INK,'Ink']]}/>
  <Tog label="Dark mode" on={dark} set={setDark}/><Tog label="Only greys" on={grey} set={setGrey}/><Tog label="Bright sun on the screen (rough idea)" on={sun} set={setSun}/>
  <Note>{(()=>{const n=P.filter(([,x,y,k])=>ratio(x,y)<k).length;return n?`${n} pair${n===1?'':'s'} still fail${n===1?'s':''}.`:'All four pairs pass in '+(dark?'dark':'light')+' mode. Now try the other one.'})()}</Note></Lab>}
