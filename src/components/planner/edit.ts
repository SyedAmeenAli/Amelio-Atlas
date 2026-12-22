import {useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {Autosave,useAutosave} from '../../lib/autosave';
import {Op,Plan,applyOp} from '../../lib/planner';
import {dropQueued,onQueue,queued,savePlan} from '../../lib/plannerStore';
// The open plan: current version, undo and redo, and autosave with a visible state.
export type Change=(p:Plan)=>Plan;
export type Ed={id:string;plan:Plan;/** Changes the plan. Changes with the same `key` made close together count as one step for Undo. */set:(f:Change,key?:string)=>void;now:()=>Plan;undo:()=>void;redo:()=>void;canUndo:boolean;canRedo:boolean;st:'saved'|'saving'|'failed';retry:()=>void;take:(o:Op)=>void;/** stops saving, because the plan is being moved to Trash */close:()=>void};
/** Versions the browser refused to save. They wait here until a save works, so leaving a plan and coming back loses nothing. */
const unsaved=new Map<string,Plan>();
/** Editors that were left with a failed save. Once a later save works they look again, find nothing to do, and stop counting as failed. */
const stuck=new Map<string,(()=>void)[]>();
const settle=(id:string)=>{unsaved.delete(id);const l=stuck.get(id);stuck.delete(id);l?.forEach(f=>f())};
export function useEditor(id:string,saved:Plan,ops:string[]):Ed{
 const[first]=useState(()=>unsaved.get(id)??saved);const[plan,setPlan]=useState(first);const[st,setSt]=useState<Ed['st']>(first===saved?'saved':'failed');const cur=useRef(first);
 // Runs before the cleanup inside useAutosave: a save that already failed is tried once more on leaving, and then offers "Try again".
 const tried=useRef<Plan|null>(null);const left=useRef(false);const au=useRef<Autosave|null>(null);
 useLayoutEffect(()=>{left.current=false;if(unsaved.has(id))au.current?.later(0);return()=>{left.current=true;if(unsaved.has(id)){const a=au.current;a?.later(0);stuck.set(id,[...(stuck.get(id)||[]),()=>a?.later(0)])}}},[id]);
const h=useRef({past:[] as Plan[],next:[] as Plan[],key:'',t:0});const waiting=useRef(ops);const off=useRef(false);
 const auto=useAutosave(async()=>{if(off.current)return true;const p=cur.current,ks=waiting.current;/* a newer version was saved since */if(left.current&&tried.current===p&&unsaved.get(id)!==p)return true;setSt('saving');try{await savePlan(id,p);settle(id);if(ks.length){await dropQueued(ks);waiting.current=waiting.current.filter(k=>!ks.includes(k))}if(cur.current===p)setSt('saved');return true}catch{tried.current=p;unsaved.set(id,p);setSt('failed');return false}},600);au.current=auto;
 const put=useCallback((p:Plan)=>{cur.current=p;setPlan(p);setSt(s=>s==='failed'?s:'saving');auto.later()},[auto]);
 const set=useCallback((f:Change,key='')=>{const a=cur.current,b=f(a);if(b===a)return;const s=h.current,t=Date.now();if(!key||key!==s.key||t-s.t>1500){s.past.push(a);if(s.past.length>200)s.past.shift()}s.next=[];s.key=key;s.t=t;put(b)},[put]);
 const undo=useCallback(()=>{const s=h.current,p=s.past.pop();if(!p)return;s.next.push(cur.current);s.key='';put(p)},[put]);
 const redo=useCallback(()=>{const s=h.current,p=s.next.pop();if(!p)return;s.past.push(cur.current);s.key='';put(p)},[put]);
 const take=useCallback((o:Op)=>{waiting.current=[...waiting.current,o.k];set(p=>applyOp(p,o))},[set]);const now=useCallback(()=>cur.current,[]);
 useEffect(()=>{if(waiting.current.length)auto.later(0);let busy=false;const f=async()=>{if(busy)return;busy=true;try{for(const q of await queued(id))if(!waiting.current.includes(q.op.k))take(q.op)}catch{/* tried again at the next message */}finally{busy=false}};return onQueue(()=>void f())},[id,auto,take]);
 const n=h.current;return useMemo(()=>({id,plan,set,now,undo,redo,canUndo:n.past.length>0,canRedo:n.next.length>0,st,retry:()=>auto.later(0),take,close:()=>{off.current=true;unsaved.delete(id);auto.cancel()}}),[id,plan,set,now,undo,redo,st,auto,take,n])}
/** The local day. Changes by itself after midnight or when the tab comes back. */
export function useToday(day:()=>string){const[d,set]=useState(day);useEffect(()=>{const f=()=>set(day());const t=setInterval(f,30000);document.addEventListener('visibilitychange',f);return()=>{clearInterval(t);document.removeEventListener('visibilitychange',f)}},[day]);return d}
/** Whether a screen width rule holds now. */
export function useMedia(q:string){const[m,set]=useState(()=>matchMedia(q).matches);useEffect(()=>{const l=matchMedia(q);const f=()=>set(l.matches);f();l.addEventListener('change',f);return()=>l.removeEventListener('change',f)},[q]);return m}
