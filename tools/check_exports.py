import glob,zipfile,io,os,xml.dom.minidom as md
import fitz
from PIL import Image
D='C:/amelio_atlas/.exp/'
for f in sorted(glob.glob(D+'*_*')):
    n=os.path.basename(f);b=open(f,'rb').read()
    if n.endswith(('.png','.jpg','.webp')):
        im=Image.open(f);im.load();print(n,'image',im.format,im.size)
    elif n.endswith('.svg'):
        s=md.parseString(b);r=s.documentElement;print(n,'svg ok',r.getAttribute('viewBox'),'fontface' ,b'@font-face' in b,'base64img',b'data:image' in b)
    elif n.endswith('.pdf'):
        d=fitz.open(f);print(n,'pdf pages',len(d),[tuple(round(x) for x in p.rect[2:]) for p in d],[d[i].get_images()[0][2:4] for i in range(len(d))])
    elif n.endswith('.zip'):
        z=zipfile.ZipFile(f);print(n,'zip testzip',z.testzip(),z.namelist())
        for nm in z.namelist():
            data=z.read(nm)
            if nm.endswith('.png'):
                im=Image.open(io.BytesIO(data));im.load();print('  ',nm,im.size)
            else:md.parseString(data);print('  ',nm,'svg ok')
