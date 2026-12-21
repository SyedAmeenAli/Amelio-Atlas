import {launch} from './cdp.mjs';
const c=await launch(9337);await c.size(1440,900);
const go=async(h,ms=1800)=>{await c.send('Page.navigate',{url:'http://localhost:4173/?r='+Date.now()+h});await c.sleep(ms)};
await go('#/templates?studio='+encodeURIComponent('UI / UX'),2500);
console.log('tpl',await c.ev(`(()=>{const f=document.querySelector('.tp-ui iframe, .tp-prev iframe');return f?{w:f.style.width,h:f.style.height,tr:f.style.transform,body:f.contentDocument?.body?.innerText?.slice(0,60),len:f.srcdoc.length,bg:getComputedStyle(f.contentDocument.body).backgroundColor}:null})()`));
await c.shot('C:/amelio_atlas/docs/screenshots/dbg.png');
await c.close();
