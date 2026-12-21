import sys,json,re,subprocess
def q(s,n=10):
    out=subprocess.run(['curl','-s','-G','https://commons.wikimedia.org/w/api.php','-A','AtlasDesignStudy/1.0','--data-urlencode','action=query','--data-urlencode','generator=search','--data-urlencode','gsrsearch='+s,'--data-urlencode','gsrnamespace=6','--data-urlencode','gsrlimit=%d'%n,'--data-urlencode','prop=imageinfo','--data-urlencode','iiprop=url|size|extmetadata','--data-urlencode','iiurlwidth=1400','--data-urlencode','format=json'],capture_output=True,text=True).stdout
    d=json.loads(out).get('query',{}).get('pages',{})
    for p in d.values():
        i=p['imageinfo'][0];m=i['extmetadata']
        print(p['title'],'|',i['width'],'x',i['height'],'|',m.get('LicenseShortName',{}).get('value'),'|',re.sub('<[^>]+>','',m.get('Artist',{}).get('value',''))[:30])
for s in sys.argv[1:]:
    print('##',s);q(s)
