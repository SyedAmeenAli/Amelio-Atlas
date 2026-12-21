R='C:/amelio_atlas/'
def rw(p,pairs):
    s=open(R+p,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:60],s.count(a));s=s.replace(a,b)
    open(R+p,'w',encoding='utf8').write(s)
rw('src/lib/search.ts',[
("Promise.all([loadPages(),loadText()]).then(([pages,text])=>{","Promise.all([loadPages(),loadText(),import('../pages/Effects').catch(()=>null)]).then(([pages,text,fx])=>{"),
(" const ms=new MiniSearch<Hit>(",""" ((fx as any)?.EFFECTS_ALL||[]).forEach((d:any)=>docs.push({id:'fx'+d.id,kind:'Effect',title:d.name,sub:d.group+' · live demo',href:`/effects?q=${encodeURIComponent(d.name)}`,excerpt:d.desc+' effect animation transition hover '+d.group}));
 TOOLS.forEach(([href,name,desc],i)=>docs.push({id:'tool'+i,kind:'Tool',title:name,sub:'Create · '+desc,href,excerpt:desc}));
 REFS.forEach((r,i)=>docs.push({id:'ref'+i,kind:'Reference site',title:r.name,sub:r.cat+' · '+r.what,href:'/assets',excerpt:r.what+' '+r.use+' '+r.cat+' inspiration gallery website'}));
 const ms=new MiniSearch<Hit>("""),
("export type Hit=","import {REFS} from './refs';\nconst TOOLS:[string,string,string][]=[['/logo','Logo lab','draw a logo with pen, shapes, combine, align, group; export SVG or PNG'],['/shape','Shape lab','draw on a 16 by 16 grid and extrude to 3D'],['/image','Image studio','photo adjustments, brush, eraser to transparency, text, export PNG'],['/poster','Poster & social','poster and Instagram post, carousel, story artboards'],['/uibuilder','UI / UX builder','app screens, states and flows from templates'],['/website','Website builder','pages, sections, sitemap and HTML export'],['/typography','Typography','specimens, pairings, font controls'],['/colour','Colour lab','palettes, contrast checks, CSS tokens'],['/effects','Effects lab','114 live effects with filters, compare and presets'],['/illusions','Illusion lab','optical illusion studies'],['/discover','Discover gallery','infinite visual gallery of references and open images'],['/assets','Assets and references','search open images, icons and reference sites'],['/client','Client mode','client deck export'],['/tasks','Task finder','find the book page for a design job'],['/specs','Client specs','calculators and specifications'],['/assistant','Assistant','ask the book']];\nexport type Hit="),
])
rw('src/pages/Effects.tsx',[("const EASE:[string,string][]=","export const EFFECTS_ALL=D;\nconst EASE:[string,string][]="),
("const[q,setQ]=useState('');","const[q,setQ]=useState(()=>new URLSearchParams(location.hash.split('?')[1]||'').get('q')||'');")])
rw('src/App.tsx',[("import {useHash} from './lib/useStore';","import {useHash} from './lib/useStore';\nimport {Mode,getMode,applyMode} from './lib/theme';"),
("const Assistant=lazy(","const Discover=lazy(()=>import('./pages/Discover'));const Assistant=lazy(")])
s=open(R+'src/styles.css',encoding='utf8').read()
s+="""
/* theme + search + discover (usability pass) */
[data-theme=dark]{color-scheme:dark}
.seg{display:inline-flex;border:1px solid var(--bd);border-radius:999px;overflow:hidden}.seg button{border:0;background:transparent;color:var(--fg);font:600 13px var(--sans);padding:7px 12px;cursor:pointer}.seg button[aria-pressed=true]{background:var(--fg);color:var(--bg)}.seg button:focus-visible{outline:2px solid var(--focus);outline-offset:-2px}
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}::view-transition-old(root){z-index:1}::view-transition-new(root){z-index:2}
html.theme-fade,html.theme-fade *{transition:background-color .3s,color .3s,border-color .3s!important}
@media (prefers-reduced-motion:reduce){::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}html.theme-fade,html.theme-fade *{transition:none!important}}
.hgrp{font:700 12px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--mut);padding:10px 16px 4px}
.hit .tag{text-transform:uppercase;letter-spacing:.06em;font-size:11px}
.mas{display:flex;gap:14px;align-items:flex-start}.mas>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:14px}
.pin{position:relative;border-radius:14px;overflow:hidden;background:var(--card);border:1px solid var(--bd)}.pin button.open{display:block;width:100%;padding:0;border:0;background:var(--bone);cursor:zoom-in}.pin img{display:block;width:100%;height:100%;object-fit:cover}
.pin .cap{padding:8px 10px;font-size:13px;line-height:1.3}.pin .cap b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pin .cap span{color:var(--mut);font-size:12px}
.pin .sv{position:absolute;top:8px;right:8px}.pin.sq button.open{aspect-ratio:1}
.pin.row{display:flex}.pin.row button.open{width:110px;flex:none;aspect-ratio:1}
"""
open(R+'src/styles.css','w',encoding='utf8').write(s)
