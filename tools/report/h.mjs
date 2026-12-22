// Small helpers shared by the scripted checks (scripted events in headless Chrome, not real devices).
import {launch} from './cdp.mjs';
export const BASE=process.env.BASE||'http://localhost:4173/';
export async function page(port,keep){
 const c=await launch(port,keep);const errors=[];c.on(m=>{if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description?.slice(0,200))});
 await c.size(1440,900);
 const go=async(h,ms=1600)=>{await c.send('Page.navigate',{url:BASE+'?r='+Date.now()+h});await c.sleep(ms)};
 const q=(s)=>JSON.stringify(s);
 const click=(text,sel='button,a')=>c.ev(`(()=>{const b=[...document.querySelectorAll(${q(sel)})].find(x=>(x.getAttribute('aria-label')||x.textContent).trim().startsWith(${q(text)}));if(!b)return false;b.focus();b.click();return true})()`);
 const set=(sel,v)=>c.ev(`(()=>{const t=document.querySelector(${q(sel)});if(!t)return false;const d=Object.getOwnPropertyDescriptor(t.__proto__,'value');d.set.call(t,${q(v)});t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);
 const key=async(k,code,vk)=>{for(const type of ['keyDown','keyUp'])await c.send('Input.dispatchKeyEvent',{type,key:k,code:code||k,windowsVirtualKeyCode:vk||0})};
 const idbSet=(k,v)=>c.ev(`new Promise((res,rej)=>{const r=indexedDB.open('atlas',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{const t=r.result.transaction('kv','readwrite');t.objectStore('kv').put(${JSON.stringify(v)},${q(k)});t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error)}})`);
 const idbGet=(k)=>c.ev(`new Promise((res)=>{const r=indexedDB.open('atlas',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{const g=r.result.transaction('kv').objectStore('kv').get(${q(k)});g.onsuccess=()=>res(g.result??null)}})`);
 const text=(s='main')=>c.ev(`(document.querySelector(${q(s)})?.innerText||'')`);
 return {...c,c,errors,go,click,set,key,idbSet,idbGet,text};
}
