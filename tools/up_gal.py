p='C:/amelio_atlas/src/pages/Discover.tsx';s=open(p,encoding='utf8').read()
def rp(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a));s=s.replace(a,b)
rp("src:'book'|'openverse';cat","src:'book'|'openverse'|'wikimedia'|'pexels'|'unsplash';cat")
rp("// deterministic shuffle","""async function wikimedia(q:string,off:number,use:string,tag:string):Promise<{cards:Card[];raw:number}>{
 const p=new URLSearchParams({action:'query',generator:'search',gsrnamespace:'6',gsrsearch:q+' filetype:bitmap',gsrlimit:'20',gsroffset:String(off),prop:'imageinfo',iiprop:'url|size|extmetadata',iiurlwidth:'480',format:'json',origin:'*'});
 const r=await fetch('https://commons.wikimedia.org/w/api.php?'+p);if(!r.ok)throw new Error('Wikimedia Commons returned HTTP '+r.status+'.');
 const j=await r.json();const pg:any[]=Object.values(j.query?.pages||{}).sort((a:any,b:any)=>a.index-b.index);
 const cards=pg.filter(x=>x.imageinfo?.[0]).map((x):Card=>{const i=x.imageinfo[0],m=i.extmetadata||{};const lic=strip(m.LicenseShortName?.value)||'See file page';
  return{id:'wm:'+x.pageid,src:'wikimedia',cat:tag,title:strip(m.ObjectName?.value)||String(x.title).replace(/^File:/,'').replace(/\\.[a-z0-9]+$/i,''),creator:strip(m.Artist?.value)||'Unknown creator',license:lic,licenseUrl:m.LicenseUrl?.value||'',source:i.descriptionurl,thumb:i.thumburl||i.url,full:i.url,ratio:i.width&&i.height?Math.min(2.4,Math.max(.4,i.width/i.height)):1}});
 const ok=cards.filter(c=>use==='commercial'?!/NC/i.test(c.license):use==='modification'?!/ND/i.test(c.license):true);
 return{cards:ok,raw:pg.length}}
const KKEY='atlas.keys';const loadK=():{pexels?:string;unsplash?:string}=>{try{return JSON.parse(localStorage.getItem(KKEY)||'{}')}catch{return{}}};
const ORI:Record<string,[string,string]>={tall:['portrait','portrait'],wide:['landscape','landscape'],square:['square','squarish']};
async function pexels(q:string,key:string|undefined,orient:string,color:string,page:number,tag:string):Promise<Card[]>{
 if(!key)throw new Error('Pexels needs a free API key. Add it under “Connect Pexels or Unsplash” below.');
 const p=new URLSearchParams({query:q,page:String(page),per_page:'20'});if(orient)p.set('orientation',ORI[orient][0]);if(color)p.set('color',color);
 const r=await fetch('https://api.pexels.com/v1/search?'+p,{headers:{Authorization:key}});if(r.status===401)throw new Error('Pexels rejected that key.');if(r.status===429)throw new Error('Pexels rate limit reached for now.');if(!r.ok)throw new Error('Pexels returned HTTP '+r.status+'.');
 const j=await r.json();return(j.photos||[]).map((x:any):Card=>({id:'px:'+x.id,src:'pexels',cat:tag,title:x.alt||'Photo '+x.id,creator:x.photographer||'Unknown',license:'Pexels licence',licenseUrl:'https://www.pexels.com/license/',source:x.url,thumb:x.src?.medium,full:x.src?.large2x||x.src?.original,ratio:x.width&&x.height?Math.min(2.4,Math.max(.4,x.width/x.height)):1}))}
async function unsplash(q:string,key:string|undefined,orient:string,color:string,page:number,tag:string):Promise<Card[]>{
 if(!key)throw new Error('Unsplash needs a free API key. Add it under “Connect Pexels or Unsplash” below.');
 const p=new URLSearchParams({query:q,page:String(page),per_page:'20'});if(orient)p.set('orientation',ORI[orient][1]);if(color)p.set('color',color);
 const r=await fetch('https://api.unsplash.com/search/photos?'+p,{headers:{Authorization:'Client-ID '+key}});if(r.status===401)throw new Error('Unsplash rejected that key.');if(r.status===403)throw new Error('Unsplash rate limit reached for now (demo keys allow about 50 requests an hour).');if(!r.ok)throw new Error('Unsplash returned HTTP '+r.status+'.');
 const j=await r.json();return(j.results||[]).map((x:any):Card=>({id:'un:'+x.id,src:'unsplash',cat:tag,title:x.alt_description||x.description||'Photo '+x.id,creator:x.user?.name||'Unknown',license:'Unsplash licence',licenseUrl:'https://unsplash.com/license',source:(x.links?.html||'https://unsplash.com')+'?utm_source=amelio_atlas&utm_medium=referral',thumb:x.urls?.small,full:x.urls?.regular,ratio:x.width&&x.height?Math.min(2.4,Math.max(.4,x.width/x.height)):1}))}
// Filters. Sources do not tag images by colour/style/industry, so for Openverse and Wikimedia these add words to the search; Pexels and Unsplash get their native colour option.
const SRCS:[string,string][]=[['mix','Open mix (Openverse + Wikimedia)'],['ov','Openverse only'],['wm','Wikimedia Commons only'],['px','Pexels (needs free key)'],['un','Unsplash (needs free key)']];
const COLOURS:[string,string,string,string][]=[['','Any colour','',''],['red','Red','red','red'],['orange','Orange','orange','orange'],['yellow','Yellow','yellow','yellow'],['green','Green','green','green'],['blue','Blue','blue','blue'],['purple','Purple','violet','purple'],['pink','Pink','pink','magenta'],['black','Black','black','black'],['white','White','white','white']];
const STYLES=['minimal','brutalist','retro','vintage','swiss','risograph','grainy','gradient','geometric','hand-drawn','maximalist','monochrome'];
const INDUSTRIES=['food','fashion','technology','music','sport','travel','health','finance','education','architecture','beauty','automotive'];
const SKEY='atlas.discover.session';
// deterministic shuffle""")
# state
rp("const[qIn,setQIn]=useState('');const[q,setQ]=useState('');const[orient,setOrient]=useState('');const[use,setUse]=useState('');",
"""const rs=useRef<any>((()=>{try{const j=JSON.parse(sessionStorage.getItem(SKEY)||'null');sessionStorage.removeItem(SKEY);return j}catch{return null}})());const R0=rs.current;
 const[qIn,setQIn]=useState(R0?.qIn||'');const[q,setQ]=useState(R0?.q||'');const[orient,setOrient]=useState(R0?.orient||'');const[use,setUse]=useState(R0?.use||'');
 const[src,setSrc]=useState<string>(R0?.src||'mix');const[colour,setColour]=useState<string>(R0?.colour||'');const[style,setStyle]=useState<string>(R0?.style||'');const[ind,setInd]=useState<string>(R0?.ind||'');const[keys,setKeys]=useState(loadK);""")
rp("useState<string>(saved.cat||'all')","useState<string>(R0?.cat||saved.cat||'all')")
rp("const[items,setItems]=useState<Card[]>([]);","const[items,setItems]=useState<Card[]>(R0?.items||[]);")
rp("const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const[done,setDone]=useState(false);","const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const[done,setDone]=useState(!!R0?.done);")
rp("const cur=useRef({ov:1,bk:0,key:''});const seen=useRef(new Set<string>());const tok=useRef(0);const loading=useRef(false);const errRef=useRef(false);const ovOff=useRef(false);",
"const cur=useRef<any>({ov:1,wm:0,px:1,un:1,bk:0,key:''});const seen=useRef(new Set<string>());const tok=useRef(0);const loading=useRef(false);const errRef=useRef(false);const off=useRef(new Set<string>());const snap=useRef<any>({});const sy=useRef(0);")
rp("const key=[cat,q,orient,use].join('|');","const col=COLOURS.find(x=>x[0]===colour)||COLOURS[0];const key=[cat,q,orient,use,src,colour,style,ind].join('|');")
# next body
a=s.index("  try{\n   const wantBook");b=s.index("  }catch(e:any){if(t===tok.current)setErr(e.message||'Could not load more.');errRef.current=true}")
new="""  try{
   const wantBook=cat==='book'||cat==='all';let bookDone=!wantBook;
   if(wantBook){
    if(!pages.current)pages.current=await loadPages();
    const needle=[q,cat==='book'?style:'',cat==='book'?ind:''].filter(Boolean).join(' ').toLowerCase().split(/\\s+/).filter(Boolean);let list=shuffle((pages.current as Page[]).filter(p=>{const h=(p.title+' '+p.section+' '+p.partName+' '+p.excerpt).toLowerCase();return needle.every(w=>h.includes(w))}));
    const n=cat==='book'?BATCH:6;const sl=list.slice(cur.current.bk,cur.current.bk+n);cur.current.bk+=n;
    add.push(...sl.map((p):Card=>({id:'bk:'+p.pdfPage,src:'book',cat:'book',title:p.title,creator:'AMELIO Design Encyclopedia',license:'Own work',licenseUrl:'',source:'#/book/'+p.pdfPage,thumb:thumb(p.pdfPage),ratio:210/297,href:'/book/'+p.pdfPage})));
    bookDone=cur.current.bk>=list.length}
   const act=cat==='book'?[]:(src==='mix'?['ov','wm']:[src]);const errs:string[]=[];
   const words=[q||c[2],style,ind,(src==='px'||src==='un')?'':col[2]].filter(Boolean).join(' ');
   for(const sname of act){if(off.current.has(sname))continue;
    try{let r:Card[]=[];
     if(sname==='ov')r=await openverse(words,c[3],orient,use,cur.current.ov++,cat);
     else if(sname==='wm'){const w=await wikimedia(words,cur.current.wm,use,cat);cur.current.wm+=20;r=w.cards;if(!w.raw)off.current.add('wm')}
     else if(sname==='px')r=await pexels(words,keys.pexels,orient,col[2],cur.current.px++,cat);
     else r=await unsplash(words,keys.unsplash,orient,col[3],cur.current.un++,cat);
     add.push(...r);if(!r.length&&sname!=='wm')off.current.add(sname)}
    catch(e:any){errs.push(e.message);off.current.add(sname)}}
   if(errs.length)msg=errs.join(' ');
   finished=(cat==='book'&&bookDone)||(cat!=='book'&&cat!=='all'&&act.every(x=>off.current.has(x))&&!errs.length)||(cat==='all'&&bookDone&&act.every(x=>off.current.has(x))&&!errs.length);
   if(msg&&!add.length&&cat!=='all')throw new Error(msg);
"""
s=s[:a]+new+s[b:]
rp("setItems(a=>[...a,...fresh]);if(finished)setDone(true);if(msg)setErr(msg);errRef.current=!!msg||false;","setItems(a=>[...a,...fresh]);if(finished)setDone(true);if(msg)setErr(msg);errRef.current=!!msg&&!fresh.length;")
rp("},[cat,q,orient,use,done]);","},[cat,q,orient,use,done,src,colour,style,ind,keys]);")
rp("tok.current++;errRef.current=false;ovOff.current=false;cur.current={ov:1,bk:0,key};seen.current=new Set();","if(rs.current){const r=rs.current;rs.current=null;cur.current=r.cur||cur.current;seen.current=new Set((r.items||[]).map((x:Card)=>x.id));setTimeout(()=>window.scrollTo(0,r.scroll||0),60);setTimeout(()=>window.scrollTo(0,r.scroll||0),400);return}\n  tok.current++;errRef.current=false;off.current=new Set();cur.current={ov:1,wm:0,px:1,un:1,bk:0,key};seen.current=new Set();")
rp("onClick={()=>{setErr('');errRef.current=false;ovOff.current=false;next()}}","onClick={()=>{setErr('');errRef.current=false;off.current=new Set();next()}}")
# kind label
rp("kind:c.src==='book'?'AMELIO':'Openverse'","kind:c.src==='book'?'AMELIO':c.src==='wikimedia'?'Commons':c.src==='pexels'?'Pexels':c.src==='unsplash'?'Unsplash':'Openverse'")
# snapshot + scroll tracking
rp(" useEffect(()=>{localStorage.setItem(PKEY,","""snap.current={cat,src,qIn,q,orient,use,colour,style,ind,items:items.slice(0,400),cur:cur.current,done};
 useEffect(()=>{const f=()=>{sy.current=window.scrollY};window.addEventListener('scroll',f,{passive:true});return()=>{window.removeEventListener('scroll',f);try{sessionStorage.setItem(SKEY,JSON.stringify({...snap.current,scroll:sy.current}))}catch{}}},[]);
 useEffect(()=>{localStorage.setItem(PKEY,""")
# UI
rp("""   <button className="btn" type="submit">Search</button>""","""   <label className="f">Source<select className="in" value={src} onChange={e=>setSrc(e.target.value)} disabled={cat==='book'}>{SRCS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
   <label className="f">Colour<select className="in" value={colour} onChange={e=>setColour(e.target.value)}>{COLOURS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
   <label className="f">Style<select className="in" value={style} onChange={e=>setStyle(e.target.value)}><option value="">Any style</option>{STYLES.map(v=><option key={v}>{v}</option>)}</select></label>
   <label className="f">Industry<select className="in" value={ind} onChange={e=>setInd(e.target.value)}><option value="">Any industry</option>{INDUSTRIES.map(v=><option key={v}>{v}</option>)}</select></label>
   <button className="btn" type="submit">Search</button>""")
rp("""  <div className="note" aria-live="polite" style={{marginBottom:8}}>""","""  <details style={{margin:'0 0 10px'}}><summary className="note" style={{cursor:'pointer'}}>Connect Pexels or Unsplash (optional, free keys)</summary><div className="card" style={{display:'grid',gap:8,marginTop:6,maxWidth:560}}>
   <p className="note" style={{margin:0}}>Both services need a free key from their developer page. A key is kept in this browser only and sent only to that service. These two sources are untested in AMELIO because no keys were available when it was built.</p>
   <label className="f">Pexels key<input className="in" type="password" autoComplete="off" value={keys.pexels||''} onChange={e=>{const k={...keys,pexels:e.target.value.trim()};setKeys(k);localStorage.setItem(KKEY,JSON.stringify(k))}}/></label>
   <label className="f">Unsplash access key<input className="in" type="password" autoComplete="off" value={keys.unsplash||''} onChange={e=>{const k={...keys,unsplash:e.target.value.trim()};setKeys(k);localStorage.setItem(KKEY,JSON.stringify(k))}}/></label></div></details>
  <div className="note" aria-live="polite" style={{marginBottom:8}}>""")
rp("""{total} loaded{cat==='ui'""","""{total} loaded{(style||ind||(colour&&src!=='px'&&src!=='un'))?' · Style, industry and colour add words to the search; sources do not tag images that way, so results are approximate':''}{cat==='ui'""")
rp("<label className=\"f\">Use<select className=\"in\" value={use} onChange={e=>setUse(e.target.value)} disabled={cat==='book'}>","<label className=\"f\">Use<select className=\"in\" value={use} onChange={e=>setUse(e.target.value)} disabled={cat==='book'||src==='px'||src==='un'}>")
open(p,'w',encoding='utf8').write(s)
