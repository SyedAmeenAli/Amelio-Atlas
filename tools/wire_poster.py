f='C:/amelio_atlas/src/App.tsx'
s=open(f,encoding='utf8').read()
s=s.replace("const ShapeLab=lazy","const Poster=lazy(()=>import('./pages/Poster'));const ShapeLab=lazy",1)
s=s.replace("['/image','Image studio','13']]","['/image','Image studio','13'],['/poster','Poster & social','14']]",1)
s=s.replace("[['/saved','Saved','14'],['/status','Build status','15']]","[['/saved','Saved','15'],['/status','Build status','16']]",1)
s=s.replace("case 'image':view=<ImageStudio/>;break;","case 'image':view=<ImageStudio/>;break;case 'poster':view=<Poster/>;break;",1)
open(f,'w',encoding='utf8').write(s)
print('ok')
