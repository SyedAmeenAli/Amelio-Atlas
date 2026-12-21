import re
p='docs/PHASE_LOG.md';s=open(p,encoding='utf8').read()
m=re.search(r"^\| 7 \|.*$",s,re.M);row=m.group(0)
new="| 7 | Image studio | Partially implemented, Tested | Brush / eraser / restore on real alpha, layers, adjustments, text, crop, PNG export, selections (4 tools), adjustment mask, 16 blend modes, colour wash | Add/subtract selections, per-layer masks, multi-image layers, curves/levels, draggable before/after slider |"
open(p,'w',encoding='utf8').write(s.replace(row,new))
