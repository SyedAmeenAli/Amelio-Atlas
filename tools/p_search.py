p='src/lib/search.ts';s=open(p,encoding='utf8').read()
a="import {REFS} from './refs';"
assert s.count(a)==1
s=s.replace(a,a+"\nimport {GROUPS,MORE} from './nav';import {LESSONS} from './lessons';import {CASES} from './cases';import {TRENDS} from './trends';import {CBOARDS} from './curated';import {idbGet} from './io';")
a=" const ms=new MiniSearch<Hit>("
assert s.count(a)==1
add=""" [...GROUPS.flatMap(g=>g.items.map(i=>({...i,g:g.label}))),...MORE.map(i=>({...i,g:'More tools'}))].forEach((i,n)=>docs.push({id:'page'+n,kind:'Page',title:i.label,sub:i.g+' · '+i.tip,href:i.to,excerpt:i.tip}));
 LESSONS.forEach(l=>docs.push({id:'les'+l.id,kind:'Lesson',title:l.title,sub:'Design rule · '+l.job,href:'/learn/'+l.id,excerpt:l.define+' '+l.why+' '+l.solves}));
 CASES.forEach(c=>docs.push({id:'case'+c.id,kind:'Case study',title:c.title,sub:c.cats.join(', ')+' · '+c.by,href:'/cases/'+c.id,excerpt:c.blurb+' '+c.f.background.t}));
 TRENDS.forEach(t=>docs.push({id:'trend'+t.id,kind:'Trend',title:t.title,sub:t.cat+' · '+t.period,href:'/trends/'+t.id,excerpt:t.blurb+' '+t.observed.join(' ')}));
 CBOARDS.forEach(b=>docs.push({id:'board'+b.id,kind:'Curated board',title:b.title,sub:b.theme+' · '+b.pages.length+' pages',href:'/boards/'+b.id,excerpt:b.blurb}));
"""
s=s.replace(a,add+a)
# local hits
a="export async function search(q:string,limit=40):Promise<(Hit&{snippet:string})[]>{\n if(!q.trim())return [];const {ms,docs}=await buildIndex();"
assert s.count(a)==1
b="""const PK:[string,string,string][]=[['logo-project','Logo Studio','/logo'],['image-project','Image Studio','/image'],['uikit-project','UI / UX Studio','/uibuilder'],['site-project','Website Studio','/website'],['poster-project','Poster Studio','/poster'],['board-project','Whiteboard','/board'],['shape-project','Shape Lab','/shape'],['client-deck','Client Mode deck','/client']];
// Your own saved work (collections and studio projects). Read live each time, so it is never stale.
async function mine(q:string):Promise<(Hit&{snippet:string})[]>{
 const w=q.toLowerCase().split(/\\s+/).filter(Boolean);const out:(Hit&{snippet:string})[]=[];
 try{const b=JSON.parse(localStorage.getItem('atlas.boards')||'{}') as Record<string,any[]>;for(const n of Object.keys(b))if(w.every(x=>n.toLowerCase().includes(x)))out.push({id:'col'+n,kind:'Collection',title:n,sub:b[n].length+' saved references',href:'/collections/'+encodeURIComponent(n),snippet:''})}catch{}
 for(const[k,name,to]of PK){const hay=(name+' project saved my work').toLowerCase();if(!w.every(x=>hay.includes(x)))continue;try{if(await idbGet(k))out.push({id:'proj'+k,kind:'Project',title:name+' project',sub:'Saved in this browser',href:to,snippet:''})}catch{}}
 return out}
export async function search(q:string,limit=40):Promise<(Hit&{snippet:string})[]>{
 if(!q.trim())return [];const {ms,docs}=await buildIndex();const own=await mine(q);"""
s=s.replace(a,b)
a=" return res.slice(0,limit).map(r=>{"
assert s.count(a)==1
s=s.replace(a," return [...own,...res.slice(0,limit).map(r=>{").replace("return {...d,snippet}});\n}","return {...d,snippet}})];\n}")
open(p,'w',encoding='utf8').write(s)
