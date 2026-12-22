// Planner: Markdown in and out, pasted web text, the calendar file, and the prompt for a coding agent.
import {BT,Block,Plan,Prio,Task,blankPlan,blk,colOf,hasText,isDone,isList,mkTask,patchBlock,planInfo,safeUrl,uid} from './planner';
import {addDays,isDay,readEst,showEst} from './plannerDates';
// ---------- Markdown out
const CALL='[!NOTE]',MARK='<!-- amelio:tasks -->';
const LOOKS=/^(#{1,6} |>|[-*+] |\d+[.)] |```|!\[|\[(?:\\.|[^\]\\])*\]\([^)\s]*\)$|https?:\/\/\S+$|<|\\|-{3,}$|\*{3,}$|_{3,}$|\s)/;
/** A backslash in front of a line that would otherwise read as a heading, a list and so on. */
const guard=(l:string)=>l===''?'<br>':LOOKS.test(l)?'\\'+l:l;
const item=(s:string)=>{const l=s.replace(/\s*\n\s*/g,' ');return/^(\[[ xX]\] |\\)/.test(l)?'\\'+l:l};
const linkOut=(text:string,url:string)=>text?`[${text.replace(/[\\\]]/g,'\\$&')}](${url})`:`<${url}>`;
const EXT:Record<string,string>={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/svg+xml':'svg','image/avif':'avif'};
export const imgName=(p:Plan,k:string)=>`images/${k}.${EXT[p.images[k]?.type]||'png'}`;
function blockMd(b:Block,p:Plan|null,num:number,taskNo?:number):string{
 const pad='   '.repeat(b.depth||0);
 switch(b.t){case'h1':return'# '+b.text;case'h2':return'## '+b.text;case'h3':return'### '+b.text;case'ul':return pad+'- '+item(b.text);case'ol':return pad+num+'. '+item(b.text);
  case'check':return`${pad}- [${b.done?'x':' '}] ${item(b.text)}${taskNo?` <!-- task ${taskNo} -->`:''}`;
  case'quote':return b.text.split('\n').map(l=>'> '+l).join('\n');case'callout':return['> '+CALL,...b.text.split('\n').map(l=>'> '+l)].join('\n');
  case'code':{const f='`'.repeat(Math.max(3,...(b.text.match(/`+/g)||[]).map(x=>x.length+1)));return`${f}\n${b.text}\n${f}`}
  case'hr':return'---';case'link':return b.url?linkOut(b.text,b.url):guard(b.text);
  case'image':return`![${b.text.replace(/[\\\]]/g,'\\$&')}](${p&&b.img&&p.images[b.img]?imgName(p,b.img):'missing'})`;
  default:return b.text.split('\n').map(guard).join('\n')}}
const empty=(b:Block)=>hasText(b.t)&&!b.text.trim();
/** Blocks as Markdown. Lines that are still empty are left out. */
export function blocksToMd(bs:Block[],p:Plan|null=null,no:Map<string,number>=new Map()):string{
 const out:string[]=[];let prev:Block|null=null;const c=[0,0,0,0];
 for(const b of bs){if(empty(b)){prev=prev&&isList(prev.t)&&isList(b.t)?prev:null;continue}
  const d=b.depth||0;if(!isList(b.t))c.fill(0);else{c.fill(0,d+1);if(b.t!=='ol')c[d]=0;else c[d]++}
  if(out.length&&!(prev&&isList(prev.t)&&isList(b.t)))out.push('');out.push(blockMd(b,p,c[d],b.task?no.get(b.task):undefined));prev=b}
 return out.join('\n')}
const titleOut=(s:string)=>(s.replace(/\s*\n\s*/g,' ').trim()||'Untitled task').replace(/(^|\s)([#!~<\\])/g,'$1\\$2').replace(/(\s)((?:start|due):)/g,'$1\\$2');
const taskMd=(t:Task,done:boolean,comments:boolean)=>[`- [${done?'x':' '}] ${titleOut(t.title)}${t.prio?' !'+['','low','medium','high'][t.prio]:''}${t.tags.map(x=>' #'+x.replace(/\s+/g,'-')).join('')}${t.est?' ~'+showEst(t.est).replace(' ',''):''}${t.start?' start:'+t.start:''}${t.due?' due:'+t.due:''}`,
 ...(t.note.trim()?t.note.split('\n').map(l=>'  > '+l):[]),...t.subs.map(s=>`  - [${s.done?'x':' '}] ${item(s.text)}`),...(t.link?[`  Project: ${linkOut(t.link.title,'#'+t.link.open)}${comments?` <!-- ${encodeURIComponent(t.link.studio)} ${encodeURIComponent(t.link.uid)} -->`:''}`]:[])].join('\n');
/** The whole plan as Markdown. With `comments` it can be read back exactly; without them it is cleaner to read. */
export function toMd(p:Plan,comments=true):string{
 const byCol=p.cols.map(c=>({c,l:p.tasks.filter(t=>t.status===c.id)}));const no=new Map<string,number>();byCol.flatMap(x=>x.l).forEach((t,i)=>no.set(t.id,i+1));
 const notes=blocksToMd(p.blocks,p,comments?no:new Map());const out=['# '+p.title.replace(/\s*\n\s*/g,' ')];if(notes)out.push('',notes);
 if(p.tasks.length){out.push('',...(comments?[MARK]:[]),'## Tasks');for(const{c,l}of byCol)if(l.length||comments)out.push('',`### ${c.name}${comments&&c.done?' <!-- done -->':''}`,...(l.length?['',l.map(t=>taskMd(t,isDone(p,t),comments)).join('\n')]:[]))}
 return out.join('\n')+'\n'}
// ---------- Markdown in
const unesc=(s:string)=>s.replace(/\\([\\\]])/g,'$1');
export type MdOpts={/** pictures that came with the file: path -> picture */files?:Map<string,Blob>;images?:Record<string,Blob>;/** note line -> task number, filled while reading */links?:Map<string,number>};
const LINK=/^\[((?:\\.|[^\]\\])*)\]\((\S*?)\)$/;
export function mdToBlocks(md:string,o:MdOpts={}):Block[]{
 const L=md.replace(/\r\n?/g,'\n').replace(/\t/g,'    ').split('\n');const out:Block[]=[];let para:string[]=[];let deep:number[]=[];
 const flush=()=>{if(para.length)out.push(blk('p',para.join('\n')));para=[]};
 for(let i=0;i<L.length;i++){const raw=L[i],l=raw.trim();let m:RegExpMatchArray|null;
  if(!l){flush();if(!/^\s*([-*+]|\d+[.)]) /.test(L[i+1]||''))deep=[];continue}
  if(raw.startsWith('\\')){para.push(raw.slice(1));continue}
  if((m=l.match(/^(`{3,}|~{3,})[^`]*$/))){flush();const body:string[]=[];const f=m[1];while(++i<L.length&&!(L[i].trim().startsWith(f)&&/^[`~]+$/.test(L[i].trim())))body.push(L[i]);out.push(blk('code',body.join('\n')));continue}
  if((m=l.match(/^(#{1,6})\s+(.*?)(?:\s+#+)?$/))){flush();out.push(blk(('h'+Math.min(3,m[1].length)) as BT,m[2]));continue}
  if(/^(-\s*){3,}$|^(\*\s*){3,}$|^(_\s*){3,}$/.test(l)){flush();out.push(blk('hr'));continue}
  if(l.startsWith('>')){flush();const q:string[]=[];for(;i<L.length&&L[i].trim().startsWith('>');i++)q.push(L[i].trim().replace(/^> ?/,''));i--;if(/^\[!\w+\]$/.test(q[0].trim())){q.shift();out.push(blk('callout',q.join('\n')))}else out.push(blk('quote',q.join('\n')));continue}
  if((m=raw.match(/^(\s*)(?:([-*+])|(\d+)[.)])\s+(.*)$/))){flush();const ind=m[1].length;while(deep.length&&ind<=deep[deep.length-1])deep.pop();const depth=Math.min(3,deep.length);deep.push(ind);let text=m[4];const c=text.match(/^\[([ xX])\]\s+(.*)$|^\[([ xX])\]$/);
   const d=depth?{depth}:{};if(c&&m[2]){text=c[2]??'';const tn=text.match(/\s*<!-- task (\d+) -->$/);if(tn)text=text.slice(0,tn.index);const b=blk('check',text.replace(/^\\/,''),{done:(c[1]??c[3])!==' ',...d});if(tn)o.links?.set(b.id,+tn[1]);out.push(b)}
   else out.push(blk(m[2]?'ul':'ol',text.replace(/^\\/,''),d));continue}
  if((m=l.match(/^!\[((?:\\.|[^\]\\])*)\]\(([^)\s]*)(?:\s+"[^"]*")?\)$/))){flush();const alt=unesc(m[1]);const f=o.files?.get(m[2].replace(/^\.\//,''));const u=safeUrl(m[2]);
   if(f&&o.images){const k=uid('i');o.images[k]=f;out.push(blk('image',alt,{img:k}))}else if(u)out.push(blk('link',alt||'Picture',{url:u}));else out.push(blk('p',`Picture not included: ${alt||m[2]}`));continue}
  if((m=l.match(LINK))&&safeUrl(m[2])){flush();out.push(blk('link',unesc(m[1]),{url:safeUrl(m[2])}));continue}
  if((m=l.match(/^<?(https?:\/\/[^\s<>]+)>?$/))&&safeUrl(m[1])){flush();out.push(blk('link','',{url:safeUrl(m[1])}));continue}
  if(/^<!--.*-->$/.test(l)){flush();continue}
  para.push(l==='<br>'?'':raw.replace(/ {2,}$/,'').trimStart())}
 flush();return out}
const TASK=/^(.*?)(?: !(low|medium|high))?((?: #[^\s#]+)*)(?: ~(\d+h(?:\d+m)?|\d+m))?(?: start:(\d{4}-\d{2}-\d{2}))?(?: due:(\d{4}-\d{2}-\d{2}))?$/;
/** Reads a plan from Markdown: any note works, and a file this Planner wrote also brings its board back. */
export function mdToPlan(md:string,name='Imported plan',files?:Map<string,Blob>):Plan{
 const src=md.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');const at=src.split('\n').findIndex(l=>l.trim()===MARK);const lines=src.split('\n');const images:Record<string,Blob>={};const links=new Map<string,number>();
 let bs=mdToBlocks((at<0?lines:lines.slice(0,at)).join('\n'),{files,images,links});let title=name;if(bs[0]?.t==='h1'){title=bs[0].text||name;bs=bs.slice(1)}
 const p:Plan={...blankPlan(title.slice(0,120)),blocks:bs.length?bs:[blk('p')],images};if(at<0)return p;
 const cols:Plan['cols']=[],tasks:Task[]=[];let cur:Task|null=null;
 for(const raw of lines.slice(at+1)){let m:RegExpMatchArray|null;
  if((m=raw.match(/^### (.*?)( <!-- done -->)?\s*$/))){cols.push({id:'c'+cols.length,name:m[1]||'Column',...(m[2]?{done:true}:{})});cur=null;continue}
  if((m=raw.match(/^- \[([ xX])\] (.*?)\s*$/))&&cols.length){const k=m[2].match(TASK)!;const est=k[4]?readEst(k[4]):null;
   cur=mkTask({...p,cols},{title:k[1].replace(/(^|\s)\\(?=[#!~<\\]|start:|due:)/g,'$1'),status:cols[cols.length-1].id,prio:(k[2]?['','low','medium','high'].indexOf(k[2]):0) as Prio,tags:k[3].split(' ').filter(Boolean).map(x=>x.slice(1)),...(est?{est}:{}),...(isDay(k[5])?{start:k[5]}:{}),...(isDay(k[6])?{due:k[6]}:{}),...(cols[cols.length-1].done?{doneAt:Date.now()}:{})});tasks.push(cur);continue}
  if(!cur)continue;
  if((m=raw.match(/^ {2}> ?(.*)$/))){cur.note+=(cur.note?'\n':'')+m[1];continue}
  if((m=raw.match(/^ {2}- \[([ xX])\] ?(.*)$/))){cur.subs.push({id:uid('s'),text:m[2].replace(/^\\/,''),done:m[1]!==' '});continue}
  if((m=raw.match(/^ {2}Project: \[((?:\\.|[^\]\\])*)\]\(#(\/\w\S*?)\)(?: <!-- (\S*) (\S+) -->)?$/))){const dec=(s?:string)=>{try{return decodeURIComponent(s||'')}catch{return''}};cur.link={title:unesc(m[1]),open:m[2],studio:dec(m[3]),uid:dec(m[4])}}}
 if(cols.length>1&&cols.some(c=>c.done)&&cols.some(c=>!c.done)){p.cols=cols;p.tasks=tasks}
 else p.tasks=tasks.map(t=>({...t,status:p.cols[0].id}));
 let q=p;const taken=new Set<string>();for(const[bid,k]of links){const t=p.tasks[k-1];if(!t||taken.has(t.id))continue;taken.add(t.id);q=patchBlock(q,bid,{task:t.id});q={...q,blocks:q.blocks.map(b=>b.id===bid?{...b,text:t.title,done:isDone(q,t)}:b)}}
 return q}
// ---------- pasted web text. Only the words and their structure are kept: no styles, no scripts, nothing is loaded.
const SKIP=new Set(['SCRIPT','STYLE','TEMPLATE','NOSCRIPT','HEAD','IFRAME','OBJECT','SVG','BUTTON','SELECT','META','LINK','TITLE']);
const BLOCKY='P,DIV,UL,OL,LI,H1,H2,H3,H4,H5,H6,BLOCKQUOTE,PRE,TABLE,HR,SECTION,ARTICLE'.split(',');
export function htmlToBlocks(html:string):Block[]{
 const doc=new DOMParser().parseFromString(html.slice(0,3e6),'text/html');const out:Block[]=[];
 const wrap=(s:string,m:string)=>{const t=s.trim();return t?s.replace(t,()=>m+t+m):s};
 const inline=(n:Node):string=>{if(n.nodeType===3)return(n.textContent||'').replace(/\s+/g,' ');if(n.nodeType!==1)return'';const e=n as HTMLElement;const T=e.tagName.toUpperCase();if(SKIP.has(T))return'';if(T==='BR')return'\n';
  const s=[...e.childNodes].map(inline).join('');const plain=/^(normal|[1-4]00)$/.test(e.style?.fontWeight||'');
  if((T==='B'||T==='STRONG')&&!plain)return wrap(s,'**');if(T==='I'||T==='EM')return wrap(s,'*');if(T==='CODE')return wrap(s,'`');
  if(T==='A'){const u=safeUrl(e.getAttribute('href')||'');const t=s.trim();return u&&t&&!u.startsWith('#')?(t===u||t+'/'===u?u:`[${t}](${u})`):s}return s};
 const push=(t:BT,s:string,x:Partial<Block>={})=>{const v=s.replace(/ *\n */g,'\n').trim();if(v&&out.length<3000)out.push(blk(t,isList(t)||/^h\d$/.test(t)?v.replace(/\n+/g,' '):v,x))};
 const inner=(e:Element)=>e.querySelector(BLOCKY.join(','))!==null;
 const walk=(e:Element,depth:number)=>{let run='';const flush=()=>{const s=run.trim();run='';if(!s)return;const m=s.match(LINK);if(m&&safeUrl(m[2]))out.push(blk('link',unesc(m[1]),{url:safeUrl(m[2])}));else push('p',s)};
  for(const n of [...e.childNodes]){if(n.nodeType!==1){run+=inline(n);continue}const c=n as HTMLElement;const T=c.tagName.toUpperCase();if(SKIP.has(T))continue;
   if(!BLOCKY.includes(T)&&!inner(c)){run+=inline(c);continue}flush();
   if(/^H[1-6]$/.test(T))push(('h'+Math.min(3,+T[1])) as BT,inline(c).replace(/\*\*/g,''));
   else if(T==='UL'||T==='OL')for(const li of [...c.children]){if(li.tagName==='UL'||li.tagName==='OL'){walk({childNodes:[li]} as unknown as Element,depth+1);continue}
     const kids=[...li.childNodes];const sub=kids.filter(k=>/^(UL|OL)$/.test((k as Element).tagName||''));const box=li.querySelector('input[type=checkbox]');const own=kids.filter(k=>!sub.includes(k)).map(inline).join('');const mark=own.trim().match(/^\[([ xX])\]\s+/);
     push(box||mark?'check':T==='UL'?'ul':'ol',mark?own.trim().slice(mark[0].length):own,{...(depth?{depth:Math.min(3,depth)}:{}),...(box||mark?{done:box?box.hasAttribute('checked'):mark![1]!==' '}:{})});
     sub.forEach(s=>walk({childNodes:[s]} as unknown as Element,depth+1))}
   else if(T==='BLOCKQUOTE')push('quote',[...c.childNodes].map(k=>inline(k)+(BLOCKY.includes((k as Element).tagName)?'\n':'')).join(''));
   else if(T==='PRE'){const v=(c.textContent||'').replace(/\n$/,'');if(v.trim())out.push(blk('code',v))}
   else if(T==='HR')out.push(blk('hr'));
   else if(T==='TABLE')for(const r of [...c.querySelectorAll('tr')])push('p',[...r.children].map(x=>inline(x).trim()).join(' | '));
   else walk(c,depth)}
  flush()};
 walk(doc.body,0);return out}
/** Decides what a paste becomes. Null means: let the browser paste it as ordinary text. */
export function pasteBlocks(html:string,text:string):Block[]|null{
 if(html){const b=htmlToBlocks(html);if(b.length>1||b.length===1&&b[0].t!=='p')return b}
 const t=text.replace(/\r\n?/g,'\n').trim();if(!t)return null;if(!t.includes('\n')&&!/^https?:\/\/\S+$/.test(t))return null;
 const b=mdToBlocks(t);return b.length?b:null}
// ---------- calendar file (.ics): one all-day entry per open task that has a date
const icsText=(s:string)=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1');
/** Lines may hold 75 bytes; longer ones continue on the next line after a space. Never splits a letter. */
function fold(l:string){const enc=new TextEncoder();const out:string[]=[];let cur='',n=0;for(const ch of l){const w=enc.encode(ch).length;if(n+w>75){out.push(cur);cur=' ';n=1}cur+=ch;n+=w}out.push(cur);return out.join('\r\n')}
export const datedTasks=(p:Plan)=>p.tasks.filter(t=>(t.due||t.start)&&!isDone(p,t));
export function toIcs(plans:{id:string;plan:Plan}[],now=new Date()):string{
 const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');const d=(s:string)=>s.replace(/-/g,'');
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//AMELIO Atlas//Planner//EN','CALSCALE:GREGORIAN','X-WR-CALNAME:'+icsText(plans.length===1?plans[0].plan.title:'AMELIO Planner')];
 for(const{id,plan}of plans)for(const t of datedTasks(plan)){const[a,b]=span(t)!;const more=[plan.title+' / '+colOf(plan,t).name,t.prio?['','Low','Medium','High'][t.prio]+' priority':'',t.est?'Takes about '+showEst(t.est):'',t.note,...t.subs.map(s=>(s.done?'[x] ':'[ ] ')+s.text),t.link?'Project: '+t.link.title:''].filter(Boolean).join('\n');
  L.push('BEGIN:VEVENT',`UID:${id}-${t.id}@amelio-atlas`,'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+d(a),'DTEND;VALUE=DATE:'+d(addDays(b,1)),'SUMMARY:'+icsText(t.title||'Untitled task'),'DESCRIPTION:'+icsText(more),...(t.tags.length?['CATEGORIES:'+t.tags.map(icsText).join(',')]:[]),'TRANSP:TRANSPARENT','END:VEVENT')}
 L.push('END:VCALENDAR');return L.map(fold).join('\r\n')+'\r\n'}
/** First and last day of a task. A due date before its start still gives a sensible span. */
export function span(t:Task):[string,string]|null{const a=t.start||t.due,b=t.due||t.start;return a&&b?(a<=b?[a,b]:[b,a]):null}
// ---------- prompt for a coding agent
export function toPrompt(p:Plan):string{
 const open=p.tasks.filter(t=>!isDone(p,t)),done=p.tasks.filter(t=>isDone(p,t));const ord=[...open].sort((a,b)=>b.prio-a.prio||(a.due||'9').localeCompare(b.due||'9'));const notes=blocksToMd(p.blocks);
 return[`You are helping with "${p.title}". Below are the plan's notes and its task list. Work only from what is written here. If something important is missing or unclear, ask before you start.`,
  notes?'\n## Notes\n\n'+notes.replace(/^(#{1,3}) /gm,'##$1 '):'',
  ord.length?'\n## To do, most important first\n\n'+ord.map((t,i)=>[`${i+1}. ${t.title||'Untitled task'}${[t.prio?`${['','low','medium','high'][t.prio]} priority`:'',t.due?'due '+t.due:'',t.est?'about '+showEst(t.est):'',colOf(p,t).name.toLowerCase()].filter(Boolean).map((x,j)=>(j?', ':' (')+x).join('')})`,...(t.note?t.note.split('\n').map(l=>'   '+l):[]),...t.subs.map(s=>`   - [${s.done?'x':' '}] ${s.text}`)].join('\n')).join('\n'):'',
  done.length?'\n## Already done, do not redo\n\n'+done.map(t=>'- '+(t.title||'Untitled task')).join('\n'):'',
  '\n## How to work\n\n1. Say in a few lines how you understand the goal and which task you will do first.\n2. Do one task at a time and keep each change small.\n3. After each task, say what changed and how you checked it.'].filter(Boolean).join('\n')+'\n'}
/** Plain words for searching. */
export const planText=(p:Plan)=>[p.title,planInfo(p),...p.blocks.map(b=>b.text),...p.tasks.flatMap(t=>[t.title,t.note,...t.tags,...t.subs.map(s=>s.text)])].join('\n');
