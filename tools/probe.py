import fitz,sys
d=fitz.open('C:/amelio_atlas/public/source/AMELIO_Design_Encyclopedia.pdf')
print(len(d), d.get_toc()[:5], d.metadata)
for i in [0,3,12,13,14,30,60,255,260,300,320,340,380,390,400,404]:
    p=d[i];H=p.rect.height
    bl=[(round(b[1]),b[4].strip().replace('\n',' | ')[:60]) for b in p.get_text('blocks')]
    foot=[x for x in bl if x[0]>H-50]
    head=[x for x in bl if x[0]<60][:4]
    print(i+1,'FOOT',foot[-3:],'HEAD',head[:3], 'links',len(p.get_links()))
