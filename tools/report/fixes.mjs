// Verifies the defect fixes listed in the report, in headless Chrome against the built site.
import {launch} from './cdp.mjs';
const c=await launch(9336);const R={};
const go=async(h,ms=1800)=>{await c.send('Page.navigate',{url:'http://localhost:4173/?r='+Date.now()+h});await c.sleep(ms)};
await c.size(1440,900);
await go('#/templates?studio='+encodeURIComponent('UI / UX'),2200);
R.seed=await c.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.getAttribute('aria-label')||'').startsWith('Use the'));const n=b?.getAttribute('aria-label');b?.click();return n})()`);await c.sleep(3500);
await go('#/templates?studio='+encodeURIComponent('UI / UX'),2200);
R.fav=await c.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.getAttribute('aria-label')||'').startsWith('Save '));const n=b?.getAttribute('aria-label');b?.click();return n})()`);await c.sleep(600);
await go('#/projects',3000);
R.projThumb=await c.ev(`(()=>{const t=document.querySelector('.pj-th');return t?{w:t.getBoundingClientRect().width,h:t.getBoundingClientRect().height,html:t.innerHTML.length,hasUi:!!t.querySelector('.pj-ui iframe,.pj-ui svg,.pj-ui div')}:null})()`);
await c.shot('C:/amelio_atlas/docs/screenshots/fixed-projects.png');
await go('#/saved',3000);
R.savedTpl=await c.ev(`(()=>{const t=document.querySelector('.sv-tp');return t?{h:t.getBoundingClientRect().height,html:t.innerHTML.length}:null})()`);
await c.shot('C:/amelio_atlas/docs/screenshots/fixed-saved.png');
for(const [p,s] of [['#/explore','.en-stat'],['#/resources','.rs-how'],['#/glossary','.gl-how']]){await go(p,1800);R[s]=await c.ev(`(()=>{const e=document.querySelector('${s}');return e?getComputedStyle(e).padding:null})()`)}
await go('#/resources',1800);R.resHeader=await c.ev(`document.body.innerText.match(/\\d+ distinct addresses/)?.[0]||null`);
await go('#/search',500);
R.search=[];
for(const q of ['a','design','poster','xyzzyqq']){await go('#/search?q='+q,2500);R.search.push([q,await c.ev(`document.body.innerText.match(/(Showing \\d+ of \\d+ results|\\d+ results)/)?.[0]||null`)])}
await go('#/effects',2500);R.fxCount=await c.ev(`document.body.innerText.match(/\\d+ working demos[^\\n]*/)?.[0]`);
console.log(JSON.stringify(R,null,1));await c.close();
