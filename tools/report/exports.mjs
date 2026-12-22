// Writes every Client Mode export to a folder (first argument) so they can be opened and looked at; also exercises Image Studio.
import fs from 'node:fs';import path from 'node:path';
import {page} from './h.mjs';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});const R={};const p=await page(9345);
await p.go('#/client',2500);
await p.ev(`(()=>{const o=window.__dl=[];const f=URL.createObjectURL;URL.createObjectURL=function(b){o.push(b);return f.call(URL,b)}})()`);
await p.ev(`document.querySelector('.cm-pick')?.click()`);await p.sleep(600);await p.click('notes','[role=tab]')||await p.click('Notes','[role=tab]');await p.sleep(400);
await p.set('.cm-r textarea','PUBLICNOTE123');await p.sleep(400);
await p.ev(`(()=>{const ts=[...document.querySelectorAll('.cm-r textarea')];const t=ts[ts.length-1];const d=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');d.set.call(t,'SECRETPRIVATE777');t.dispatchEvent(new Event('input',{bubbles:true}))})()`);
R.notes=await p.ev(`[...document.querySelectorAll('.cm-r textarea')].map(t=>({label:t.closest('label')?.textContent.slice(0,30),v:t.value.slice(0,20)}))`);await p.sleep(1200);
await p.click('Export','[role=tab]');await p.sleep(500);
for(const f of ['pdf','png','html','md']){
 await p.ev(`(()=>{const sel=[...document.querySelectorAll('select')].find(x=>[...x.options].some(o=>o.value==='html'));const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');d.set.call(sel,${JSON.stringify(f)});sel.dispatchEvent(new Event('change',{bubbles:true}))})()`);await p.sleep(300);
 await p.ev(`window.__dl.length=0`);await p.ev(`[...document.querySelectorAll('button')].find(b=>b.className.includes('pri')&&b.textContent.trim()==='Export')?.click()`);
 let n=0;while(n++<120&&!(await p.ev('window.__dl.length')))await p.sleep(500);
 const b=await p.ev(`new Promise(res=>{const b=window.__dl[0];if(!b)return res(null);const r=new FileReader();r.onload=()=>res(r.result.split(',')[1]);r.readAsDataURL(b)})`);
 if(b)fs.writeFileSync(path.join(out,'deck.'+(f==='png'?'zip':f)),Buffer.from(b,'base64'));R[f]=b?Buffer.from(b,'base64').length:null}
// Image Studio: open a generated picture, adjust, export
await p.go('#/image',2000);
R.upload=await p.ev(`new Promise(res=>{const c=document.createElement('canvas');c.width=640;c.height=400;const x=c.getContext('2d');x.fillStyle='#2448C8';x.fillRect(0,0,640,400);x.fillStyle='#F04E18';x.fillRect(120,90,260,200);c.toBlob(b=>{const i=document.querySelector('.ims-up input[type=file]');const dt=new DataTransfer();dt.items.add(new File([b],'rep.png',{type:'image/png'}));i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}));res(true)},'image/png')})`);
await p.sleep(3500);R.editor=await p.ev(`({hash:location.hash,canvas:[...document.querySelectorAll('main canvas')].map(c=>c.width+'x'+c.height),buttons:[...document.querySelectorAll('main button')].map(b=>(b.getAttribute('aria-label')||b.textContent).trim()).filter(t=>/export|undo|light|crop|before/i.test(t)).slice(0,10)})`);
await p.shot(path.join(out,'image.png'));
R.errors=p.errors;await p.close();console.log(JSON.stringify(R,null,1));
