import {launch} from './cdp.mjs';
const pages=['/effects','/templates','/templates?studio=Whiteboard','/explore','/resources','/glossary','/projects','/saved','/client'];
const c=await launch(9335);const out=[];
for(const w of [820,900,1009,1100,1280,1440]){await c.size(w,900);for(const p of pages){await c.send('Page.navigate',{url:'http://localhost:4173/?r='+Date.now()+'#'+p});await c.sleep(1500);
const o=await c.ev(`({sw:document.documentElement.scrollWidth,iw:innerWidth,off:[...document.querySelectorAll('header,nav,.masthead,[class*=mast]')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className).slice(0,3)})`);
out.push({w,p,over:o.sw-o.iw,off:o.off})}}
console.log(JSON.stringify(out.filter(x=>x.over>0||x.off.length)));console.log('checked',out.length);await c.close();
