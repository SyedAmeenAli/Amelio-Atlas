p='src/App.tsx';s=open(p,encoding='utf8').read()
a="""const[dark,setDark]=useState(resolve(getMode())==='dark');
 useEffect(()=>{const mo=new MutationObserver(()=>setDark(document.documentElement.dataset.theme==='dark'));mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});return()=>mo.disconnect()},[]);
"""
assert s.count(a)==1;s=s.replace(a,'')
s=s.replace("import {Mode,getMode,applyMode,resolve} from","import {Mode,getMode,applyMode} from")
open(p,'w',encoding='utf8').write(s)
