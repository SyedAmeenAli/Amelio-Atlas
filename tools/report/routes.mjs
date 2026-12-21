import fs from 'node:fs';import {launch} from './cdp.mjs';
const nav=fs.readFileSync('C:/amelio_atlas/src/lib/nav.ts','utf8');
const routes=[...new Set([...nav.matchAll(/to:'(\/[^']*)'/g)].map(m=>m[1]))];
const aliases=[...nav.matchAll(/'(\/[a-z0-9\-\/]+)':'(\/[a-z0-9\-\/]+)'/g)].map(m=>[m[1],m[2]]).filter(([a])=>!routes.includes(a)||true);
const c=await launch(9334);const errs=[];c.on(m=>{if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description?.slice(0,120));if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errs.push('console.error '+m.params.args.map(a=>a.value??'').join(' ').slice(0,120))});
await c.size(1440,900);const out={routes:[],aliases:[],unknown:null};
const visit=async r=>{errs.length=0;await c.send('Page.navigate',{url:'http://localhost:4173/?r='+Date.now()+'#'+r});await c.sleep(2000);return c.ev(`({hash:location.hash,h1:(document.querySelector('h1')?.textContent||'').trim().slice(0,60),len:document.body.innerText.length,notFound:/not found|doesn.t exist|no such page/i.test(document.querySelector('main')?.innerText||document.body.innerText)})`)};
for(const r of routes){const v=await visit(r);out.routes.push({route:r,...v,errors:[...errs]})}
for(const[a,b]of aliases){const v=await visit(a);out.aliases.push({from:a,expected:b,landed:v.hash,ok:v.hash.replace(/^#/,'').startsWith(b)})}
const u=await visit('/no-such-page');out.unknown=u;
fs.writeFileSync('C:/amelio_atlas/docs/screenshots/final/routes.json',JSON.stringify(out,null,1));await c.close();
console.log('routes',out.routes.length,'empty h1',out.routes.filter(r=>!r.h1).map(r=>r.route).join(','),'notFound',out.routes.filter(r=>r.notFound).map(r=>r.route).join(','),'errors',out.routes.filter(r=>r.errors.length).map(r=>r.route).join(','));
console.log('aliases',out.aliases.length,'bad',JSON.stringify(out.aliases.filter(a=>!a.ok)));console.log('unknown',JSON.stringify(u));
