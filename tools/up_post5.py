p='src/lib/posterFamilies.ts';s=open(p,encoding='utf8').read()
def sub(a,b):
    global s
    assert s.count(a)==1,a[:60];s=s.replace(a,b)
sub("T('Show title','Surface\\nTension',m,H*.7,iw,Math.min(130*u,iw/6)","T('Show title','Surface\\nTension',m,H*.67,iw,Math.min(110*u,iw/7)")
sub("m+iw*.35,H*.72,iw*.3,Math.min(70*u,iw*.3/4)","m+iw*.42,H*.72,iw*.35,Math.min(54*u,iw*.3/4.5)")
sub("T('Figure 1','12k\\nmembers',m,H*.72,iw*.3,Math.min(70*u,iw*.3/4)","T('Figure 1','12k\\nmembers',m,H*.72,iw*.35,Math.min(54*u,iw*.3/4.5)")
sub("E('Medallion',W*.2,H*.28,W*.6,W*.6,c.acc),E('Medallion ring',W*.25,H*.28+W*.05,W*.5,W*.5,'none',{stroke:c.bg,sw:6*u}),E('Medallion core',W*.38,H*.28+W*.18,W*.24,W*.24,c.alt)","E('Medallion',W*.25,H*.24,W*.5,W*.5,c.acc),E('Medallion ring',W*.29,H*.24+W*.04,W*.42,W*.42,'none',{stroke:c.bg,sw:6*u}),E('Medallion core',W*.4,H*.24+W*.15,W*.2,W*.2,c.alt)")
open(p,'w',encoding='utf8').write(s)
