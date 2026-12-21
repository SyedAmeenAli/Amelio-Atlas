f='C:/amelio_atlas/src/App.tsx'
s=open(f,encoding='utf8').read()
def r(a,b):
    global s
    assert a in s,a;s=s.replace(a,b,1)
r("const IllusionLab=lazy","const ClientMode=lazy(()=>import('./pages/ClientMode'));const IllusionLab=lazy")
r("['/illusions','Illusion lab','17']]","['/illusions','Illusion lab','17'],['/client','Client mode','18']]")
r("['/saved','Saved','18'],['/status','Build status','19']","['/saved','Saved','19'],['/status','Build status','20']")
r("case 'illusions':view=<IllusionLab/>;break;","case 'illusions':view=<IllusionLab/>;break;case 'client':view=<ClientMode/>;break;")
open(f,'w',encoding='utf8').write(s)
