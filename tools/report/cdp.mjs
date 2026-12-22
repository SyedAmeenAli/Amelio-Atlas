// Minimal Chrome DevTools Protocol driver (no dependencies; Node 22+). Used only to produce report evidence.
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const CHROME='C:/Program Files/Google/Chrome/Application/chrome.exe';
export async function launch(port=9333,keepDir){
 const dir=keepDir||fs.mkdtempSync(path.join(os.tmpdir(),'atlas-rep-'));
 const p=spawn(CHROME,['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+dir,'--no-first-run','--disable-gpu','--hide-scrollbars','about:blank'],{stdio:'ignore'});
 let ws=null;for(let i=0;i<50&&!ws;i++){await new Promise(r=>setTimeout(r,200));try{const t=await (await fetch(`http://127.0.0.1:${port}/json`)).json();ws=t.find(x=>x.type==='page')?.webSocketDebuggerUrl}catch{}}
 if(!ws)throw new Error('chrome did not start');
 const sock=new WebSocket(ws);await new Promise(r=>sock.onopen=r);
 let id=0;const pend=new Map();const listeners=[];
 sock.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id)}else listeners.forEach(f=>f(m))};
 const send=(method,params={})=>new Promise((res,rej)=>{const i=++id;pend.set(i,m=>m.error?rej(new Error(method+': '+m.error.message)):res(m.result));sock.send(JSON.stringify({id:i,method,params}))});
 const on=f=>listeners.push(f);
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Log.enable');
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const ev=async(expr)=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error('eval: '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text));return r.result.value};
 const shot=async(file)=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(file,Buffer.from(r.data,'base64'))};
 const size=(w,h,mobile=false)=>send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile});
 const close=async()=>{try{await send('Browser.close')}catch{}try{p.kill()}catch{}if(!keepDir)setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true})}catch{}},1500)};
 return {send,on,ev,shot,size,sleep,close};
}
