// Resource note persistence, Effects filters/drawer, Client Mode exports and private-note exclusion.
import {launch} from './cdp.mjs';
const c=await launch(9339);const R={};await c.size(1440,900);
const go=async(h,ms=1800)=>{await c.send('Page.navigate',{url:'http://localhost:4173/?r='+Date.now()+h});await c.sleep(ms)};
const btn=(t,sel='button,a')=>c.ev(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(sel)})].find(x=>(x.getAttribute('aria-label')||x.textContent).trim().startsWith(${JSON.stringify(t)}));if(!b)return false;b.click();return true})()`);
const setTA=(sel,v)=>c.ev(`(()=>{const t=document.querySelector(${JSON.stringify(sel)});if(!t)return false;const d=Object.getOwnPropertyDescriptor(t.__proto__,'value');d.set.call(t,${JSON.stringify(v)});t.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
// resources note
await go('#/resources',2000);await btn('Details');await c.sleep(500);
R.noteSet=await setTA('#rsnote','report test note');await c.sleep(200);
await c.ev(`document.querySelector('#rsnote').dispatchEvent(new FocusEvent('focusout',{bubbles:true}));document.querySelector('#rsnote').blur()`);await c.sleep(600);
R.noteStored=await c.ev(`localStorage.getItem('atlas.resnotes')`);
await go('#/resources',2000);await btn('Details');await c.sleep(500);R.noteBack=await c.ev(`document.querySelector('#rsnote')?.value||null`);
// effects filters + drawer
await go('#/effects',2500);await btn('Filters');await c.sleep(500);R.fxFilters=await c.ev(`(document.getElementById('fx-filters')?.innerText||'').slice(0,160)`);
await c.ev(`[...document.querySelectorAll('#fx-filters button')].find(b=>b.textContent.startsWith('Mobile phone'))?.click()`);await c.sleep(500);R.fxFiltered=await c.ev(`document.body.innerText.match(/\\d+ of \\d+ effects/)?.[0]`);
await go('#/effects',2500);
R.fxCard=await c.ev(`(()=>{const a=document.querySelector('article button, .fx-card button, [class*=fx-] h3 button');return a?a.textContent.slice(0,30):null})()`);
// Client mode exports
await go('#/client',2500);
await c.ev(`(()=>{const o=window.__dl=[];const f=URL.createObjectURL;URL.createObjectURL=function(b){o.push(b);return f.call(URL,b)}})()`);
R.pick=await c.ev(`(()=>{const b=document.querySelector('.cm-pick');b?.click();return !!b})()`);await c.sleep(500);
R.entries=await c.ev(`document.querySelectorAll('.cm-pick').length`);
await c.ev(`(()=>{const ts=[...document.querySelectorAll('textarea')];const t=ts[ts.length-1];const d=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');d.set.call(t,'SECRETPRIVATE777');t.dispatchEvent(new Event('input',{bubbles:true}))})()`);await c.sleep(1200);
R.expTab=await btn('Export','[role=tab]');await c.sleep(500);
R.exports={};
for(const f of ['html','md','json']){
 await c.ev(`(()=>{const s=document.querySelector('select.n9-in[value],.cm-p select');const sel=[...document.querySelectorAll('select')].find(x=>[...x.options].some(o=>o.value==='html'));const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');d.set.call(sel,${JSON.stringify(f)});sel.dispatchEvent(new Event('change',{bubbles:true}))})()`);await c.sleep(300);
 await c.ev(`window.__dl.length=0`);
 await c.ev(`[...document.querySelectorAll('button')].find(b=>b.className.includes('pri')&&b.textContent.trim()==='Export')?.click()`);
 R.dbg=await c.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith('Export')&&b.className.includes('pri'));return {dis:b?.disabled,t:b?.textContent,msg:[...document.querySelectorAll('.cm-p p')].map(p=>p.innerText).join(' | ').slice(0,200)}})()`);let tries=0;while(tries++<40&&!(await c.ev('window.__dl.length')))await c.sleep(500);
 R.exports[f]=await c.ev(`(async()=>{const b=window.__dl[0];if(!b)return null;const t=await b.text();return {size:b.size,type:b.type,hasPrivate:t.includes('SECRETPRIVATE777'),head:t.slice(0,60).replace(/\\n/g,' ')}})()`);
}
for(const f of ['pdf','png']){
 await c.ev(`(()=>{const sel=[...document.querySelectorAll('select')].find(x=>[...x.options].some(o=>o.value==='html'));const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');d.set.call(sel,${JSON.stringify(f)});sel.dispatchEvent(new Event('change',{bubbles:true}))})()`);await c.sleep(300);
 await c.ev(`window.__dl.length=0`);await c.ev(`[...document.querySelectorAll('button')].find(b=>b.className.includes('pri')&&b.textContent.trim()==='Export')?.click()`);
 let tries=0;while(tries++<80&&!(await c.ev('window.__dl.length')))await c.sleep(500);
 R.exports[f]=await c.ev(`(async()=>{const b=window.__dl[0];if(!b)return null;const buf=new Uint8Array(await b.arrayBuffer());const t=new TextDecoder('latin1').decode(buf);return {size:b.size,type:b.type,magic:t.slice(0,8).replace(/[^\\x20-\\x7e]/g,'.'),hasPrivate:t.includes('SECRETPRIVATE777')}})()`);
}
R.msg=await c.ev(`document.querySelector('.cm-p .n9-note,[role=status]')?.innerText?.slice(0,140)`);
console.log(JSON.stringify(R,null,1));await c.close();
