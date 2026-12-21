import json,re,csv,sys
from collections import Counter,defaultdict
sys.stdout.reconfigure(encoding='utf8')
R=json.load(open('C:/amelio_atlas/data/_raw_pages2.json',encoding='utf8'))
def setp(n,**k): R[n-1].update(k)
setp(108,title='One word, four scripts (interlude S1)',printedFolio='S1',folioSource='printed',kind='interlude')
setp(114,title='Reading a palette from a photograph',printedFolio='080',folioSource='inferred',section='Part IV',kind='content')
for n,k in zip((239,240,241,242),(1,2,3,4)): setp(n,title=f'Hero sections: empty, then filled ({k} of 4)',printedFolio=f'hero-lab-{k}',folioSource='printed (hero lab label)',section='Part VIII',kind='plate')
setp(316,title='Interlude: moiré',printedFolio='interlude',section='Part XII',kind='interlude',folioSource='none (Part XII interlude)')
setp(317,title='Interlude: café wall',printedFolio='272',section='Part XII',kind='interlude',folioSource='printed (in caption)')
setp(339,title='Appendices A–D divider',section='Appendices',kind='appendix-divider',printedFolio='divider')
setp(404,title='Credits and colophon',printedFolio='credits',kind='credits')
setp(405,title='Back cover',printedFolio='back',kind='back-cover')
setp(1,printedFolio='cover');setp(2,title='Inside cover',printedFolio='i2')
PN={'Part I':'Foundations of Design','Part II':'Brand, Identity and Logo Design','Part III':'Typography Encyclopedia','Part IV':'Colour, Composition and Graphic Design','Part V':'UX Research, Information Architecture and User Flows','Part VI':'UI Design Systems, Components and Screen Atlas','Part VII':'Interaction, Motion and Transitions','Part VIII':'Website Design, Business and Product Architecture','Part IX':'Creative Effects, Materials and Visual Experimentation','Part X':'3D, Spatial, WebGL and Immersive Design','Part XI':'Design Engineering, Tools, Professional Practice and Case Studies','Part XII':'Poster, social, shape and glossary','Appendix A':'Website and inspiration directory','Appendix B':'Font and foundry directory','Appendix C':'GitHub and open-source directory','Appendix D':'Practical templates','Appendix E':'Client playbook: 16 spec sheets','Appendix F':'Poster catalogue and research library'}
for r in R:
    r['partName']=PN.get(r['section'],'')
    r['title']=re.sub(r'\s+',' ',r['title']).strip() or '(untitled page)'
    r['slug']=re.sub(r'[^a-z0-9]+','-',(r['printedFolio']+'-'+r['title']).lower()).strip('-')[:60]
# related: previous/next in section
bysec=defaultdict(list)
for r in R: bysec[r['section']].append(r['pdfPage'])
pages=[]
for r in R:
    pages.append({k:r[k] for k in ('pdfPage','printedFolio','folioSource','section','partName','kind','title','slug','words')}|{'excerpt':r['text'][:200]})
json.dump(pages,open('C:/amelio_atlas/data/book-pages.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
json.dump([{'p':r['pdfPage'],'t':r['text'][:6000]} for r in R],open('C:/amelio_atlas/data/book-text.json','w',encoding='utf8'),ensure_ascii=False)
with open('C:/amelio_atlas/AMELIO_PDF_PAGE_MANIFEST.csv','w',newline='',encoding='utf8') as f:
    w=csv.writer(f);w.writerow(['pdfPage','printedFolio','folioSource','section','partName','kind','title','words'])
    for p in pages: w.writerow([p[k] for k in ('pdfPage','printedFolio','folioSource','section','partName','kind','title','words')])
c=Counter((p['section'],p['kind']) for p in pages)
cnt=Counter(p['section'] for p in pages)
print(cnt)
print({k:v for k,v in Counter(p['folioSource'] for p in pages).items()})
