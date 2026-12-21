f='C:/amelio_atlas/src/lib/siteKit.ts'
s=open(f,encoding='utf8').read()
a='<div class="tw"><table><caption class="sr">${x(p.title)}</caption><thead><tr><th scope="col">Feature</th>'
assert a in s
s=s.replace(a,'<div class="tw"><table class="cmpt"><caption class="sr">${x(p.title)}</caption><thead><tr><th scope="col">Feature</th>')
s=s.replace(".ui .cmp{text-align:center!important}",".ui .cmp,.ui .cmpt th:not(:first-child){text-align:center!important}")
open(f,'w',encoding='utf8').write(s)
