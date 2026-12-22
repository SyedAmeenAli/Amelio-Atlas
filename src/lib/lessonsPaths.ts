import {useSyncExternalStore} from 'react';
import {LESSONS} from './lessons';
import {NEW_LESSONS} from './lessons4';
import {RLESSONS} from '../pages/rulesData';
import {keep,read} from './ls';
// ONE list of every lesson, the learning paths built from it, and progress kept on this device.
// A lesson is identified by its address, because a rule and an older written lesson may share an id.
export type Kind='hands-on'|'rule'|'written';
export type LItem={key:string;kind:Kind;id:string;title:string;job:string;tag:string;/** everything a search should match */text:string;/** minutes, estimated from the length of the text */min:number};
/** Reading at 200 words a minute, plus a fixed time for the experiment and the questions. Practice in a studio is not counted. */
export const READ_WPM=200;const EXTRA:Record<Kind,number>={'hands-on':4,rule:3,written:2};
const words=(s:string)=>s.split(/\s+/).filter(Boolean).length;
export const minutesFor=(text:string,kind:Kind)=>Math.max(1,Math.round(words(text)/READ_WPM+EXTRA[kind]));
const TAGS:Record<string,string>={hierarchy:'Layout',contrast:'Colour',proximity:'Layout',grid:'Layout',balance:'Layout',rhythm:'Layout',linelength:'Type',typescale:'Type',targets:'Interface',colourblind:'Colour',thirds:'Layout',motion:'Motion',forms:'Interface',proportion:'Colour'};
const mk=(key:string,kind:Kind,id:string,title:string,job:string,tag:string,text:string):LItem=>({key,kind,id,title,job,tag,text,min:minutesFor(text,kind)});
export const ALL:LItem[]=[
 ...NEW_LESSONS.map(l=>mk('/learn/'+l.id,'hands-on',l.id,l.title,l.job,l.tag,[l.title,l.job,...l.idea,l.why,l.exp.title,l.exp.goal,...l.mistakes.flatMap(m=>[m.no,m.yes,m.why]),l.practice.task,...l.practice.steps,...l.quiz.flatMap(q=>[q.q,...q.options.flat()]),...l.keep].join(' '))),
 ...RLESSONS.map(l=>mk('/rules/'+l.id,'rule',l.id,l.title,l.def,TAGS[l.id]||l.topic,[l.title,l.def,l.ideaTitle,...l.factors.flat(),l.observe.caption,l.observe.note,l.quiz.q,...l.quiz.items.map(i=>i.why),...l.takeaways].join(' '))),
 ...LESSONS.map(l=>mk('/learn/'+l.id,'written',l.id,l.title,l.job+'.',TAGS[l.id]||'Layout',[l.title,l.job,l.define,l.why,l.solves,...l.steps,l.use,l.avoid,l.tradeoffs,...l.cases.map(c=>c.title+' '+c.text),...l.mistakes,l.exercise].join(' ')))];
/** Other words people may search for, by address. */
export const EXTRA_WORDS:[string,string][]=NEW_LESSONS.map(l=>['/learn/'+l.id,l.words]);
export const itemFor=(key:string)=>ALL.find(x=>x.key===key);
/** Written lessons that share their subject with a rule. They stay available, but the rule is the main version. */
export const OLDER=ALL.filter(x=>x.kind==='written'&&RLESSONS.some(r=>r.id===x.id));
export const MAIN=ALL.filter(x=>!OLDER.includes(x));
export type Path={id:string;name:string;blurb:string;keys:string[]};
export const PATHS:Path[]=[
 {id:'start',name:'Start here',blurb:'Six ideas behind every good layout. Begin with one messy card.',keys:['/learn/fix-a-card','/rules/hierarchy','/rules/proximity','/rules/grid','/rules/contrast','/rules/balance']},
 {id:'interface',name:'Interface',blurb:'Buttons, forms, touch and all the states people really see.',keys:['/learn/spacing-system','/learn/button-states','/learn/targets','/learn/touch-design','/learn/forms','/learn/form-errors','/learn/interface-text','/learn/five-states']},
 {id:'type-colour',name:'Type and colour',blurb:'Text that is easy to read, and colours that do a job.',keys:['/learn/type-and-measure','/learn/typescale','/learn/linelength','/learn/last-word','/learn/screen-colour','/learn/colourblind','/learn/proportion']},
 {id:'brand',name:'Brand',blurb:'From one small mark to a whole family of things.',keys:['/learn/logo-basics','/rules/rhythm','/learn/brand-guidelines','/learn/visual-metaphors','/learn/photo-to-poster']},
 {id:'motion',name:'Motion',blurb:'Movement that explains, and knows when to stay still.',keys:['/learn/motion-basics','/learn/motion','/learn/page-transitions','/learn/loading-states','/learn/focus-and-motion']},
 {id:'presenting',name:'Presenting',blurb:'Frame it, show it and get a decision.',keys:['/learn/thirds','/learn/product-3d','/learn/client-presentation']}];
export const pathOf=(key:string)=>PATHS.find(p=>p.keys.includes(key));
export const pathMin=(p:Path)=>p.keys.reduce((n,k)=>n+(itemFor(k)?.min||0),0);
export const hm=(m:number)=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'');
// ---- progress (a small preference in localStorage) ----
export const LK='atlas.lessons',RK='atlas.rules.progress';const EV='atlas-lessons';
/** The three things a hands-on lesson asks for: use the experiment, answer the questions, open the practice. */
export type Part='try'|'check'|'make';export const PARTS:Part[]=['try','check','make'];
export type Prog={last?:string;parts:Record<string,Part[]>;done:Record<string,number>};
const parse=<T,>(s:string|null,d:T):T=>{try{const v=JSON.parse(s||'');return v&&typeof v==='object'?v:d}catch{return d}};
export const getProg=():Prog=>{const p=parse<Partial<Prog>>(read(LK),{});return{last:typeof p.last==='string'?p.last:undefined,parts:p.parts||{},done:p.done||{}}};
const put=(p:Prog)=>{keep(LK,p);window.dispatchEvent(new Event(EV))};
export const setLast=(key:string)=>{const p=getProg();if(p.last!==key)put({...p,last:key})};
export function markPart(key:string,part:Part){const p=getProg();const a=p.parts[key]||[];if(a.includes(part))return;const n=[...a,part];put({...p,last:key,parts:{...p.parts,[key]:n},done:PARTS.every(x=>n.includes(x))?{...p.done,[key]:Date.now()}:p.done})}
/** Written lessons have one step: you say that you tried the practice. */
export function setDone(key:string,on:boolean){const p=getProg();const{[key]:_,...rest}=p.done;put({...p,last:key,done:on?{...rest,[key]:Date.now()}:rest})}
export function resetLesson(key:string){const p=getProg();const{[key]:_a,...parts}=p.parts;const{[key]:_b,...done}=p.done;put({...p,parts,done})}
export const touchRules=()=>window.dispatchEvent(new Event(EV));
export type Status='done'|'started'|'new';
export function statusOf(key:string,p:Prog=getProg(),rules=parse<Record<string,boolean[]>>(read(RK),{})):Status{
 if(key.startsWith('/rules/')){const n=(rules[key.slice(7)]||[]).filter(Boolean).length;return n>=5?'done':n?'started':'new'}
 return p.done[key]?'done':(p.parts[key]||[]).length?'started':'new'}
/** Where to go on: the last opened lesson if it is not finished, otherwise the next unfinished one in the same path. */
export function nextUp(p:Prog=getProg()):LItem|undefined{
 if(!p.last)return;const it=itemFor(p.last);if(!it)return;if(statusOf(p.last,p)!=='done')return it;
 const path=pathOf(p.last);if(!path)return;const i=path.keys.indexOf(p.last);
 const k=[...path.keys.slice(i+1),...path.keys.slice(0,i)].find(x=>statusOf(x,p)!=='done');return k?itemFor(k):undefined}
const snap=()=>(read(LK)||'')+'|'+(read(RK)||'');
const sub=(f:()=>void)=>{window.addEventListener(EV,f);window.addEventListener('storage',f);return()=>{window.removeEventListener(EV,f);window.removeEventListener('storage',f)}};
/** Re-renders when progress changes, here or in another tab. */
export function useProgress(){useSyncExternalStore(sub,snap,()=>'');const p=getProg();return{p,st:(k:string)=>statusOf(k,p),next:nextUp(p)}}
