// Blocked storage shows a message (screenshot kept), and cross-links into the Book.
import {page} from './h.mjs';
const R={};const p=await page(9344);
await p.go('#/effects',2500);await p.ev(`Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')}`);
await p.click('Save Directional fill','button');await p.sleep(900);
R.full=await p.ev(`(()=>{const t=[...document.querySelectorAll('*')].find(x=>x.children.length<3&&/storage is full/i.test(x.textContent));if(!t)return null;const r=t.getBoundingClientRect();return {w:r.width,visible:r.top<innerHeight&&r.bottom>0,pos:getComputedStyle(t.closest('[class*=toast]')||t).position}})()`);
await p.shot('docs/screenshots/fixed-storage-full.png');
for(const h of ['#/glossary','#/explore/1','#/resources']){await p.go(h,2500);
 R[h]=await p.ev(`[...document.querySelectorAll('a[href*="#/book"]')].slice(0,3).map(a=>a.getAttribute('href'))`);
 if(!R[h].length){await p.ev(`document.querySelector('main button.n9-card, main .gl-t button, main li button, main article button')?.click()`);await p.sleep(600);R[h]=await p.ev(`[...document.querySelectorAll('a[href*="#/book"]')].slice(0,3).map(a=>a.getAttribute('href'))`)}
 if(R[h].length){await p.go(R[h][0],5000);R[h+' →']=await p.ev(`({canvas:document.querySelectorAll('main canvas').length,hash:location.hash,text:document.querySelector('main').innerText.replace(/\\s+/g,' ').slice(0,90)})`)}}
R.errors=p.errors;await p.close();console.log(JSON.stringify(R));
