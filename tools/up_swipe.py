p='src/pages/Poster.tsx';s=open(p,encoding='utf8').read()
def sub(a,b):
    global s
    assert s.count(a)==1,a[:70];s=s.replace(a,b)
sub("import PosterFamilies from","import SwipePreview from '../components/SwipePreview';import PosterFamilies from")
sub("const[bleed,setBleed]=useState(0);","const[swipe,setSwipe]=useState(false);const[bleed,setBleed]=useState(0);")
sub("""    {iters.length>0&&<div className="card" data-compare""","""    {doc.pages.length>1&&<div className="card" style={{margin:'8px 0',display:'grid',gap:6}}><label className="row"><input type="checkbox" aria-label="Swipe preview" checked={swipe} onChange={e=>setSwipe(e.target.checked)}/> <b>Swipe preview</b> (see the pages as a carousel on a phone)</label>{swipe&&<SwipePreview key={doc.pages.length} pages={doc.pages} W={W} H={H} start={pi} render={(p,k)=><svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{display:'block'}} role="img" aria-label={`Slide ${k+1}`}><Body page={p} W={W} H={H} idp={'sw'+k}/></svg>}/>}</div>}
    {iters.length>0&&<div className="card" data-compare""")
open(p,'w',encoding='utf8').write(s)
