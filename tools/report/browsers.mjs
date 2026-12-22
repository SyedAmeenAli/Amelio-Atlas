// The same checks in Firefox, WebKit (Safari's engine, not Safari itself) and emulated touch phones. Not real devices.
import {chromium,firefox,webkit,devices} from 'playwright';import fs from 'node:fs';
import {ROUTES} from './routes.list.mjs';
const BASE=process.env.BASE||'http://localhost:4173/';const R={};
const runs=[['firefox',firefox,{viewport:{width:1440,height:900}}],['webkit',webkit,{viewport:{width:1440,height:900}}],['touch-webkit-iphone13',webkit,devices['iPhone 13']],['touch-chrome-pixel7',chromium,devices['Pixel 7']]];
for(const[name,engine,opt]of runs.filter(r=>!process.argv[2]||r[0].startsWith(process.argv[2]))){
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{});const ctx=await b.newContext({...opt,acceptDownloads:true});const p=await ctx.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(p.url().split('#')[1]+': '+e.message.slice(0,160)));p.on('console',m=>{if(m.type()==='error')errors.push(p.url().split('#')[1]+': '+m.text().slice(0,160))});
 const res={routes:0,noHeading:[],overflow:[],checks:{}};const touch=name.startsWith('touch');
 const go=async(h,ms=1500)=>{await p.goto(BASE+'?r='+Math.random()+'#'+h);await p.waitForTimeout(ms)};
 const act=(l)=>touch?l.tap({timeout:6000}):l.click({timeout:6000});
 for(const r of ROUTES){await go(r,1300);res.routes++;
  const s=await p.evaluate(()=>({h:!!document.querySelector('main h1,main h2'),o:document.documentElement.scrollWidth-innerWidth}));if(!s.h)res.noHeading.push(r);if(s.o>1)res.overflow.push(r+' +'+s.o)}
 const check=async(k,f)=>{try{res.checks[k]=await f()}catch(e){res.checks[k]='FAILED: '+e.message.split('\n')[0].slice(0,200)}};
 await check('menu',async()=>{if(!touch)return 'n/a';await go('/');await act(p.getByRole('button',{name:/menu|navigation/i}).first());await p.waitForTimeout(500);return await p.locator('.rail.open').count()===1});
 await check('effectDrawerAndPreset',async()=>{await go('/effects',2500);await act(p.getByRole('button',{name:'Open details'}).first());await p.waitForTimeout(600);await act(p.getByRole('button',{name:'Save preset'}).last());await p.waitForTimeout(400);await act(p.getByRole('button',{name:'Close details'}));await go('/saved');return (await p.locator('main').innerText()).includes('Directional fill')});
 await check('theme',async()=>{await go('/');if(touch){await act(p.getByRole('button',{name:/menu|navigation/i}).first());await p.waitForTimeout(500)}await act(p.locator('.rail-theme button',{hasText:'Dark'}));await p.waitForTimeout(900);return await p.evaluate(()=>document.documentElement.getAttribute('data-theme'))==='dark'});
 await check('importAndReload',async()=>{await go('/projects');await p.locator('.pj-imp input').setInputFiles({name:'wall.json',mimeType:'application/json',buffer:Buffer.from('{"objs":[],"conns":[]}')});await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(1500);return (await p.locator('main').innerText()).includes('wall')});
 await check('trashRestore',async()=>{await go('/projects');await act(p.getByRole('button',{name:'More actions for wall'}));await act(p.getByRole('menuitem',{name:'Move to Trash'}));await p.waitForTimeout(800);await act(p.getByRole('tab',{name:/Trash/}));await act(p.locator('.pj-tl').getByRole('button',{name:'Restore'}));await p.waitForTimeout(800);await go('/projects');return (await p.locator('main').innerText()).includes('wall')});
 await check('bookPageRenders',async()=>{await go('/book/12',6000);return await p.evaluate(()=>{const c=document.querySelector('main canvas');return !!c&&c.width>100})});
 await check('shapeLabOpens',async()=>{await go('/shape',2000);await act(p.getByRole('button',{name:/start from empty grid/i}).first());await p.waitForTimeout(3000);return /#\/shape\/|#\/shape/.test(p.url())&&await p.locator('main canvas, main svg').count()>0});
 await check('posterTemplate',async()=>{await go('/poster',2500);await act(p.getByRole('button',{name:'+ New Design'}).first());await p.waitForTimeout(1200);const d=p.getByRole('button',{name:'Create design'});if(await d.count())await act(d.first());await p.waitForTimeout(2500);return p.url().includes('#/poster/')});
 await check('clientPdfExport',async()=>{await go('/client',2500);await act(p.getByRole('tab',{name:/export/i}));await p.locator('.cm-r select').first().selectOption('pdf');const[d]=await Promise.all([p.waitForEvent('download',{timeout:60000}),act(p.locator('.cm-r button.n9-pri',{hasText:'Export'}))]);const s=fs.statSync(await d.path()).size;return s>100000?true:'small file '+s});
 res.errors=[...new Set(errors)].slice(0,12);R[name]=res;await b.close();console.error(name+' done');
}
console.log(JSON.stringify(R,null,1));
