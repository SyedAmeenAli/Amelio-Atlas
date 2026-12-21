p='src/pages/Discover.tsx';s=open(p,encoding='utf8').read()
i=s.index('<div className="eh"><div><div className="kicker">Discover · inspiration</div>');j=s.index('</aside></div>',i)+len('</aside></div>')
new='''<div className="gh2"><div><div className="kicker">Discover · inspiration</div><h1 className="h-page" style={{fontSize:'clamp(34px,4vw,52px)',margin:'2px 0 4px'}}>Inspiration <em>Gallery.</em></h1>
  <p className="lead" style={{fontSize:16,maxWidth:'62ch',margin:0}}>A flat, endless canvas of references. Drag to explore, open an image for its source and licence, and save it to a <a href="#/collections">collection</a>.</p></div>
  <details className="how"><summary className="chip" style={{display:'inline-flex',cursor:'pointer'}}>How it works</summary><ol><li>Drag the canvas to move; Ctrl + scroll or pinch to zoom.</li><li>Click an image to see its creator, licence and credit.</li><li>Press Save to add it to a collection.</li><li>Turn on Arrange to move cards yourself.</li></ol></details></div>'''
s=s[:i]+new+s[j:]
open(p,'w',encoding='utf8').write(s)
