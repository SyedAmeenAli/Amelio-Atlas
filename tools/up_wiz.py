def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
W='src/pages/WebsiteBuilder.tsx'
sub(W,[
("import SectionLibrary from '../components/SectionLibrary';","import SectionLibrary from '../components/SectionLibrary';import SiteWizard from '../components/SiteWizard';import NavGuide from '../components/NavGuide';"),
("useState<'sites'|'pages'|'sections'|'library'|'theme'>('sites')","useState<'wizard'|'sites'|'pages'|'sections'|'library'|'nav'|'theme'>('sites')"),
("(['sites','pages','sections','library','theme'] as const)","(['wizard','sites','pages','sections','library','nav','theme'] as const)"),
("{sites:'Sites',pages:'Pages',sections:'Sections',library:'Library',theme:'Theme'}[t]","{wizard:'Wizard',sites:'Sites',pages:'Pages',sections:'Sections',library:'Library',nav:'Nav guide',theme:'Theme'}[t]"),
("    {tab==='library'&&","    {tab==='wizard'&&<div className=\"card\"><SiteWizard onCreate={s=>{bump(Math.max(0,...s.pages.flatMap(p=>p.blocks.map(b=>b.id))));commit(s);setPi(0);setSel(null);setView('design');setTab('pages');setMsg('Site created from the wizard.')}}/></div>}\n    {tab==='nav'&&<div className=\"card\"><div className=\"note\">When to use each navigation pattern, with a live example in your theme.</div><NavGuide th={th} pages={site.pages.length} onAdd={c=>addSec(c,'example')}/></div>}\n    {tab==='library'&&"),
])
