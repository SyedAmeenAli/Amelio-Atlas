import json
d=json.load(open('tools/_fs.json',encoding='utf8'))
rows=[[x['id'],x['family'],x['category'],x['subsets'],x['weights'],'i' if 'italic' in x['styles'] else '',1 if x['variable'] else 0,x['license'],x['type'],x['lastModified'],x['defSubset']] for x in d]
json.dump({'source':'Fontsource API https://api.fontsource.org/v1/fonts','fetched':'2026-12-20','cols':['id','family','category','subsets','weights','italic','variable','license','type','lastModified','defSubset'],'rows':rows},open('public/data/fontcatalog.json','w',encoding='utf8'),separators=(',',':'))
