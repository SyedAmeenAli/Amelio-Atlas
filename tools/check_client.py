import glob,zipfile,json,re,io
import fitz
from PIL import Image
from html.parser import HTMLParser
D='C:/amelio_atlas/.exp/'
z=zipfile.ZipFile(glob.glob(D+'*slides.zip')[0]);print('zip',z.testzip(),len(z.namelist()))
sizes={}
for n in z.namelist():
    im=Image.open(io.BytesIO(z.read(n)));im.load();sizes[n]=im.size
print({k:v for k,v in list(sizes.items())[:3]},'...',[ (k,v) for k,v in sizes.items() if v[0]!=1280])
d=fitz.open(glob.glob(D+'*.pdf')[0]);print('pdf pages',len(d),[ (round(p.rect.width),round(p.rect.height)) for p in d][:3],'odd:',[(i+1,round(p.rect.width),round(p.rect.height)) for i,p in enumerate(d) if round(p.rect.width)!=960])
print('pdf images per page',set(len(p.get_images()) for p in d))
d[2].get_pixmap(dpi=60).save(D+'p3.png');d[1].get_pixmap(dpi=60).save(D+'p2.png')
t=open(glob.glob(D+'*.html')[0],encoding='utf8').read()
class V(HTMLParser):
    def __init__(s):super().__init__();s.st=[];s.err=[]
    def handle_starttag(s,t,a):
        if t not in('meta','img','br','input','link'):s.st.append(t)
    def handle_endtag(s,t):
        if t in('meta','img','br','input','link'):return
        if not s.st or s.st[-1]!=t:s.err.append((t,s.st[-2:]))
        else:s.st.pop()
v=V();v.feed(t);print('html',len(t)//1024,'KB','unbalanced',v.err[:3],v.st,'stages',t.count('class="stage'),'techp',t.count('techp'),'font-face',t.count('@font-face'),'external urls',re.findall(r'(?:src|href)="(https?://[^"]+)"',t)[:2],'edited q','Edited question' in t)
md=open(glob.glob(D+'*.md')[0],encoding='utf8').read();print('md',len(md),md[:200].replace('\n',' | '))
j=json.load(open(glob.glob(D+'*.json')[0]));print('json entries',[e['title'] for e in j['entries']])
