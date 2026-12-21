// Report evidence run: seeds a clean browser profile through the real UI, then captures screenshots and measurements.
import fs from 'node:fs';import {launch} from './cdp.mjs';
const BASE='http://localhost:4173/';const OUT='C:/amelio_atlas/docs/screenshots/final/';fs.mkdirSync(OUT,{recursive:true});
const PAGES=[['01-effects-lab','#/effects'],['02-templates-all','#/templates'],['03-templates-whiteboard','#/templates?studio=Whiteboard'],['04-encyclopedia','#/explore'],['05-resources','#/resources'],['06-glossary','#/glossary'],['07-my-projects','#/projects'],['08-saved','#/saved'],['09-client-mode','#/client']];
const c=await launch();const log={console:[],failed:[],http:[]};let cur='';
c.on(m=>{if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')log.console.push({page:cur,text:m.params.args.map(a=>a.value??a.description??'').join(' ').slice(0,200)});
 if(m.method==='Runtime.exceptionThrown')log.console.push({page:cur,text:'EXCEPTION '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,200)});
 if(m.method==='Network.loadingFailed'&&!m.params.canceled)log.failed.push({page:cur,err:m.params.errorText});
 if(m.method==='Network.responseReceived'&&m.params.response.status>=400)log.http.push({page:cur,url:m.params.response.url.slice(-80),status:m.params.response.status})});
const go=async(hash,wait=2200)=>{await c.send('Page.navigate',{url:BASE+'?r='+Date.now()+hash});await c.sleep(wait)};
const setLS=(k,v)=>c.ev(`localStorage.setItem(${JSON.stringify(k)},${JSON.stringify(v)})`);
await c.size(1440,900);
// ---- seed through the real UI
await go('#/templates',1500);await setLS('atlas.theme','dark');
const seeded=[];
for(const st of ['Poster','UI / UX','Logo','Whiteboard','Shape']){
 await go('#/templates?studio='+encodeURIComponent(st),2000);
 const ok=await c.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.getAttribute('aria-label')||'').startsWith('Use the'));if(!b)return null;const n=b.getAttribute('aria-label');b.click();return n})()`);
 await c.sleep(3500);seeded.push({studio:st,button:ok,landed:await c.ev('location.hash')});}
await go('#/templates?studio=Poster',1800);
const fav=await c.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.getAttribute('aria-label')||'').startsWith('Save '));const n=b?.getAttribute('aria-label');b?.click();return n})()`);await c.sleep(500);
await c.ev(`(()=>{const o=JSON.parse(localStorage.getItem('atlas.v1')||'{}');o.bookmarks=[131,152];o.palettes=[{name:'Report test palette',colors:['#F05222','#14110F','#F8F0E7']}];localStorage.setItem('atlas.v1',JSON.stringify(o))})()`);
// ---- measurements and screenshots
const meta={seeded,favourited:fav,pages:{}};
const run=async(theme,collapsed,w,h,tag,mobile=false)=>{
 await c.size(w,h,mobile);await setLS('atlas.theme',theme);await setLS('atlas.nav.collapsed',JSON.stringify(collapsed));
 for(const[name,hash]of PAGES){cur=name+'/'+tag;await go(hash,2600);
  const m=await c.ev(`(()=>{const n=performance.getEntriesByType('navigation')[0];const fcp=performance.getEntriesByType('paint').find(p=>p.name==='first-contentful-paint');return{overflowPx:document.documentElement.scrollWidth-innerWidth,h1:(document.querySelector('h1')?.textContent||'').trim().slice(0,80),theme:document.documentElement.dataset.theme,dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),fcp:fcp?Math.round(fcp.startTime):null,nodes:document.getElementsByTagName('*').length,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,hash:location.hash}})()`);
  (meta.pages[name]??={})[tag]=m;
  if(tag!=='x'){await c.send('Page.captureScreenshot',{format:'jpeg',quality:80}).then(r=>fs.writeFileSync(OUT+`${name}-${tag}.jpg`,Buffer.from(r.data,'base64')))}}};
for(const t of ['light','dark'])await run(t,false,1440,900,t+'-expanded');
await run('dark',true,1440,900,'dark-collapsed');await run('light',true,1440,900,'light-collapsed');
await run('light',false,768,1024,'tablet-768-light');await run('light',false,375,812,'mobile-375-light',true);await run('dark',false,375,812,'mobile-375-dark',true);
// fonts and tokens (desktop)
await c.size(1440,900);await setLS('atlas.nav.collapsed','false');
for(const t of ['light','dark']){await setLS('atlas.theme',t);await go('#/effects',2000);
 meta['tokens-'+t]=await c.ev(`(()=>{const cs=getComputedStyle(document.documentElement);const names=new Set();for(const sh of document.styleSheets){try{for(const r of sh.cssRules){if(r.style&&/^(:root|\\[data-theme)/.test(r.selectorText||'')){for(const p of r.style)if(p.startsWith('--'))names.add(p)}}}catch{}}return Object.fromEntries([...names].sort().slice(0,80).map(n=>[n,cs.getPropertyValue(n).trim()]))})()`);}
const fonts={};for(const[name,hash]of PAGES){await setLS('atlas.theme','dark');await go(hash,2200);fonts[name]=await c.ev(`(()=>{const m={};document.querySelectorAll('body *').forEach(e=>{if(!e.childNodes.length)return;if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;const f=getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g,'').trim();m[f]=(m[f]||0)+1});return m})()`);}
meta.fonts=fonts;meta.log=log;fs.writeFileSync(OUT+'metrics.json',JSON.stringify(meta,null,1));
await c.close();console.log('done',Object.keys(meta.pages).length,'pages; console errors',log.console.length,'failed',log.failed.length,'http>=400',log.http.length);
