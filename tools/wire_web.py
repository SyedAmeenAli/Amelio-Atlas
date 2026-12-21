R='C:/amelio_atlas/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
def app(s):
    s=s.replace("const UIBuilder=lazy","const WebsiteBuilder=lazy(()=>import('./pages/WebsiteBuilder'));const UIBuilder=lazy",1)
    s=s.replace("['/uibuilder','UI / UX builder','15']]","['/uibuilder','UI / UX builder','15'],['/website','Website builder','16']]",1)
    s=s.replace("['/saved','Saved','16'],['/status','Build status','17']","['/saved','Saved','17'],['/status','Build status','18']",1)
    s=s.replace("case 'uibuilder':view=<UIBuilder/>;break;","case 'uibuilder':view=<UIBuilder/>;break;case 'website':view=<WebsiteBuilder/>;break;",1)
    return s
rw('src/App.tsx',app)
rw('src/pages/UIBuilder.tsx',lambda s:s.replace("import {TPLS,B,bid,bump} from '../lib/uiTemplates';","import '../lib/siteKit';\nimport {TPLS,B,bid,bump} from '../lib/uiTemplates';",1))
