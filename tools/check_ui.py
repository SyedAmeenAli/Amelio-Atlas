import glob,os,json,re
from html.parser import HTMLParser
import fitz
from PIL import Image
D='C:/amelio_atlas/.exp/'
VOID={'meta','input','br','img','link','path','circle','rect','polyline','hr'}
class V(HTMLParser):
    def __init__(s):super().__init__();s.st=[];s.err=[]
    def handle_starttag(s,t,a):
        if t not in VOID:s.st.append(t)
    def handle_startendtag(s,t,a):pass
    def handle_endtag(s,t):
        if t in VOID:return
        if not s.st or s.st[-1]!=t:s.err.append((t,s.st[-3:]));
        else:s.st.pop()
for f in sorted(glob.glob(D+'*_*')):
    n=os.path.basename(f);b=open(f,'rb').read()
    if n.endswith('.html'):
        t=b.decode('utf8');v=V();v.feed(t);print(n,len(b),'unbalanced tags:',v.err[:3],'left',v.st,'doctype',t.startswith('<!DOCTYPE html>'),'fontface',t.count('@font-face'),'base64 fonts',t.count('data:font/woff2;base64'),'h1 count',t.count('<h1'),'script',t.count('<script>'))
    elif n.endswith('.css'):
        t=b.decode();print(n,len(b),'braces',t.count('{')==t.count('}'),'--ac' in t)
    elif n.endswith('.json'):
        j=json.loads(b);print(n,'json keys',list(j)[:6])
    elif n.endswith('.png'):
        im=Image.open(f);im.load();print(n,im.size)
    elif n.endswith('.pdf'):
        d=fitz.open(f);print(n,'pages',len(d),d[0].rect,d[0].get_images()[0][2:4])
