// The parts Choose a Look and Colour Combinations share: your words, what to make, and the letters.
import {useEffect,useState} from 'react';
import {Fmt,FMTS,Words} from '../lib/looks';import {keep,read} from '../lib/ls';import {loadFont} from '../lib/pack';
export const LOOKS_KEY='atlas.looks';export const DEF:Words={title:'Monsoon Tea',line:'Slow mornings, since 1962',btn:'Visit us'};
const obj=()=>{try{return JSON.parse(read(LOOKS_KEY)||'{}')||{}}catch{return{}}};
export const readWords=():Words=>{const w=obj().w;return{title:typeof w?.title==='string'?w.title:DEF.title,line:typeof w?.line==='string'?w.line:DEF.line,btn:typeof w?.btn==='string'?w.btn:DEF.btn}};
export const keepWords=(w:Words)=>keep(LOOKS_KEY,{...obj(),w});
export const tidy=(w:Words):Words=>({title:w.title.trim()||DEF.title,line:w.line.trim(),btn:w.btn.trim()||DEF.btn});
/** Pictures are drawn again once their letters have arrived. */
export const useFonts=(slugs:string[])=>{const[,set]=useState(0);const k=[...new Set(slugs)].sort().join();useEffect(()=>{let on=true;let t=0;k.split(',').forEach(f=>loadFont(f).then(()=>{if(on&&!t)t=window.setTimeout(()=>{t=0;if(on)set(n=>n+1)},60)}));return()=>{on=false;clearTimeout(t)}},[k])};
export function WordsRow({w,set}:{w:Words;set:(w:Words)=>void}){return <div className="lk-words"><label>Name or title<input value={w.title} maxLength={60} onChange={e=>set({...w,title:e.target.value})}/></label><label>One line under it<input value={w.line} maxLength={90} onChange={e=>set({...w,line:e.target.value})}/></label><label>Button<input value={w.btn} maxLength={24} onChange={e=>set({...w,btn:e.target.value})}/></label></div>}
export function Kinds<K extends string=Fmt>({f,set,all=FMTS as unknown as {id:K;t:string}[],label='What to make'}:{f:K;set:(f:K)=>void;all?:{id:K;t:string}[];label?:string}){return <div className="lb-seg" role="group" aria-label={label}>{all.map(x=><button type="button" key={x.id} aria-pressed={f===x.id} onClick={()=>set(x.id)}>{x.t}</button>)}</div>}
