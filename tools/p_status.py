p='src/pages/Status.tsx';s=open(p,encoding='utf8').read()
a="  ['Vector paths in the 3D lab"
assert s.count(a)==1
rows="""  ['Editorial shell, sidebar rail, light/dark tokens','Prototype','Tested at desktop and phone widths with scripted events; one browser only'],
  ['Inspiration Gallery flat canvas (pan, zoom, pinch, arrange, minimap)','Prototype','Scripted pointer and wheel events passed; real touch and trackpad not tested'],
  ['Collections, Curated Boards, Trends, Case Studies, Design Rules','Prototype','Small honest datasets (9 boards, 6 trends, 5 cases, 12 lessons); sources linked'],
  ['Search over pages, lessons, cases, trends, boards, collections, projects','Prototype','Tested with sample queries'],
  ['Design Systems and Templates pages','Not built','Never existed; not listed in the nav'],
"""
s=s.replace(a,rows+a);open(p,'w',encoding='utf8').write(s)
