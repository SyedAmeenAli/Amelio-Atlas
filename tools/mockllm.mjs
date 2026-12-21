// Test stand-in for an OpenAI-compatible endpoint. Not a model: it returns canned text so the proxy and UI paths can be tested.
import http from 'node:http';let n=0;
http.createServer((q,s)=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{n++;const j=JSON.parse(b||'{}');const u=j.messages?.[1]?.content||'';
 if(/FAIL429/.test(u)){s.writeHead(429,{'retry-after':'7'});return s.end('{}')}
 if(/FAIL401/.test(u)){s.writeHead(401);return s.end('{}')}
 s.writeHead(200,{'content-type':'application/json'});s.end(JSON.stringify({choices:[{message:{content:'MOCK REPLY. system='+(j.messages[0].content.slice(0,40))+' | passages='+(u.match(/\[p\.\d+\]/g)||[]).length}}]}))})}).listen(8799,'127.0.0.1');
