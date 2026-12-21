// Exercises features the report listed as unverified. Headless Chrome, clean profile, built site.
import {launch} from './cdp.mjs';
const c=await launch(9338);const R={};await c.size(1440,900);
const go=async(h,ms=1800)=>{await c.send('Page.navigate',{url:'http://localhost:4173/?r='+Date.now()+h});await c.sleep(ms)};
const txt=()=>c.ev('document.body.innerText');
const btn=(t)=>c.ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>(x.getAttribute('aria-label')||x.textContent).trim().startsWith(${JSON.stringify(t)}));if(!b)return false;b.click();return true})()`);
const setIn=(sel,v)=>c.ev(`(()=>{const i=document.querySelector(${JSON.stringify(sel)});if(!i)return false;const d=Object.getOwnPropertyDescriptor(i.__proto__,'value');d.set.call(i,${JSON.stringify(v)});i.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
// Effects
await go('#/effects',2500);
R.fxSearch=await setIn('input[type=search],input[placeholder^="Search"]','shimmer');await c.sleep(600);R.fxAfter=await c.ev(`document.body.innerText.match(/\\d+ of \\d+ effects/)?.[0]`);
await setIn('input[type=search],input[placeholder^="Search"]','');await c.sleep(300);
R.fxFilters=await btn('Filters');await c.sleep(500);R.fxFilterPanel=await c.ev(`[...document.querySelectorAll('[role=dialog],aside,.n9-drawer,.n9-panel')].map(e=>e.innerText.slice(0,120)).slice(0,2)`);
await go('#/effects',2200);
R.fxOpen=await c.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/details|open|view/i.test(x.getAttribute('aria-label')||''));return b?b.getAttribute('aria-label'):null})()`);
// Resources
await go('#/resources',2000);
R.rsDetails=await btn('Details');await c.sleep(600);
R.rsDrawer=await c.ev(`!!document.querySelector('[role=dialog]')`);
R.rsNote=await c.ev(`(()=>{const t=document.querySelector('[role=dialog] textarea');if(!t)return null;const d=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');d.set.call(t,'report test note');t.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);await c.sleep(700);
R.rsNoteStored=await c.ev(`localStorage.getItem('atlas.resnotes')`);
await go('#/resources',2000);R.rsDetails2=await btn('Details');await c.sleep(600);R.rsNoteBack=await c.ev(`document.querySelector('[role=dialog] textarea')?.value||null`);
// Glossary
await go('#/glossary',2000);
R.glTerm=await c.ev(`(()=>{const b=document.querySelector('.gl-list button, .gl-term, [class*=gl-] button');return b?b.textContent.slice(0,40):null})()`);
await c.ev(`document.querySelector('.gl-list button, .gl-term, [class*=gl-] button')?.click()`);await c.sleep(600);
R.glPanel=await c.ev(`(document.querySelector('[role=dialog]')?.innerText||'').slice(0,160)`);
// Templates preview
await go('#/templates',2200);
R.tpPrev=await c.ev(`(()=>{const b=document.querySelector('.tp-prev');b?.click();return !!b})()`);await c.sleep(800);
R.tpDlg=await c.ev(`(document.querySelector('[role=dialog]')?.innerText||'').slice(0,100)`);
console.log(JSON.stringify(R,null,1));await c.close();
