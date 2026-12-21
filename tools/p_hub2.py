import re
p='src/pages/CreateHub.tsx';s=open(p,encoding='utf8').read()
i=s.index('const lessonChips');j=s.index('\n',i)
s=s[:i]+"const lessonChips=(to:string)=>(REL[to]||[]).map(id=>LESSONS.find(l=>l.id===id)).filter(Boolean).map(l=><a key={l!.id} className=\"chip\" href={'#/learn/'+l!.id} style={{fontSize:12}}>Rule: {l!.title}</a>);"+s[j:]
a="{STUDIOS.map(s=><a key={s.to} className=\"hubcard\" href={'#'+s.to}><Icon n={s.icon} s={26}/><h3>{s.label}</h3><p>{s.tip}.</p><div className=\"row\" style={{gap:6,marginBottom:8}}>{lessonChips(s.to)}</div><span className=\"go\">Open →</span></a>)}"
assert s.count(a)==1
s=s.replace(a,"{STUDIOS.map(s=><div key={s.to} style={{display:'flex',flexDirection:'column',gap:8}}><a className=\"hubcard\" href={'#'+s.to} style={{flex:1}}><Icon n={s.icon} s={26}/><h3>{s.label}</h3><p>{s.tip}.</p><span className=\"go\">Open →</span></a><div className=\"row\" style={{gap:6}}>{lessonChips(s.to)}</div></div>)}")
open(p,'w',encoding='utf8').write(s)
