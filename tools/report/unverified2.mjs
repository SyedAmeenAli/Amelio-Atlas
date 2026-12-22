// Saved re-import, saved Open links, Trace/Moodboard Trash restore with assets, theme, reduced motion, sort/search boxes, Client deck actions, blocked storage and clipboard.
import {page} from './h.mjs';
const R={};const p=await page(9343);const day=864e5,now=Date.now();
const file=(sel,name,content,type)=>p.ev(`(()=>{const i=document.querySelector(${JSON.stringify(sel)});if(!i)return false;const dt=new DataTransfer();dt.items.add(new File([${JSON.stringify(content)}],${JSON.stringify(name)},{type:${JSON.stringify(type)}}));i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);
// saved: import twice
await p.go('#/saved');
const env=JSON.stringify({app:'amelio-atlas',kind:'saved',v:2,data:{bookmarks:[12],palettes:[{name:'Rep reds',colors:['#AA1111','#CC3333','#EE5555','#FF7777','#FF9999']}],pairs:[{h:'Lora',b:'Inter'}]}});
await file('.sv-io input[type=file]','a.json',env,'application/json');await p.sleep(600);
await p.click('Add','.n9-dlg button, [role=dialog] button, [role=alertdialog] button');await p.sleep(800);
R.afterImport=await p.ev(`localStorage.getItem('atlas.v1')`);
await file('.sv-io input[type=file]','a.json',env,'application/json');await p.sleep(700);
R.reimport=(await p.text()).split('\n').find(l=>l.includes('already saved'))||null;
R.fontNames=await p.ev(`(async()=>1)()`);
// Open links
await p.go('#/colour?palette=Rep%20reds',2500);R.palette=await p.ev(`({name:document.querySelector('input[aria-label="Palette name"]')?.value,has:document.body.innerHTML.toUpperCase().includes('#AA1111')})`);
await p.go('#/saved');R.openLinks=await p.ev(`[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')).filter(h=>/colour\\?|typography\\?/.test(h||''))`);
await p.go('#/typography?h=Lora&b=Inter',3000);R.pairing=await p.ev(`[...document.querySelectorAll('select')].map(s=>s.options[s.selectedIndex]?.text).slice(0,6)`);
// Trace and Moodboard: Trash and restore with their uploaded files
await p.go('#/projects');
await p.ev(`new Promise(res=>{const r=indexedDB.open('atlas',1);r.onsuccess=()=>{const t=r.result.transaction('kv','readwrite');const s=t.objectStore('kv');const b=new Blob(['x'],{type:'image/png'});s.put({blob:b,name:'a',type:'image/png',size:1},'traceasset:ra');s.put({blob:b,name:'m',type:'image/png',size:1},'mbasset:rm');t.oncomplete=()=>res(1)}})`);
await p.ev(`(()=>{localStorage.setItem('atlas.trace.v1',JSON.stringify({v:1,projects:[{id:'tz',title:'Trace seed',w:400,h:400,units:'px',kind:'trace',layers:[{id:'l1',name:'Ref',type:'image',visible:true,locked:false,opacity:1,ref:{asset:'ra',title:'a'}},{id:'l2',name:'Trace 01',type:'vector',visible:true,locked:false,opacity:1}],objs:[],created:${now},updated:${now}}]}));localStorage.setItem('atlas.mb.v1',JSON.stringify({v:1,boards:[{id:'bz',title:'Board seed',type:'Custom project',desc:'',client:'',status:'Draft',created:${now},updated:${now},opened:${now},layout:'freeform',items:[{id:'i1',type:'image',title:'',tags:[],note:'',at:${now},x:0,y:0,w:320,h:240,z:1,data:{asset:'rm'}}],brief:{},decisions:[],checks:[],cam:{x:0,y:0,k:1}}]}))})()`);
R.restore={};
for(const[title,asset]of[['Trace seed','traceasset:ra'],['Board seed','mbasset:rm']]){
 await p.go('#/projects',2000);const o={};
 o.listed=await p.click('More actions for '+title);await p.sleep(400);await p.click('Move to Trash','[role=menuitem]');await p.sleep(900);
 o.assetGone=(await p.idbGet(asset))===null;await p.click('Trash','[role=tab]');await p.sleep(600);
 o.restored=await p.click('Restore','.pj-tl button');await p.sleep(1200);
 o.assetBack=await p.ev(`new Promise(res=>{const r=indexedDB.open('atlas',1);r.onsuccess=()=>{const g=r.result.transaction('kv').objectStore('kv').get(${JSON.stringify('X')}.replace('X',${JSON.stringify(asset)}));g.onsuccess=()=>res(!!g.result&&g.result.blob.size===1)}})`);
 await p.go('#/projects',1500);o.backInList=(await p.text()).includes(title);R.restore[title]=o}
// sort and list view on My Projects
await p.set('select[aria-label="Sort projects"]','az');await p.sleep(300);R.az=await p.ev(`[...document.querySelectorAll('.pj-card h3')].map(x=>x.textContent)`);
await p.click('List view','button');await p.sleep(300);R.listView=await p.ev(`!!document.querySelector('.pj-rows .pj-card.list')`);
// page search boxes
for(const[h,sel,word]of[['#/templates','input[type=search]','poster'],['#/glossary','input[type=search], main input','kerning'],['#/resources','input[type=search], main input','icon']]){
 await p.go(h,2000);const before=(await p.text()).length;const ok=await p.set(sel.split(',')[0],word)||await p.set('main input',word);await p.sleep(600);R['search '+h]={ok,before,after:(await p.text()).length}}
// theme buttons
await p.go('#/');R.theme=[];for(const t of ['Dark','Light']){await p.click(t,'.rail-theme button');await p.sleep(900);R.theme.push(await p.ev(`document.documentElement.getAttribute('data-theme')`))}
// client deck actions
await p.go('#/client',2500);const names=()=>p.ev(`((JSON.parse('null'),new Promise(res=>{const r=indexedDB.open('atlas',1);r.onsuccess=()=>{const g=r.result.transaction('kv').objectStore('kv').get('client-decks');g.onsuccess=()=>res((g.result?.decks||[]).map(d=>d.name))}})))`);
await p.click('New deck');await p.sleep(700);await p.click('Rename');await p.sleep(300);await p.set('input[aria-label="Deck name"]','Renamed deck');await p.ev(`document.querySelector('input[aria-label="Deck name"]')?.form.requestSubmit()`);await p.sleep(700);
R.decksAfterRename=await names();await p.click('Duplicate','.cm-row button');await p.sleep(700);R.decksAfterDup=await names();
await p.click('Delete','.cm-row button');await p.sleep(500);await p.click('Move to Trash','[role=dialog] button, [role=alertdialog] button')||await p.click('Delete','[role=dialog] button, [role=alertdialog] button');await p.sleep(900);R.decksAfterDelete=await names();
R.presentBtn=await p.click('Present','main button');await p.sleep(900);const pn=()=>p.ev(`document.querySelector('.cm-pn')?.textContent.split(' ·')[0]||null`);
R.present=[await pn()];await p.key('ArrowRight','ArrowRight',39);await p.sleep(400);R.present.push(await pn());await p.key('ArrowLeft','ArrowLeft',37);await p.sleep(400);R.present.push(await pn());await p.key('Escape','Escape',27);await p.sleep(500);R.present.push(await pn());
// reduced motion at system level
await p.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});R.reduce={};
for(const h of ['#/','#/effects','#/start','#/create','#/explore','#/poster','#/logo','#/uibuilder']){await p.go(h,2500);await p.ev(`(async()=>{for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}})()`);await p.sleep(500);
 R.reduce[h]=await p.ev(`(()=>{const a=document.getAnimations().filter(a=>a.playState==='running'&&a.effect?.getComputedTiming().duration>50);return {n:a.length,names:[...new Set(a.map(x=>x.animationName||(x.effect.target?.className?.baseVal??x.effect.target?.className)||'?'))].slice(0,8)}})()`)}
await p.send('Emulation.setEmulatedMedia',{features:[]});
// storage full and clipboard blocked
const tryIt=async(h,label,sel)=>{await p.go(h,2500);const n=p.errors.length;await p.ev(`Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')}`);const ok=await p.click(label,sel);await p.sleep(700);return {ok,uncaught:p.errors.slice(n),toast:await p.ev(`[...document.querySelectorAll('[role=status],[role=alert]')].map(x=>x.textContent).filter(t=>/storage|full|couldn|not saved|space/i.test(t)).join(' | ').slice(0,160)`)}};
R.full={effect:await tryIt('#/effects','Save Directional fill','button'),resource:await tryIt('#/resources','Save','main button'),glossary:await tryIt('#/glossary','Save','main button'),page:await tryIt('#/explore/1','Save','main button')};
await p.go('#/effects',2500);await p.ev(`navigator.clipboard.writeText=()=>Promise.reject(new Error('blocked'))`);await p.click('Open details');await p.sleep(700);await p.click('Copy code');await p.sleep(600);R.clip=await p.ev(`document.body.innerText.includes('Copy was blocked')`);
R.errors=p.errors;await p.close();console.log(JSON.stringify(R,null,1));
