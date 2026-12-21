// AMELIO Atlas AI proxy. Zero dependencies. Keeps API keys on the server; the browser never sees them.
// Run: node server/atlas-ai.mjs        (listens on 127.0.0.1:8787; the Vite dev and preview servers proxy /api to it)
import http from 'node:http';
const PORT=+process.env.ATLAS_AI_PORT||8787,HOST=process.env.ATLAS_AI_HOST||'127.0.0.1';
const env=process.env;
const providers=()=>{const P=[];
 P.push({id:'anthropic',label:'Anthropic (Claude)',configured:!!env.ANTHROPIC_API_KEY,model:env.ANTHROPIC_MODEL||'claude-sonnet-5-5',local:false});
 const base=env.OPENAI_COMPAT_BASE_URL||(env.OPENAI_COMPAT_API_KEY?'https://api.openai.com/v1':'');const local=/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])/.test(base);
 P.push({id:'openai-compatible',label:'OpenAI-compatible endpoint (OpenAI, OpenRouter, Ollama, LM Studio…)',configured:!!base&&!!env.OPENAI_COMPAT_MODEL&&(local||!!env.OPENAI_COMPAT_API_KEY),model:env.OPENAI_COMPAT_MODEL||'',local});
 return P};
const active=()=>{const P=providers().filter(p=>p.configured);const want=env.AI_PROVIDER;return P.find(p=>p.id===want)||P[0]||null};
const RULES='Rules: answer in plain, specific language. Do not invent page numbers, sources or facts that are not in the supplied passages. If the passages do not answer the question, say so. Do not imitate the exact style of a living artist or reproduce an existing trademarked identity; describe principles instead. Keep to what is asked.';
const SYS={
 ask:'You answer questions about the AMELIO Design Encyclopedia, a 405-page design reference. Use only the numbered passages provided. Cite pages as [p.N] using the PDF page number given with each passage. '+RULES,
 explain:'You explain one page of the AMELIO Design Encyclopedia to a non-designer in plain words: what it shows, why it matters, and one thing to try. Use only the passage given and cite it as [p.N]. '+RULES,
 brief:'You write a one-page design brief from the details a user gives. Sections: Goal, Audience, Key message, Tone, Constraints, Deliverables, Risks and open questions. Mark anything the user did not supply as an assumption. If atlas passages are given, point to them as [p.N] for further reading. '+RULES,
 concepts:'You propose three distinct design directions for the project described. For each: a name, the idea in two sentences, colour mood, type character (describe, do not name proprietary fonts unless asked), layout approach, and one risk. If atlas passages are given, cite them as [p.N]. '+RULES};
const MAXBODY=64*1024,RL=new Map();
const limited=ip=>{const now=Date.now(),a=(RL.get(ip)||[]).filter(t=>now-t<60000);a.push(now);RL.set(ip,a);return a.length>20};
const send=(res,code,obj,h={})=>{const b=JSON.stringify(obj);res.writeHead(code,{'content-type':'application/json','cache-control':'no-store',...h});res.end(b)};
const clip=(s,n)=>String(s||'').slice(0,n);
function prompt(b){const ps=Array.isArray(b.passages)?b.passages.slice(0,6).map(p=>`[p.${+p.pdf||0}] ${clip(p.title,120)}\n${clip(p.text,1500)}`).join('\n\n'):'';
 return (ps?`Atlas passages:\n${ps}\n\n`:'')+`User input:\n${clip(b.input,4000)}`}
async function callUpstream(p,system,user,signal){
 if(p.id==='anthropic'){const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal,headers:{'content-type':'application/json','x-api-key':env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:p.model,max_tokens:1200,system,messages:[{role:'user',content:user}]})});
  return{r,text:async j=>(j.content||[]).filter(c=>c.type==='text').map(c=>c.text).join('\n')}}
 const base=(env.OPENAI_COMPAT_BASE_URL||'https://api.openai.com/v1').replace(/\/$/,'');const h={'content-type':'application/json'};if(env.OPENAI_COMPAT_API_KEY)h.authorization='Bearer '+env.OPENAI_COMPAT_API_KEY;
 const r=await fetch(base+'/chat/completions',{method:'POST',signal,headers:h,body:JSON.stringify({model:p.model,max_tokens:1200,messages:[{role:'system',content:system},{role:'user',content:user}]})});
 return{r,text:async j=>j.choices?.[0]?.message?.content||''}}
const server=http.createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://x');const ip=req.socket.remoteAddress||'?';
  if(req.method==='GET'&&url.pathname==='/api/ai/status'){const a=active();return send(res,200,{server:true,active:a?a.id:null,providers:providers().map(({id,label,configured,model,local})=>({id,label,configured,model:configured?model:'',local}))})}
  if(req.method==='POST'&&url.pathname==='/api/ai/text'){
   if(limited(ip))return send(res,429,{error:'rate_limit',message:'Too many requests from this browser. Wait a minute and try again.'},{'retry-after':'60'});
   let n=0;const ch=[];for await(const c of req){n+=c.length;if(n>MAXBODY)return send(res,413,{error:'too_large',message:'The request is too large.'});ch.push(c)}
   let b;try{b=JSON.parse(Buffer.concat(ch).toString('utf8'))}catch{return send(res,400,{error:'bad_json',message:'The request was not valid JSON.'})}
   if(!SYS[b.task])return send(res,400,{error:'bad_task',message:'Unknown task.'});if(!String(b.input||'').trim())return send(res,400,{error:'empty',message:'Nothing to send.'});
   const p=active();if(!p)return send(res,503,{error:'no_provider',message:'No AI provider is configured on the server. See SETUP_REQUIRED.md.'});
   const ac=new AbortController();const to=setTimeout(()=>ac.abort(),60000);
   try{const{r,text}=await callUpstream(p,SYS[b.task],prompt(b),ac.signal);
    if(r.status===429){const ra=r.headers.get('retry-after')||'30';return send(res,429,{error:'provider_rate_limit',message:`The provider is rate-limiting requests. Try again in about ${ra} seconds.`},{'retry-after':ra})}
    if(r.status===401||r.status===403)return send(res,502,{error:'provider_auth',message:'The provider rejected the credentials. Check the key and model name on the server.'});
    if(!r.ok)return send(res,502,{error:'provider_error',message:`The provider returned an error (HTTP ${r.status}).`});
    const j=await r.json();const t=(await text(j)).trim();if(!t)return send(res,502,{error:'empty_reply',message:'The provider returned no text.'});
    return send(res,200,{text:t,provider:p.id,model:p.model,kind:'ai'})}
   catch(e){return send(res,e.name==='AbortError'?504:502,{error:e.name==='AbortError'?'timeout':'network',message:e.name==='AbortError'?'The provider took too long (60 s).':'Could not reach the provider.'})}
   finally{clearTimeout(to)}}
  send(res,404,{error:'not_found'})}catch{send(res,500,{error:'server',message:'Server error.'})}});
server.listen(PORT,HOST,()=>console.log(`Atlas AI proxy on http://${HOST}:${PORT} · active provider: ${active()?.id||'none'}`));
