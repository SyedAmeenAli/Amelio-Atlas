// Effects drawer / compare / preset re-apply, Client deck search, collapsed rail highlight, Trash purge, browser restart.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {page} from './h.mjs';
const R={};const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-restart-'));
let p=await page(9341,dir);
// effects drawer
await p.go('#/effects',2500);
await p.ev(`document.querySelector('.fx-act button').focus()`);await p.ev(`document.querySelector('.fx-act button').click()`);await p.sleep(900);
R.drawer=await p.ev(`(()=>{const d=document.querySelector('.n9-drawer');return d?{label:d.getAttribute('aria-label'),focusInside:d.contains(document.activeElement)}:null})()`);
await p.set('.n9-drawer input[aria-label^="Duration"]:not([disabled])','900');await p.set('.n9-drawer select[aria-label^="Easing"]:not([disabled])','linear');await p.set('.fx-save input','Rep preset');
await p.click('Save preset','.n9-drawer button');await p.sleep(400);
R.preset=await p.ev(`JSON.parse(localStorage.getItem('atlas.fxpresets')||'[]')[0]||null`);
await p.key('Escape','Escape',27);await p.sleep(500);
R.afterEsc=await p.ev(`({open:!!document.querySelector('.n9-drawer'),focusBack:document.activeElement?.textContent?.trim()})`);
await p.go('#/effects?preset='+R.preset?.pid,2500);
R.reapply=await p.ev(`(()=>{const d=document.querySelector('.n9-drawer');if(!d)return null;return {dur:d.querySelector('input[aria-label^="Duration"]').value,ease:d.querySelector('select[aria-label^="Easing"]').value,label:d.querySelector('.n9-mono').textContent}})()`);
// compare
await p.go('#/effects',2500);
await p.ev(`(()=>{const b=[...document.querySelectorAll('.fx-card button')].filter(x=>x.textContent.trim()==='Compare');b[0].click()})()`);await p.sleep(400);
await p.ev(`(()=>{const b=[...document.querySelectorAll('.fx-card button')].filter(x=>x.textContent.trim()==='Compare');b[0].click()})()`);await p.sleep(900);
R.compare=await p.ev(`[...document.querySelectorAll('.fx-cmp .fx-cname')].map(x=>x.textContent)`);
await p.click('Exit comparison');await p.sleep(300);R.compareClosed=await p.ev(`!document.querySelector('.fx-cmp')`);
// client deck search
await p.go('#/client',2000);
await p.idbSet('client-decks',{v:1,decks:[{id:'dz',name:'Zebrafish review',created:Date.now(),updated:Date.now(),deck:{client:'C',project:'P',by:'',date:'2026-12-22',acc:'#E45E43',appendix:true,entries:[]}}]});
await p.go('#/search?q=zebrafish',2500);R.deckSearch=(await p.text()).replace(/\s+/g,' ').slice(0,220);
// collapsed rail highlight
await p.ev(`localStorage.setItem('atlas.nav.collapsed','true')`);R.rail={};
for(const h of ['/saved','/effects','/projects','/templates','/explore','/glossary','/client','/colour']){await p.go('#'+h,900);
 R.rail[h]=await p.ev(`(()=>{const mini=!!document.querySelector('.shell.mini');const a=document.querySelector('.rail a.nl[aria-current=page]');if(!a)return {mini,current:null};const r=a.getBoundingClientRect();const s=a.closest('.rail-s').getBoundingClientRect();return {mini,bg:getComputedStyle(a).backgroundColor,inView:r.top>=s.top-1&&r.bottom<=s.bottom+1}})()`)}
await p.ev(`localStorage.setItem('atlas.nav.collapsed','false')`);
// trash purge (31 days old must go, 29 days old must stay)
await p.go('#/projects',1500);const day=864e5,now=Date.now();
await p.idbSet('atlas-trash',[{id:'old',scope:'project',kind:'Shape',title:'Thirty one days',deletedAt:now-31*day,payload:{}},{id:'new',scope:'project',kind:'Shape',title:'Twenty nine days',deletedAt:now-29*day,payload:{}}]);
await p.go('#/projects',1500);await p.click('Trash','[role=tab]');await p.sleep(600);
R.trashShown=(await p.text('.pj-tl')).replace(/\s+/g,' ');R.trashStored=((await p.idbGet('atlas-trash'))||[]).map(x=>x.id);
// browser restart: data written before, read after closing the whole browser
await p.ev(`localStorage.setItem('atlas.restart','kept')`);await p.idbSet('restart-probe',{v:1});
R.errors1=p.errors.slice();await p.close();await new Promise(r=>setTimeout(r,2500));
p=await page(9342,dir);await p.go('#/saved',2000);
R.restart={ls:await p.ev(`localStorage.getItem('atlas.restart')`),idb:await p.idbGet('restart-probe'),preset:(await p.text()).includes('Rep preset'),decks:((await p.idbGet('client-decks'))||{}).decks?.length};
R.errors2=p.errors;await p.close();
console.log(JSON.stringify(R,null,1));
