R='C:/amelio_atlas/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
rw('src/pages/UIBuilder.tsx',lambda s:s.replace("\n  if(pt||pl)box(new DOMRect(r.left,r.top,Math.max(r.width,1),Math.max(1,0)),'','',''),null});","});").replace(",pageHtml,FONTFACE,x}",",pageHtml,FONTFACE}"))
rw('src/lib/uiKit.ts',lambda s:s.replace("background:var(--sf);position:sticky;bottom:0}","background:var(--sf)}.ui .blk[data-cid=tabbar]{position:sticky;bottom:0;z-index:5}"))
def app(s):
    s=s.replace("const Poster=lazy","const UIBuilder=lazy(()=>import('./pages/UIBuilder'));const Poster=lazy",1)
    s=s.replace("['/poster','Poster & social','14']]","['/poster','Poster & social','14'],['/uibuilder','UI / UX builder','15']]",1)
    s=s.replace("['/saved','Saved','15'],['/status','Build status','16']","['/saved','Saved','16'],['/status','Build status','17']",1)
    s=s.replace("case 'poster':view=<Poster/>;break;","case 'poster':view=<Poster/>;break;case 'uibuilder':view=<UIBuilder/>;break;",1)
    return s
rw('src/App.tsx',app)
