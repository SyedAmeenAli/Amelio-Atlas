R='C:/amelio_atlas/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
# ---- fonts + type scale
def css(s):
    ff="".join(f"@font-face{{font-family:'{n}';src:url(./fonts/{f}.woff2) format('woff2');font-weight:{w};font-display:swap}}\n" for n,f,w in [
     ('Geist','geist-latin-400-normal','300 500'),('Geist','geist-latin-700-normal','600 900'),('Geist Mono','geist-mono-latin-400-normal','300 500'),('Geist Mono','geist-mono-latin-700-normal','600 900'),('Instrument Serif','instrument-serif-latin-400-normal','400')])
    s=s.replace("@font-face{font-family:'Bricolage Grotesque';src:url(./fonts/bricolage-grotesque-latin-400",ff+"@font-face{font-family:'Bricolage Grotesque';src:url(./fonts/bricolage-grotesque-latin-400",1)
    s=s.replace("--serif:'DM Serif Display','Instrument Serif',Georgia,serif;","--serif:'Instrument Serif','DM Serif Display',Georgia,serif;--head:'Instrument Serif',Georgia,serif;")
    s=s.replace("--sans:'Plus Jakarta Sans','Inter',system-ui,sans-serif;--disp:'Bricolage Grotesque','Plus Jakarta Sans',sans-serif;--mono:'JetBrains Mono',ui-monospace,monospace;","--sans:'Geist','Inter',system-ui,sans-serif;--disp:'Geist','Inter',system-ui,sans-serif;--mono:'Geist Mono',ui-monospace,monospace;")
    s=s.replace("h1,h2,h3{font-family:var(--disp);letter-spacing:-.02em;line-height:1.05;margin:0}","h1,h2,h3{font-family:var(--head);font-weight:400;letter-spacing:-.01em;line-height:1.05;margin:0}h2{font-size:clamp(26px,3vw,38px)}h3{font-size:22px}")
    s=s.replace(".h-page{font-size:clamp(34px,5vw,64px);font-weight:700;margin:6px 0 10px}",".h-page{font-size:clamp(40px,5.6vw,76px);font-weight:400;margin:6px 0 10px}")
    s=s.replace(".hero h1{font-size:clamp(30px,4.4vw,68px);font-weight:700;text-transform:uppercase}",".hero h1{font-size:clamp(34px,5vw,80px);font-weight:400;text-transform:none}")
    s=s.replace(".kicker{font:600 11px var(--mono)",".kicker{font:600 12px var(--mono)").replace("label.f{display:grid;gap:4px;font:600 11px var(--mono)","label.f{display:grid;gap:4px;font:600 12px var(--mono)").replace(".rail h6{font:600 10px var(--mono)",".rail h6{font:600 12px var(--mono)").replace(".rail .ix{font:500 10px var(--mono);opacity:.55;width:18px}",".rail .ix{font:500 14px var(--mono);opacity:.7;width:20px;text-align:center}").replace("font-weight:500;font-size:14px;color:var(--fg)}","font-weight:500;font-size:15px;color:var(--fg)}").replace(".chip{border:1px solid var(--bd);background:transparent;border-radius:999px;padding:6px 12px;cursor:pointer;font-size:13px}",".chip{border:1px solid var(--bd);background:transparent;color:var(--fg);border-radius:999px;padding:7px 13px;cursor:pointer;font-size:14px}").replace(".tag{display:inline-block;font:600 10px var(--mono)",".tag{display:inline-block;font:600 11px var(--mono)").replace(".note{font:500 12px var(--mono)",".note{font:500 13px var(--mono)")
    s=s.rstrip()+"\nbody{font-size:16px;line-height:1.5}.rail{--rw:240px}\n.rail .ix{color:var(--terra)}\n.hint{font-size:13px;color:var(--mut);line-height:1.4}\n.fgrp{border:1px solid var(--bd);border-radius:10px;padding:10px 12px;margin:0;min-width:0}.fgrp legend{font:600 12px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--mut);padding:0 6px}\n.thumbgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}\n.thumb{background:var(--card);border:1px solid var(--bd);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}.thumb img{width:100%;aspect-ratio:4/3;object-fit:cover;background:var(--bone);display:block}\n.thumb .tb{padding:10px 12px;display:grid;gap:4px;font-size:13px}\n.drawer{position:fixed;top:0;right:0;bottom:0;width:min(560px,100vw);background:var(--bg);border-left:1px solid var(--bd);z-index:40;overflow:auto;padding:22px;box-shadow:-20px 0 60px rgba(0,0,0,.25)}\n"
    return s
rw('src/styles.css',css)
# ---- nav
def app(s):
    a=s.index("const NAV:");b=s.index("const END:");e=s.index("\n",b)
    new="""const NAV:[string,string,string][]=[['/','Home','⌂'],['/explore','Explore the book','◎'],['/book','Book (405 pp)','▤'],['/tasks','Task finder','☰'],['/search','Search','⌕'],['/assistant','Assistant','✦']];
const LEARN:[string,string,string][]=[['/specs','Client specs','▦'],['/glossary','Glossary','Aa'],['/resources','Resources','↗']];
const DISC:[string,string,string][]=[['/assets','Assets & references','▣'],['/effects','Effects lab','✺'],['/illusions','Illusion lab','◐']];
const MAKE:[string,string,string][]=[['/typography','Typography','T'],['/colour','Colour lab','◍'],['/logo','Logo lab','◇'],['/shape','Shape lab','⬡'],['/image','Image studio','▨'],['/poster','Poster & social','▭'],['/uibuilder','UI / UX builder','▯'],['/website','Website builder','▥'],['/client','Client mode','☑']];
const END:[string,string,string][]=[['/saved','Saved & boards','★'],['/status','Build status','✓']];"""
    s=s[:a]+new+s[e:]
    s=s.replace("{NAV.map(link)}<h6>Learn</h6>{LEARN.map(link)}<h6>Make</h6>{MAKE.map(link)}<h6>You</h6>{END.map(link)}","<h6>Atlas</h6>{NAV.map(link)}<h6>Learn</h6>{LEARN.map(link)}<h6>Discover</h6>{DISC.map(link)}<h6>Create</h6>{MAKE.map(link)}<h6>Projects</h6>{END.map(link)}")
    s=s.replace("const ClientMode=lazy","const Assets=lazy(()=>import('./pages/Assets'));const ClientMode=lazy",1)
    s=s.replace("case 'assistant':view=<Assistant/>;break;","case 'assistant':view=<Assistant/>;break;case 'assets':view=<Assets/>;break;",1)
    assert "'/assets'" in s and "<Assets/>" in s
    return s
rw('src/App.tsx',app)
