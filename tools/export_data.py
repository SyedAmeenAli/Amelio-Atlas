import sys,json,os;sys.path.insert(0,'C:/amelio_v3');os.chdir('C:/amelio_v3')
sys.stdout.reconfigure(encoding='utf8')
import appx,specs6,p12
out={}
out['sites']=[dict(name=a[0],url=a[1],cat=a[2],what=a[3],use=a[4]) for a in appx.AA]
out['tasks']=[dict(task=t[0],folio=t[1],part=t[2]) for t in specs6.TASKS]
out['glossary']=[dict(group=g,terms=[dict(term=a,def_=b) for a,b in ts]) for g,ts in p12.GL]
out['repos']={k:v for k,v in appx.G.items()};out['repos2']=appx.G2
out['fontclass']=appx.CLS
json.dump(out,open('C:/amelio_atlas/data/_extra.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
print({k:len(v) for k,v in out.items()})
print([n for n in dir(appx) if n.isupper()][:40])
