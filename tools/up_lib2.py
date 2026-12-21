def sub(path,pairs):
    s=open(path,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:70],s.count(a))
        s=s.replace(a,b)
    open(path,'w',encoding='utf8').write(s)
W='src/pages/WebsiteBuilder.tsx'
sub(W,[
("import {takeIntent} from '../lib/startIntent';","import {takeIntent} from '../lib/startIntent';import SectionLibrary from '../components/SectionLibrary';"),
("useState<'sites'|'pages'|'sections'|'theme'>('sites')","useState<'sites'|'pages'|'sections'|'library'|'theme'>('sites')"),
("(['sites','pages','sections','theme'] as const)","(['sites','pages','sections','library','theme'] as const)"),
("{sites:'Sites',pages:'Pages',sections:'Sections',theme:'Theme'}[t]","{sites:'Sites',pages:'Pages',sections:'Sections',library:'Library',theme:'Theme'}[t]"),
("    {tab==='sections'&&<div className=\"card\"","    {tab==='library'&&<div className=\"card\"><div className=\"note\">Every section with a blank wireframe, a filled example, a phone view and design guidance. Added after the selected section, or at the end.</div><SectionLibrary th={th} onAdd={addSec}/></div>}\n    {tab==='sections'&&<div className=\"card\""),
])
