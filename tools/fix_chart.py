import re
f='C:/amelio_atlas/src/lib/uiKit.ts'
s=open(f,encoding='utf8').read()
a=s.index("html:(p,c)=>{const v=nums(p.data)")
b=s.index("what:'A bar or line chart")
new='''html:(p,c)=>{const v=nums(p.data),lb=String(p.labels).split(',').map(s=>s.trim());const al=`role="img" aria-label="${x(p.title)}: ${x(v.join(', '))}"`;return `<section class="card chartc"><h3 class="sm">${x(p.title)}</h3>${c.empty||!v.length?EMPTY('No data for this period','Pick a different date range.'):p.type==='line'?`<svg ${al} class="chart" viewBox="0 0 600 160" width="100%">${line(v)}</svg>`:`<svg ${al} class="chart" width="100%" height="160">${bars(v,lb)}</svg>`}</section>`},
 '''
s=s[:a]+new+s[b:]
open(f,'w',encoding='utf8').write(s)
