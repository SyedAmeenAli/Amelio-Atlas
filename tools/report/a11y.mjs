// Automated accessibility scan (axe-core, WCAG 2.x A and AA rules) of every navigation page in both themes.
// An automated scan finds only part of the problems; it is not a screen reader test.
import {chromium} from 'playwright';import {createRequire} from 'node:module';import fs from 'node:fs';
import {ROUTES} from './routes.list.mjs';
const axe=createRequire(import.meta.url).resolve('axe-core/axe.min.js');const BASE=process.env.BASE||'http://localhost:4173/';
const b=await chromium.launch({channel:'chrome'});const out={};const sum={};
// four windows at once: each theme's page list is split in two
const parts=['light','dark'].flatMap(t=>[0,1].map(h=>[t,ROUTES.filter((_,i)=>i%2===h)]));
await Promise.all(parts.map(async([theme,list])=>{
 const ctx=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});await ctx.addInitScript(t=>localStorage.setItem('atlas.theme',t),theme);const p=await ctx.newPage();
 for(const r of list){await p.goto(BASE+'#'+r);await p.waitForTimeout(1800);await p.addScriptTag({path:axe});
  const v=await p.evaluate(async()=>(await window.axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa'],resultTypes:['violations']})).violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ex:v.nodes.slice(0,3).map(n=>n.target.join(' ')+' :: '+(n.any[0]?.message||n.failureSummary||'').slice(0,130))})));
  if(v.length)out[theme+' '+r]=v;for(const x of v){const s=sum[x.id]??={impact:x.impact,pages:0,nodes:0};s.pages++;s.nodes+=x.n}}
 await ctx.close()}));
await b.close();fs.writeFileSync('docs/a11y-scan.json',JSON.stringify({summary:sum,pages:out},null,1));console.log(JSON.stringify(sum,null,1));
