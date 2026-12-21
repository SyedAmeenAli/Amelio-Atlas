import '../masthead.css';
// The one shared header. Text links only: there is no MENU button anywhere. On phones the four links drop to a second row.
// `railToggle` (rail pages only) renders a plain unlabelled icon that opens the real sidebar drawer on narrow screens.
import {TOP} from '../lib/nav';
import {applyMode,resolve,getMode} from '../lib/theme';
// The four zones come from the one nav registry (lib/nav.ts).
export const NAV:[string,string,string][]=TOP.map(t=>[t.id,t.label,t.to]);
export function sectionOf(_path:string,top:string|null):string|null{return top}
export default function Masthead({active,onSearch,railToggle,railOpen}:{active:string|null;paper?:boolean;onSearch:()=>void;railToggle?:()=>void;railOpen?:boolean}){
 return <header className="mh">
  {railToggle&&<button className="mh-ic mh-rail" onClick={railToggle} aria-label="Open the page navigation" aria-expanded={!!railOpen}><svg viewBox="0 0 18 14" aria-hidden="true"><path d="M1 1.5H17M1 7H17M1 12.5H17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg></button>}
  <a className="mh-logo" href="#/" aria-label="AMELIO Design Atlas, home"><b>AMELIO<sup>®</sup></b><span>Design Atlas</span></a>
  <div className="mh-meta"><p>A creative<br/>design atlas</p><p>References /<br/>Rules / Tools</p><p>V.1.0<br/>Public beta</p></div>
  <nav className="mh-nav" aria-label="Main">{NAV.map(([id,l,to])=><a key={id} href={'#'+to} aria-current={active===id?'page':undefined}>{l}</a>)}
   <button className="mh-ic mh-theme" aria-label="Switch between light and dark" title="Light / dark" onClick={e=>{const r=e.currentTarget.getBoundingClientRect();applyMode(resolve(getMode())==='dark'?'light':'dark',{x:r.left+r.width/2,y:r.top+r.height/2})}}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="M10 3.5a6.5 6.5 0 010 13z" fill="currentColor"/></svg></button>
   <button className="mh-ic mh-search" onClick={onSearch} aria-label="Search the Atlas (Ctrl K)" title="Search · Ctrl K"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="M13 13L18 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg></button></nav></header>}
