import json,re
R=json.load(open('C:/amelio_atlas/data/_raw_pages.json',encoding='utf8'))
PARTS={'Part I':'Foundations of Design','Part II':'Brand, Identity and Logo Design','Part III':'Typography Encyclopedia','Part IV':'Colour, Composition and Graphic Design','Part V':'UX Research, Information Architecture and User Flows','Part VI':'UI Design Systems, Components and Screen Atlas','Part VII':'Interaction, Motion and Transitions','Part VIII':'Website Design, Business and Product Architecture','Part IX':'Creative Effects, Materials and Visual Experimentation','Part X':'3D, Spatial, WebGL and Immersive Design','Part XI':'Design Engineering, Tools, Professional Practice and Case Studies','Part XII':'Poster, social, shape and glossary'}
APPX={'Appendix A':'Website and inspiration directory','Appendix B':'Font and foundry directory','Appendix C':'GitHub and open-source directory','Appendix D':'Practical templates, blank and filled','Appendix E':'Client playbook: 16 spec sheets','Appendix F':'Poster catalogue and research library'}
def num(f): return int(f) if f and re.fullmatch(r'\d{3}',f) else None
N=len(R)
for i,r in enumerate(R):
    r['folioSource']='printed' if r['printedFolio']!='unlabelled' else 'none'
    r['sectionSource']='footer' if r['section'] not in ('Front matter',) else 'none'
# infer for unlabelled pages inside a part
for i,r in enumerate(R):
    if r['printedFolio']!='unlabelled': continue
    nxt=next((R[j] for j in range(i+1,min(i+4,N)) if R[j]['printedFolio']!='unlabelled' and R[j]['section'].startswith('Part')),None)
    prv=next((R[j] for j in range(i-1,max(i-4,-1),-1) if R[j]['printedFolio']!='unlabelled' and R[j]['section'].startswith('Part')),None)
    txt=r['text']
    if nxt and (re.match(r'^(PART|[IVX]+ )',txt[:6]) or 'Photo:' in r['footer']) and (not prv or prv['section']!=nxt['section']) and num(nxt['printedFolio']) in (1,30,51,76,102,126,151,176,196,201,226,241,251) or (nxt and r['pdfPage']+1==nxt['pdfPage'] and (not prv or prv['section']!=nxt['section'])):
        r['section']=nxt['section'];r['kind']='part-divider';r['printedFolio']='divider';r['folioSource']='structural';r['sectionSource']='inferred (precedes first page of section)'
        r['title']=PARTS.get(nxt['section'],r['title']) + ' — part opener'
    elif prv and nxt and prv['section']==nxt['section'] and num(prv['printedFolio']) and num(nxt['printedFolio']) and num(nxt['printedFolio'])-num(prv['printedFolio'])==2:
        r['printedFolio']='%03d'%(num(prv['printedFolio'])+1);r['section']=prv['section'];r['folioSource']='inferred';r['sectionSource']='inferred'
# front/end matter labelling
for r in R:
    if r['section']=='Front matter':
        t=r['title']
        r['printedFolio']=r['printedFolio'] if r['printedFolio']!='unlabelled' else ('i%d'%r['pdfPage'] if r['pdfPage']<=13 else 'unlabelled')
        if r['pdfPage']<=13 and r['folioSource']=='none': r['folioSource']='sequence (front matter)'
    f=r['footer']
    m=re.search(r'\b(if\d|i\d)\b',f)
    if r['pdfPage'] in (6,7): r['printedFolio']='if'+str(r['pdfPage']-5);r['folioSource']='printed'
    if r['pdfPage'] in (8,9,10,11,12): r['printedFolio']='i'+str(r['pdfPage']-7);r['folioSource']='printed'
    if r['pdfPage']==13: r['title']='Appendix E divider — Sizes, rules and how it looks';r['kind']='appendix-divider'
    r['text_excerpt']=r['text'][:240]
    r['partName']=PARTS.get(r['section']) or APPX.get(r['section']) or ''
json.dump(R,open('C:/amelio_atlas/data/_raw_pages2.json','w',encoding='utf8'),ensure_ascii=False)
import sys
sys.stdout.reconfigure(encoding='utf8')
for r in R:
    if r['printedFolio'] in ('unlabelled',) or r['kind']!='content' or r['folioSource']=='inferred':
        print(r['pdfPage'],r['printedFolio'],r['section'],'|',r['kind'],'|',r['title'][:50])
