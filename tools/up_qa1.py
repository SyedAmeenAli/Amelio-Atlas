import re
p='src/pages/Book.tsx';s=open(p,encoding='utf8').read()
a=' return <div className="book">\n'
assert s.count(a)==1
s=s.replace(a,' return <div className="book">\n  <h1 className="sr-only">Book reader: {cur?cur.title:\'AMELIO Design Encyclopedia\'}</h1>\n')
open(p,'w',encoding='utf8').write(s)
p='src/pages/Specs.tsx';s=open(p,encoding='utf8').read()
a="<div><h1 style={{fontSize:v.h1"
assert s.count(a)==1
i=s.index(a);j=s.index('</h1>',i)
s=s[:i]+s[i:j+5].replace('<h1','<h2').replace('</h1>','</h2>')+s[j+5:]
open(p,'w',encoding='utf8').write(s)
p='src/styles.css';s=open(p,encoding='utf8').read()
if '.sr-only' not in s:
  s+='\n.sr-only{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}\n'
s+='''/* Phase 12: target size (WCAG 2.2 AA 24px minimum; 40px on touch) */
select.in,select{min-height:28px}
input[type=range]{min-height:24px}
input[type=checkbox],input[type=radio]{width:18px;height:18px;margin:3px}
@media(pointer:coarse){button,.chip,.btn,select,input:not([type=range]):not([type=checkbox]):not([type=radio]){min-height:40px}input[type=range]{min-height:36px}input[type=checkbox],input[type=radio]{width:24px;height:24px}.nl{min-height:44px}}
'''
open(p,'w',encoding='utf8').write(s)
