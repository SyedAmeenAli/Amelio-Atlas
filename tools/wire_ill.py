f='C:/amelio_atlas/src/App.tsx'
s=open(f,encoding='utf8').read()
def r(a,b):
    global s
    assert a in s,a;s=s.replace(a,b,1)
r("const WebsiteBuilder=lazy","const IllusionLab=lazy(()=>import('./pages/IllusionLab'));const WebsiteBuilder=lazy")
r("['/website','Website builder','16']]","['/website','Website builder','16'],['/illusions','Illusion lab','17']]")
r("['/saved','Saved','17'],['/status','Build status','18']","['/saved','Saved','18'],['/status','Build status','19']")
r("case 'website':view=<WebsiteBuilder/>;break;","case 'website':view=<WebsiteBuilder/>;break;case 'illusions':view=<IllusionLab/>;break;")
open(f,'w',encoding='utf8').write(s)
