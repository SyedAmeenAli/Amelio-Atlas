import {ReactNode} from 'react';
import {Block,Plan,colOf,hasText,isDone,isList,numbers,safeUrl} from '../../lib/planner';
import {PRIO} from '../../lib/planner';
import {longDay,showDay,showEst} from '../../lib/plannerDates';
import {useBlob} from './bits';
// The plan as a clean page: used for reading and for print or PDF. Text is only ever shown as text; the few marks (**bold**, *italic*, `code`, links) become elements here.
const RE=/(`[^`\n]+`|\*\*[^*\n]+\*\*|(?<![\w*])\*[^*\s][^*\n]*\*(?![\w*])|\[[^\]\n]+\]\([^)\s]+\)|https?:\/\/[^\s<>)]+)/g;
export function Inline({s}:{s:string}):ReactNode{return s.split(RE).map((x,i)=>{if(i%2===0)return x;if(x[0]==='`')return <code key={i}>{x.slice(1,-1)}</code>;if(x.startsWith('**'))return <strong key={i}>{x.slice(2,-2)}</strong>;if(x[0]==='*')return <em key={i} className="it">{x.slice(1,-1)}</em>;
 const m=x.match(/^\[([^\]]+)\]\(([^)]+)\)$/);const u=safeUrl(m?m[2]:x);return u?<a key={i} href={u} {...(u.startsWith('#')?{}:{target:'_blank',rel:'noreferrer'})}>{m?m[1]:x}</a>:x})}
function Pic({b,p}:{b:Block;p:Plan}){const u=useBlob(p.images[b.img||'']);return <figure>{u?<img src={u} alt={b.text}/>:<p className="n9-note">This picture is missing.</p>}{b.text&&<figcaption>{b.text}</figcaption>}</figure>}
export function Notes({p}:{p:Plan}){const no=numbers(p.blocks);
 const seen=p.blocks.map((b,i)=>({b,n:no[i]})).filter(({b})=>!hasText(b.t)||b.text.trim()||b.t==='code'&&b.text);
 // headings never skip a level for screen readers; how they look follows what was chosen
 const lv:Record<string,number>={};let last=1;for(const{b}of seen)if(b.t==='h1'||b.t==='h2'||b.t==='h3')last=lv[b.id]=Math.min(+b.t[1]+1,last+1);
 return <>{seen.map(({b,n})=>{const H=`h${lv[b.id]||2}` as 'h2'|'h3'|'h4';const t=<Inline s={b.text}/>;const st=isList(b.t)&&b.depth?{marginLeft:b.depth*26}:undefined;
  switch(b.t){case'h1':case'h2':case'h3':return <H key={b.id} className={'d'+b.t[1]}>{t}</H>;case'quote':return <blockquote key={b.id}>{t}</blockquote>;case'callout':return <aside key={b.id} className="co">{t}</aside>;case'code':return <pre key={b.id}>{b.text}</pre>;case'hr':return <hr key={b.id}/>;case'image':return <Pic key={b.id} b={b} p={p}/>;
   case'link':return b.url?<p key={b.id} className="lk"><a href={b.url} {...(b.url.startsWith('#')?{}:{target:'_blank',rel:'noreferrer'})}>{b.text||b.url}</a>{b.text&&!b.url.startsWith('#')&&<small> {b.url}</small>}</p>:<p key={b.id}>{t}</p>;
   case'ul':case'ol':case'check':return <p key={b.id} className={'li '+b.t+(b.done?' ok':'')} style={st}><span className="mk">{b.t==='ul'?'•':b.t==='ol'?n+'.':<><span aria-hidden="true">{b.done?'☑':'☐'}</span><span className="sr">{b.done?'Done: ':'To do: '}</span></>}</span><span>{t}</span></p>;
   default:return <p key={b.id}>{t}</p>}})}</>}
export default function Doc({p,what,now}:{p:Plan;what:'notes'|'tasks'|'all';now:string}){const has=p.blocks.some(b=>b.text.trim()||b.t==='image');
 return <article className="pl-read"><h1>{p.title}</h1>{what!=='tasks'&&(has?<Notes p={p}/>:what==='notes'&&<p className="n9-note">There are no notes yet.</p>)}
  {what!=='notes'&&!!p.tasks.length&&<section className="rt"><h2 className="d1">Tasks</h2>{p.cols.map(c=>{const l=p.tasks.filter(t=>colOf(p,t).id===c.id);return l.length?<section key={c.id}><h3 className="d2">{c.name} <small>{l.length}</small></h3>{l.map(t=><div key={t.id} className="rk"><p className="li check"><span className="mk"><span aria-hidden="true">{isDone(p,t)?'☑':'☐'}</span><span className="sr">{isDone(p,t)?'Done: ':'To do: '}</span></span><span><b>{t.title||'Untitled task'}</b><small>{[t.due?`due ${showDay(t.due,now)}`:t.start?`starts ${showDay(t.start,now)}`:'',t.prio?PRIO[t.prio].toLowerCase()+' priority':'',t.est?showEst(t.est):'',...t.tags.map(x=>'#'+x),t.link?`${t.link.title} (${t.link.studio})`:''].filter(Boolean).join(', ')}</small></span></p>{t.note&&<p className="nt">{t.note}</p>}{t.subs.map(s=><p key={s.id} className="li check" style={{marginLeft:26}}><span className="mk" aria-hidden="true">{s.done?'☑':'☐'}</span><span>{s.text}</span></p>)}</div>)}</section>:null})}</section>}
  <footer>{longDay(now)}</footer></article>}
