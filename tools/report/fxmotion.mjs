// Black-box motion audit of every Effects demo: capture each preview twice without touching it and compare the pixels.
// Argument "on" runs with the page's Reduced motion switch on. Prints the names whose preview keeps changing by itself.
import {page} from './h.mjs';
const rm=process.argv[2]==='on';const p=await page(rm?9346:9347);
await p.go('#/effects',3000);
if(rm){await p.ev(`[...document.querySelectorAll('.fx-ctrl input[role=switch]')][0].click()`);await p.sleep(800)}
const n=await p.ev(`document.querySelectorAll('.fx-card').length`);const moving=[];
for(let i=0;i<n;i++){
 await p.ev(`document.querySelectorAll('.fx-card')[${i}].querySelector('.fx-stage').scrollIntoView({block:'center'})`);await p.sleep(250);
 await p.ev(`(()=>{const b=document.querySelectorAll('.fx-card')[${i}].querySelector('.fx-stage>button.n9-btn');if(b&&b.textContent.includes('Play preview'))b.click()})()`);await p.sleep(1300);
 const r=await p.ev(`(()=>{const s=document.querySelectorAll('.fx-card')[${i}].querySelector('.fx-stage');const b=s.getBoundingClientRect();return {x:b.x+2,y:b.y+scrollY+2,width:b.width-4,height:b.height-4,name:s.closest('.fx-card').querySelector('h3').textContent}})()`);
 const clip={x:r.x,y:r.y,width:r.width,height:r.height,scale:1};const snap=async()=>(await p.send('Page.captureScreenshot',{format:'png',clip})).data;
 const a=await snap();await p.sleep(370);const b=await snap();await p.sleep(530);const c=await snap();
 if(a!==b||b!==c)moving.push(r.name);
}
console.log(JSON.stringify({rm,n,moving,errors:p.errors.slice(0,5)}));await p.close();
