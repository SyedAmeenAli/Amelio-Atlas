R='C:/amelio_atlas/'
p=R+'src/pages/Assistant.tsx';s=open(p,encoding='utf8').read()
a="download(new Blob([`${LABEL[r.kind]}${r.kind==='ai'?' ('+r.provider+', '+r.model+')':''}\\n\\n${r.body}\\n`],{type:'text/markdown'}),`atlas-${r.task}-${r.id}.md`)"
assert a in s
s=s.replace(a,"download(`atlas-${r.task}-${r.id}.md`,`${LABEL[r.kind]}${r.kind==='ai'?' ('+r.provider+', '+r.model+')':''}\\n\\n${r.body}\\n`,'text/markdown')")
assert s.rstrip().endswith("</div>}");s=s.rstrip()[:-1]+"\n"
open(p,'w',encoding='utf8').write(s)
p=R+'src/App.tsx';s=open(p,encoding='utf8').read()
s=s.replace("const ClientMode=lazy","const Assistant=lazy(()=>import('./pages/Assistant'));const ClientMode=lazy",1)
s=s.replace("['/client','Client mode','18']];","['/client','Client mode','18'],['/assistant','Assistant','19']];",1)
s=s.replace("['/saved','Saved','19'],['/status','Build status','20']","['/saved','Saved','20'],['/status','Build status','21']",1)
s=s.replace("case 'client':view=<ClientMode/>;break;","case 'client':view=<ClientMode/>;break;case 'assistant':view=<Assistant/>;break;",1)
assert 'Assistant/>' in s and "'/assistant'" in s
open(p,'w',encoding='utf8').write(s)
