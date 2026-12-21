def sub(p,a,b):
    s=open(p,encoding='utf8').read();assert s.count(a)==1,(p,a);open(p,'w',encoding='utf8').write(s.replace(a,b))
sub('src/pages/Templates.tsx','Tem<em>plates.</em>','Studio <em>Templates.</em>')
sub('src/pages/Templates.tsx',"style={{minWidth:220,flex:'0 1 320px'}}","style={{minWidth:220,flex:'0 1 320px',font:'500 14px var(--sans)',padding:'9px 12px',border:'1px solid var(--bd)',borderRadius:10,background:'var(--card)',color:'var(--fg)'}}")
sub('src/pages/Status.tsx',"['Design Systems and Templates pages','Not built','Never existed; not listed in the nav'],","['Design Systems page','Built','Learn the parts, 8 linked public systems, a token builder with contrast checks and CSS/JSON export; no component library export'],\n  ['Templates page','Built','Every starter the studios ship, with Use buttons that open the studio loaded; simplified previews only'],")
