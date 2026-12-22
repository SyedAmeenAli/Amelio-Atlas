// The top of every studio's first page: its name, one plain sentence, and a few big ways to start. The same everywhere, so learning one teaches all.
import {useState} from 'react';import type {ReactNode} from 'react';
import '../studiotop.css';
import Icon from './Icons';
export type Way={t:string;s:string;art?:ReactNode;on?:()=>void;href?:string;main?:boolean;pressed?:boolean};
export default function StudioTop({name,lead,ways,last,children,over,tight}:{tight?:boolean;name:string;lead:string;ways?:Way[];last?:{title:string;on:()=>void}|null;children?:ReactNode;over?:string|false}){
 return <><header className="st-top"><div><h1>{name}{!name.endsWith('?')&&<i>.</i>}</h1><p>{lead}</p></div>{last&&<button type="button" className="st-last" onClick={last.on}><small>Carry on with</small><b>{last.title}</b><Icon n="arrow" s={16}/></button>}</header>
  {children}
  {!!ways?.length&&<section className={"st-ways"+(tight?" tight":"")} aria-label="Ways to start" style={{['--n' as string]:ways.length}}>{ways.map(w=>{const c='st-way'+(w.main?' main':'')+(w.art?'':' plain');const x=<>{w.art&&<span className="st-art" aria-hidden="true">{w.art}</span>}<span className="st-tx"><b>{w.t}</b><small>{w.s}</small></span></>;return w.href?<a key={w.t} className={c} href={w.href}>{x}</a>:<button type="button" key={w.t} className={c} aria-pressed={w.pressed} onClick={w.on}>{x}</button>})}</section>}
  {over&&<div className="st-over" aria-hidden="true">{over}</div>}</>}
/** Things that are useful sometimes. Closed until asked for, and only built then. */
export function Fold({t,s,children,open}:{t:string;s?:string;children:ReactNode|(()=>ReactNode);open?:boolean}){const[o,setO]=useState(!!open);return <details className="st-fold" open={open} onToggle={e=>setO(e.currentTarget.open)}><summary><b>{t}</b>{s&&<span>{s}</span>}</summary><div>{typeof children==='function'?(o?children():null):children}</div></details>}
