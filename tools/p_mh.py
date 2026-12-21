import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
# ---- App.tsx
p='src/App.tsx';s=rd(p)
a="import Home from './pages/Home';"
assert s.count(a)==1;s=s.replace(a,a+"import Masthead,{sectionOf} from './components/Masthead';")
# remove old topbar
i=s.index('    <header className="topbar">');j=s.index('</header>',i)+len('</header>\n')
s=s[:i]+s[j:]
# early return for home + gallery
a=" if(!seg[0])return <>"
assert s.count(a)==1
j=s.index('\n',s.index(a))
early=''' const plain=!seg[0]||seg[0]==='discover'||seg[0]==='gallery';const section=sectionOf(path,top);
 if(plain)return <><a className="skip" href="#main">Skip to content</a><Masthead active={section} paper onSearch={()=>setCmd(true)}/>{seg[0]?<main id="main"><Suspense fallback={<div className="wrap note">Loading…</div>}>{view}</Suspense></main>:<Suspense fallback={<div className="wrap note">Loading…</div>}>{view}</Suspense>}{cmd&&<Palette onClose={()=>setCmd(false)}/>}</>;'''
s=s[:s.index(a)]+early+s[j:]
# masthead before shell
a='  <div className={\'shell\'+(mini?\' mini\':\'\')}>'
assert s.count(a)==1
s=s.replace(a,"  <Masthead active={section} paper={false} onSearch={()=>setCmd(true)} railToggle={()=>setOpen(o=>!o)} railOpen={open}/>\n"+a)
# theme seg in rail
a='    <button className="rail-c"'
assert s.count(a)==1
theme='''    <div className="seg rail-theme" role="group" aria-label="Theme">{(['light','dark','system'] as Mode[]).map(m=><button key={m} aria-pressed={mode===m} onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setMode(m);applyMode(m,{x:r.left+r.width/2,y:r.top+r.height/2})}}>{m==='system'?'Auto':m[0].toUpperCase()+m.slice(1)}</button>)}</div>
'''
s=s.replace(a,theme+a)
wr(p,s)
# ---- Home.tsx : remove masthead + menu
p='src/pages/Home.tsx';s=rd(p)
i=s.index('function Menu(');j=s.index('export default function Home')
s=s[:i]+s[j:]
i=s.index('  <header className="hp-mast">');j=s.index('</header>',i)+len('</header>\n')
s=s[:i]+s[j:]
s=s.replace('  {menu&&<Menu close={()=>setMenu(false)} openSearch={openSearch}/>}\n','')
s=s.replace("const[pages,setPages]=useState<Page[]>([]);const[menu,setMenu]=useState(false);","const[pages,setPages]=useState<Page[]>([]);const[mode,setMode]=useState<Mode>(getMode);")
s=s.replace("import {GROUPS,MORE} from '../lib/nav';","import {GROUPS,MORE} from '../lib/nav';")
s=s.replace("const NAV:[string,string][]=[['Explore','/discover'],['Learn','/rules'],['Create','/create'],['Archive','/resources']];\n","")
# footer sitemap + theme
a='   <p className="hp-mono hp-credits">'
assert s.count(a)==1
site='''   <nav className="hp-site" aria-label="All pages">{[...GROUPS.filter(g=>g.id!=='reference'),GROUPS.find(g=>g.id==='reference')!].map(g=><section key={g.id}><h2 className="hp-mono">{g.label}</h2><ul>{g.items.map(i=><li key={i.to}><a href={'#'+i.to}>{i.label}</a></li>)}</ul></section>)}<section><h2 className="hp-mono">Experiments</h2><ul>{MORE.filter(i=>!['/typography','/colour'].includes(i.to)).map(i=><li key={i.to}><a href={'#'+i.to}>{i.label}</a></li>)}</ul></section></nav>
   <div className="hp-tools"><button className="hp-line" onClick={openSearch}>Search the Atlas · Ctrl K</button><span className="hp-mono">Theme for the other pages</span><span className="hp-seg" role="group" aria-label="Theme">{(['light','dark','system'] as Mode[]).map(x=><button key={x} aria-pressed={mode===x} onClick={e=>{setMode(x);const r=e.currentTarget.getBoundingClientRect();applyMode(x,{x:r.left+r.width/2,y:r.top+r.height/2})}}>{x==='system'?'Auto':x[0].toUpperCase()+x.slice(1)}</button>)}</span></div>
'''
s=s.replace(a,site+a)
wr(p,s)
# ---- css
c=rd('src/home.css')
i=c.index('.hp-mast,.hp>main>section,.hp-foot');j=c.index('.hp-hero{')
c=c[:i]+".hp>main>section,.hp-foot{margin:0 auto;max-width:1440px;padding-left:var(--pad);padding-right:var(--pad)}\n.hp>main>section{border-bottom:1px solid var(--rule);max-width:none;padding-left:0;padding-right:0}.hp>main{max-width:1440px;margin:0 auto;padding:0 var(--pad)}\n"+c[j:]
c+="""
.hp-site{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:22px 30px;border-top:1px solid var(--rule);padding-top:22px}.hp-site h2{margin-bottom:8px;color:#5b554d}.hp-site li a{display:block;padding:3px 0;font:400 19px/1.2 'Instrument Serif',serif}.hp-site li a:hover{text-decoration:underline;text-underline-offset:4px}
.hp-tools{grid-column:1/-1;display:flex;gap:16px;align-items:center;flex-wrap:wrap}.hp-line{font:500 11px 'IBM Plex Mono',monospace;letter-spacing:.08em;text-transform:uppercase;border:1px solid var(--ink);background:transparent;color:var(--ink);padding:8px 14px;border-radius:999px;cursor:pointer}.hp-line:hover{background:var(--ink);color:var(--paper)}
.hp-seg{display:inline-flex;border:1px solid var(--ink);border-radius:999px;overflow:hidden}.hp-seg button{border:0;background:transparent;color:var(--ink);font:500 12px 'DM Sans';padding:8px 14px;cursor:pointer}.hp-seg button[aria-pressed=true]{background:var(--ink);color:var(--paper)}
"""
wr('src/home.css',c)
# ---- styles.css additions
st=rd('src/styles.css')
st+="""
/* Shared masthead integration */
.topbar{display:none!important}.rail-h .brand{display:none}
@media(min-width:1001px){.rail{top:0;height:calc(100vh - var(--mh))}}
.book{height:calc(100vh - var(--mh,76px))}
.rail-theme{margin:8px 4px 6px;align-self:stretch;justify-content:center}.rail-theme button{flex:1}.mini .rail-theme{display:none}
"""
wr('src/styles.css',st)
