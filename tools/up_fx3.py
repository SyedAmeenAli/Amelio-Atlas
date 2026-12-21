s=open('src/pages/effectsP4.tsx',encoding='utf8').read()
a=s.index("  <div style={{position:'absolute',inset:0,background:`radial-gradient(circle at ${pt.x}% ${pt.y}%,#fff 0,#777 38%,#000 85%)`}}/>")
b=s.index("function Duotone")
new="""  <div style={{position:'absolute',inset:0,backgroundImage:'radial-gradient(circle,#000 0,#fff 72%)',backgroundSize:`${dot}px ${dot}px`}}/>
  <div style={{position:'absolute',inset:0,background:`radial-gradient(circle at ${pt.x}% ${pt.y}%,#aaa 0,#444 45%,#000 90%)`,mixBlendMode:'screen'}}/></div>}
"""
s=s[:a]+new+s[b:]
s=s.replace("background:'#fff',filter:'contrast(14)',touchAction:'none'}}>","background:'#fff',filter:'contrast(12)',touchAction:'none'}}>")
open('src/pages/effectsP4.tsx','w',encoding='utf8').write(s)
