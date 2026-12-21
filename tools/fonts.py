import os,re,json,shutil,sys
sys.stdout.reconfigure(encoding='utf8')
SRC='C:/amelio_v3/fonts3';DST='C:/amelio_atlas/public/fonts';os.makedirs(DST,exist_ok=True)
meta=json.load(open('C:/amelio_v3/fonts_meta.json',encoding='utf8'))
extra=json.load(open('C:/amelio_atlas/data/_extra.json',encoding='utf8'))['fontclass']
cls={}
for c,l in extra.items():
    for s in l: cls[s]=c
out=[]
for slug in sorted(os.listdir(SRC)):
    fs=os.listdir(f'{SRC}/{slug}')
    var=[f for f in fs if re.fullmatch(rf'{re.escape(slug)}-latin-wght-normal\.woff2',f)]
    st=[f for f in fs if re.fullmatch(rf'{re.escape(slug)}-latin-(\d+)-normal\.woff2',f)]
    files=[];weights=[]
    if var: files=[(var[0],'variable')];weights=['100 900']
    elif st:
        ws=sorted(int(re.search(r'-(\d+)-normal',f).group(1)) for f in st)
        pick=[w for w in ws if w in (400,700)] or ws[:1]
        for w in pick: files.append((f'{slug}-latin-{w}-normal.woff2',str(w)))
        weights=[str(w) for w in pick]
    if not files: continue
    for f,_ in files: shutil.copy(f'{SRC}/{slug}/{f}',f'{DST}/{f}')
    name=' '.join(w.capitalize() for w in slug.split('-'))
    out.append(dict(slug=slug,name=name,cls=cls.get(slug,'other'),variable=bool(var),weights=weights,files=[f for f,_ in files],license=meta.get(slug,{}).get('license','OFL-1.1'),version=meta.get(slug,{}).get('version','')))
json.dump(out,open('C:/amelio_atlas/data/fonts.json','w',encoding='utf8'),ensure_ascii=False)
print(len(out),sum(os.path.getsize(f'{DST}/{f}') for f in os.listdir(DST))//1024,'KB')
from collections import Counter;print(Counter(o['cls'] for o in out))
