import re
def sub(p,a,b):
    s=open(p,encoding='utf8').read();assert s.count(a)==1,(p,a);open(p,'w',encoding='utf8').write(s.replace(a,b))
sub('src/lib/nav.ts',"  {to:'/colour',label:'Colour Theory',icon:'colour',tip:'Palettes, contrast and tokens'},","  {to:'/colour',label:'Colour Theory',icon:'colour',tip:'Palettes, contrast and tokens'},\n  {to:'/systems',label:'Design Systems',icon:'boards',tip:'Learn the parts, study real ones, build your own tokens'},")
sub('src/lib/nav.ts',"  {to:'/create',label:'More Tools'","  {to:'/templates',label:'Templates',icon:'collections',tip:'Ready-made starting points for every studio'},\n  {to:'/create',label:'More Tools'")
sub('src/App.tsx',"const CreateHub=lazy(()=>import('./pages/CreateHub'));","const CreateHub=lazy(()=>import('./pages/CreateHub'));const DesignSystems=lazy(()=>import('./pages/DesignSystems'));const Templates=lazy(()=>import('./pages/Templates'));")
sub('src/App.tsx',"case 'create':view=<CreateHub/>;break;","case 'create':view=<CreateHub/>;break;case 'systems':view=<DesignSystems/>;break;case 'templates':view=<Templates/>;break;")
