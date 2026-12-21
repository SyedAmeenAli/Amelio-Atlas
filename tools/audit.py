import fitz,re,json,os,io,csv
from PIL import Image
SRC='C:/amelio_atlas/public/source/AMELIO_Design_Encyclopedia.pdf'
OUT='C:/amelio_atlas'
os.makedirs(OUT+'/public/pages',exist_ok=True);os.makedirs(OUT+'/public/thumbs',exist_ok=True)
d=fitz.open(SRC);N=len(d)
ROM={'I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'}
def clean(s): return re.sub(r'\s+',' ',s.replace('\ufffd','–')).strip()
recs=[];disc=[]
for i in range(N):
    p=d[i];H=p.rect.height
    blocks=[(b[1],clean(b[4])) for b in p.get_text('blocks') if b[4].strip()]
    foot=' | '.join(t for y,t in blocks if y>H-52)
    full=clean(p.get_text())
    # section
    sec=None;kind='content'
    m=re.search(r'Part ([IVX]+)\b',foot);a=re.search(r'Appendix\W+([A-F])\b',foot)
    if m: sec='Part '+m.group(1)
    elif a: sec='Appendix '+a.group(1)
    # folio
    folio=None
    m=re.search(r'(?:\||\s)(\d{3}|[A-F]\d{1,2}|i{1,3}|[ivx]+)\s*$',foot)
    if m and sec: folio=m.group(1)
    if not folio:
        for y,t in blocks:
            if y<45:
                mm=re.fullmatch(r'(\d{3}|[A-F]\d{1,2}|\d{2})(?: \| \1)?',t)
                if mm: folio=mm.group(1);break
                mm=re.search(r'FOLIO (\d{3})',t)
                if mm: folio=mm.group(1);break
    # spans -> title
    best=None;bs=0
    for b in p.get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            for s in l['spans']:
                t=clean(s['text'])
                if len(t)<3 or t in ROM or re.fullmatch(r'[\dA-F ]{1,5}',t) or s['bbox'][1]>H*0.55: continue
                if t.upper()==t and len(t)>26 and s['size']<9: continue
                if s['size']>bs: bs=s['size'];best=t
    title=best or ''
    if i==0: kind='cover';title='AMELIO — The design encyclopedia';sec='Front matter'
    if i==N-1: kind='back-cover';title='Back cover';sec='End matter'
    if re.search(r'^(PART [IVX]+|[IVX]+)\b',full[:12]) and re.fullmatch(r'[IVX]+',(blocks[0][1] if blocks else '')) : kind='part-divider'
    if not sec:
        if i<2: sec='Front matter'
        else: sec='Front matter'
        if 'Credits and colophon' in full[:60]: sec='End matter';title='Credits and colophon'
        elif 'Contents' in full[:20]: title='Contents'
        elif 'A–Z index' in full[:40] or 'A-Z index' in full[:40]: title=full[:30]
    recs.append(dict(pdfPage=i+1,printedFolio=folio or 'unlabelled',section=sec,kind=kind,title=title,footer=foot[:120],words=len(full.split()),text=full))
# thumbs + page images
for i in range(N):
    pm=d[i].get_pixmap(dpi=120);im=Image.frombytes('RGB',(pm.width,pm.height),pm.samples)
    im.save(f'{OUT}/public/pages/{i+1:03d}.webp',quality=72,method=4)
    t=im.copy();t.thumbnail((260,370));t.save(f'{OUT}/public/thumbs/{i+1:03d}.webp',quality=65)
json.dump(recs,open(OUT+'/data/_raw_pages.json','w',encoding='utf8'),ensure_ascii=False)
un=[r['pdfPage'] for r in recs if r['printedFolio']=='unlabelled']
print('pages',N,'unlabelled',len(un),un[:60])
from collections import Counter
print(Counter(r['section'] for r in recs))
