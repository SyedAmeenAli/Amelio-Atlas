import json,re,sys,shutil
sys.stdout.reconfigure(encoding='utf8')
A='C:/amelio_atlas';V='C:/amelio_v3'
pages=json.load(open(A+'/data/book-pages.json',encoding='utf8'))
ex=json.load(open(A+'/data/_extra.json',encoding='utf8'))
refs=json.load(open(V+'/refs.json',encoding='utf8'))
fonts=json.load(open(A+'/data/fonts.json',encoding='utf8'))
fol={p['printedFolio']:p['pdfPage'] for p in pages if p['kind'] in('content','plate','interlude')}
def tpage(f):
    s='%03d'%f
    return fol.get(s)
tasks=[dict(task=t['task'],folio='%03d'%t['folio'],part=t['part'],pdfPage=tpage(t['folio'])) for t in ex['tasks']]
miss=[t for t in tasks if not t['pdfPage']];print('tasks',len(tasks),'unmapped',[(t['task'],t['folio']) for t in miss])
res=[]
for r in refs:
    a=r.get('an',{})
    res.append(dict(id='ref-%d'%len(res),name=r['name'].replace('\ufffd','–'),url=r['url'],type='reference',category=r['stitle'],description=(a.get('desc') or r['study'])[:240],study=r['study'],status=('reachable' if str(r.get('status'))=='200' else 'unreachable by script (%s)'%r.get('status')),checked=r.get('checked','2026-12-17'),source='Visual research pack (Appendix F)',pdfPage=None))
for s in ex['sites']:
    u=s['url'];res.append(dict(id='site-%d'%len(res),name=s['name'],url=('https://'+u) if '.' in u and ' ' not in u else '',type='website',category=s['cat'],description=s['what'],study=s['use'],status='unverified (listed in Appendix A)',checked='',source='Appendix A',pdfPage=None))
for k,g in json.load(open(V+'/gh.json',encoding='utf8')).items():
    if not isinstance(g,dict) or 'url' not in g: continue
    res.append(dict(id='gh-%d'%len(res),name=k,url=g['url'],type='repository',category='GitHub',description=g.get('desc',''),study='Licence reported by GitHub: '+str(g.get('lic')),status='checked on GitHub API',checked=g.get('pushed',''),source='Appendix C',pdfPage=None))
for k,g in json.load(open(V+'/gh2.json',encoding='utf8')).items():
    if not isinstance(g,dict) or 'url' not in g: continue
    res.append(dict(id='gh-%d'%len(res),name=k,url=g['url'],type='repository',category='GitHub / Claude skills',description=g.get('desc',''),study='Licence: '+str(g.get('lic')),status='checked on GitHub API',checked='',source='Appendix C',pdfPage=None))
# page -> section mapping for resources
for r in res:
    r['pdfPage']={'Appendix A':341,'Appendix C':None}.get(r['source'])
# first pdfPage of each appendix
first={}
for p in pages: first.setdefault(p['section'],p['pdfPage'])
for r in res:
    r['pdfPage']= first.get('Appendix A') if r['source']=='Appendix A' else first.get('Appendix C') if r['source']=='Appendix C' else first.get('Appendix F')
json.dump(dict(tasks=tasks,glossary=ex['glossary'],resources=res,fonts=fonts,firstPage=first),open(A+'/src/data/atlas.json','w',encoding='utf8'),ensure_ascii=False)
shutil.copy(A+'/data/book-pages.json',A+'/public/data/pages.json');shutil.copy(A+'/data/book-text.json',A+'/public/data/text.json')
print(len(res),first)
