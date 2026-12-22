// Focus timer. It stores when it ends, not how long is left, so it stays right after a reload or when the tab sleeps.
import {useEffect,useState} from 'react';
import {keep,read} from './ls';
export type Timer={min:number;end?:number;left?:number;label?:string;plan?:string;task?:string;done?:number};
const K='atlas.planner.timer',EV='atlas-planner-timer';
export function getTimer():Timer{try{const t=JSON.parse(read(K)||'{}');const min=Number(t.min);const n=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)?v:undefined;const o:Timer={min:min>=1&&min<=180?Math.round(min):25,end:n(t.end),left:n(t.left),done:n(t.done),label:typeof t.label==='string'?t.label:undefined,plan:typeof t.plan==='string'?t.plan:undefined,task:typeof t.task==='string'?t.task:undefined};
  return o.end&&o.end<=Date.now()?{...o,end:undefined,left:undefined,done:o.end}:o}catch{return{min:25}}}
const put=(t:Timer)=>{keep(K,t);window.dispatchEvent(new Event(EV))};
export const startTimer=(x:Partial<Timer>={})=>{const t={...getTimer(),...x};put({...t,end:Date.now()+(x.min||!t.left?t.min*60000:t.left),left:undefined,done:undefined})};
export const pauseTimer=()=>{const t=getTimer();if(t.end)put({...t,left:Math.max(1000,t.end-Date.now()),end:undefined})};
export const resetTimer=()=>put({min:getTimer().min});
export const setLength=(min:number)=>put({...getTimer(),min,end:undefined,left:undefined,done:undefined});
export const clock=(ms:number)=>{const s=Math.max(0,Math.ceil(ms/1000));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
export function useTimer(){const[t,set]=useState(getTimer);const[now,tick]=useState(Date.now);
 useEffect(()=>{const f=()=>{set(getTimer());tick(Date.now())};window.addEventListener(EV,f);window.addEventListener('storage',f);document.addEventListener('visibilitychange',f);return()=>{window.removeEventListener(EV,f);window.removeEventListener('storage',f);document.removeEventListener('visibilitychange',f)}},[]);
 useEffect(()=>{if(!t.end)return;const i=setInterval(()=>{tick(Date.now());if(t.end&&t.end<=Date.now()){const d=getTimer();put(d);set(d)}},500);return()=>clearInterval(i)},[t.end]);
 return{t,left:t.end?t.end-now:t.left??t.min*60000}}
