import zipfile,glob,os,re,csv,io,json
import xml.dom.minidom as md
from html.parser import HTMLParser
D='C:/amelio_atlas/.exp/'
VOID={'meta','input','br','img','link','path','circle','rect','polyline','hr'}
class V(HTMLParser):
    def __init__(s):super().__init__();s.st=[];s.err=[];s.hrefs=[];s.h1=0;s.ids=[]
    def handle_starttag(s,t,a):
        a=dict(a)
        if t=='h1':s.h1+=1
        if t=='a' and 'href' in a:s.hrefs.append(a['href'])
        if 'id' in a:s.ids.append(a['id'])
        if t not in VOID:s.st.append(t)
    def handle_startendtag(s,t,a):pass
    def handle_endtag(s,t):
        if t in VOID:return
        if not s.st or s.st[-1]!=t:s.err.append((t,s.st[-3:]))
        else:s.st.pop()
z=zipfile.ZipFile(glob.glob(D+'*site.zip')[0]);print('testzip',z.testzip());names=z.namelist();print(names)
pages=[n for n in names if n.endswith('.html')]
for n in pages:
    t=z.read(n).decode();v=V();v.feed(t)
    bad=[h for h in v.hrefs if h.endswith('.html') and h not in names]
    dup=[i for i in set(v.ids) if v.ids.count(i)>1]
    print(n,len(t),'h1',v.h1,'unbalanced',v.err[:2],v.st,'missing link targets',bad,'dup ids',dup[:3],'hrefs',sorted(set(h for h in v.hrefs if h.endswith('.html'))))
css=z.read('styles.css').decode();print('css braces',css.count('{')==css.count('}'),'font-face',css.count('@font-face'),'font urls ok',all(re.search(r'url\(fonts/([^)]+)\)',css) and ('fonts/'+m) in names for m in re.findall(r'url\(fonts/([^)]+)\)',css)))
for f in glob.glob(D+'*.svg'):
    r=md.parse(f).documentElement;print(os.path.basename(f),'svg ok',r.getAttribute('viewBox'))
for f in glob.glob(D+'*.csv'):
    rows=list(csv.reader(open(f,encoding='utf8')));print(os.path.basename(f),len(rows),'rows',rows[0],rows[1][:4])
for f in glob.glob(D+'*.md'):print(os.path.basename(f),len(open(f,encoding='utf8').read()),'chars')
for f in glob.glob(D+'*project.json'):j=json.load(open(f));print('json pages',[p['slug'] for p in j['pages']])
