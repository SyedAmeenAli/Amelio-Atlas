import {useState} from 'react';
import {comp,pageHtml,Theme,Block} from '../lib/uiKit';
type Pat={k:string;name:string;comp?:string;props?:Record<string,any>;use:string;avoid:string;items:string;mobile:string;a11y:string;vp?:number};
export const PATTERNS:Pat[]=[
 {k:'header',name:'Header navigation',comp:'nav',use:'Most sites with up to about seven top-level pages.',avoid:'When you have many pages that group into themes; use a mega menu instead.',items:'4 to 7 links, plus one button.',mobile:'Collapses behind a menu button.',a11y:'Wrap in nav with a label; mark the current page with aria-current.'},
 {k:'sticky',name:'Sticky navigation',comp:'nav',use:'Long pages where people want to jump elsewhere without scrolling back.',avoid:'On small phones where a tall bar eats the screen.',items:'Same as header; keep it under 64 px tall.',mobile:'Keep only the logo, a button and the menu.',a11y:'Make sure the bar never covers the focused element; add scroll padding.'},
 {k:'mega',name:'Mega menu',comp:'megamenu',use:'Sites with more than about eight pages in clear groups, such as shops or large studios.',avoid:'Small sites; it adds clicks and hides the structure.',items:'Two to four groups of three to six links.',mobile:'Becomes an accordion inside the menu.',a11y:'Open on click or Enter, close on Escape; never rely on hover alone.'},
 {k:'sidebar',name:'Sidebar navigation',comp:'side',use:'Documentation, dashboards and tools with many sections.',avoid:'Marketing pages; it narrows the content.',items:'Up to 10 top-level items, nested sections below.',mobile:'Slides in as a drawer.',a11y:'A nav landmark; the current item is marked; keep a visible focus state.',vp:1024},
 {k:'tabs',name:'Tabs',comp:'tabs',use:'Switching between views of the same thing on one page.',avoid:'As site-wide navigation; tabs change content, not location.',items:'Two to six short labels.',mobile:'Scrolls sideways or becomes a select.',a11y:'Use the tab pattern: arrow keys move between tabs.'},
 {k:'bottom',name:'Bottom navigation',comp:'tabbar',use:'App-like sites used mostly on a phone, with three to five top destinations.',avoid:'Desktop sites; more than five items.',items:'Three to five icons with labels.',mobile:'This is a mobile pattern.',a11y:'Targets at least 44 px; labels always visible.',vp:393},
 {k:'crumbs',name:'Breadcrumbs',comp:'crumbs',use:'Deep structures, such as shop categories or documentation.',avoid:'Flat sites with two levels.',items:'Home plus up to three levels.',mobile:'Show only the parent link.',a11y:'Ordered list inside nav; the current page is plain text.'},
 {k:'drawer',name:'Drawer menu',use:'A side panel opened by a menu button, for phones and secondary navigation.',avoid:'As the only navigation on desktop; it hides everything.',items:'Same list as the header, grouped.',mobile:'Standard mobile pattern.',a11y:'Trap focus inside while open; Escape closes it; return focus to the button.'},
 {k:'footer',name:'Footer navigation',comp:'footer',use:'Every site: secondary links, legal pages and contact details.',avoid:'As the only way to reach main pages.',items:'Two to four columns of short link lists.',mobile:'Columns stack.',a11y:'Place in a footer landmark with a nav label.'}];
const blk=(c:string,p:Record<string,any>):Block=>({id:1,c,p,pad:'md',bg:'none'});
export default function NavGuide({th,onAdd,pages}:{th:Theme;onAdd:(c:string)=>void;pages:number}){
 const[cur,setCur]=useState('header');const p=PATTERNS.find(x=>x.k===cur)!;
 const[mobileFirst,setMobileFirst]=useState(false);const[n,setN]=useState(pages);
 const rec=(n>=9?['mega','footer','crumbs']:n>=5?['header','footer']:['header','footer']).concat(mobileFirst?['bottom','drawer']:[]);
 const doc=p.comp?pageHtml([blk(p.comp,{...comp(p.comp).def,...(p.props||{})})],th,false,''):'<p style="font:14px system-ui;padding:16px">A drawer is a panel that slides in from the side when you press the menu button. It is built with script and is not previewed here. Use the Header navigation: on small screens its menu button is where a drawer would open.</p>';
 const w=p.vp||1000;
 return <div style={{display:'grid',gap:8}} data-nav-guide>
  <div style={{display:'grid',gap:6,border:'1px solid var(--bd)',borderRadius:8,padding:8}}><b style={{fontSize:13}}>Which should I use?</b>
   <label className="f">Number of pages {n}<input type="range" aria-label="Number of pages" min={1} max={20} value={n} onChange={e=>setN(+e.target.value)}/></label>
   <label className="row"><input type="checkbox" checked={mobileFirst} onChange={e=>setMobileFirst(e.target.checked)}/> Most visitors use a phone</label>
   <div className="note" data-nav-rec>Suggested: {[...new Set(rec)].map(k=>PATTERNS.find(x=>x.k===k)!.name).join(', ')}. {n>=9?'With this many pages, group them.':n<=3?'A very small site needs only a simple bar.':'A simple bar is enough.'}</div></div>
  <div className="lst" aria-label="Navigation patterns">{PATTERNS.map(x=><button key={x.k} aria-pressed={cur===x.k} onClick={()=>setCur(x.k)} style={{outline:cur===x.k?'2px solid var(--ac,#2448C8)':undefined}}><span>{x.name}</span></button>)}</div>
  <div style={{border:'1px solid var(--bd)',borderRadius:8,overflow:'hidden',height:p.vp&&p.vp<500?210:p.k==='sidebar'?230:190,position:'relative',background:'#fff'}}><iframe title={p.name+' example'} sandbox="allow-same-origin" srcDoc={doc} style={{width:w,height:p.vp&&p.vp<500?420:p.k==='sidebar'?460:380,border:0,transform:`scale(${p.vp&&p.vp<500?.5:.5})`,transformOrigin:'0 0'}}/></div>
  <dl style={{margin:0,display:'grid',gap:6}}>{([['Use it when',p.use],['Avoid it when',p.avoid],['How many items',p.items],['On a phone',p.mobile],['Accessibility',p.a11y]] as [string,string][]).map(([k,v])=><div key={k}><dt style={{font:'700 12px var(--body)'}}>{k}</dt><dd style={{margin:0,font:'13px var(--body)'}}>{v}</dd></div>)}</dl>
  {p.comp&&<button className="chip" onClick={()=>onAdd(p.comp!)}>Add a {comp(p.comp).name.toLowerCase()} to this page</button>}
 </div>}
