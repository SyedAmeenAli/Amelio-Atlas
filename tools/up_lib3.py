p='src/components/SectionLibrary.tsx';s=open(p,encoding='utf8').read()
a=s.index(" const view=(label");b=s.index(" const rows:")
new=""" const view=(label:string,w:number,b:Block,wire:boolean)=><Fit key={label} label={label} w={w} h={w<500?640:420} title={cur+' '+label} doc={pageHtml([b],th,false,'',{wire})}/>;
"""
s=s[:a]+new+s[b:]
s=s.replace("import {useMemo,useState} from 'react';","import {useEffect,useMemo,useRef,useState} from 'react';")
s=s.replace("export default function SectionLibrary","function Fit({label,w,h,title,doc}:{label:string;w:number;h:number;title:string;doc:string}){const r=useRef<HTMLDivElement>(null);const[k,setK]=useState(.4);useEffect(()=>{const f=()=>{if(r.current)setK(Math.min(1,r.current.clientWidth/w))};f();const o=new ResizeObserver(f);if(r.current)o.observe(r.current);return()=>o.disconnect()},[w]);\n return <div><div className=\"note\" style={{fontWeight:700}}>{label}</div><div ref={r} style={{width:w<500?Math.min(280,w):'100%',height:h*k,overflow:'hidden',border:'1px solid var(--bd)',borderRadius:8,background:'#fff',position:'relative'}}><iframe title={title} sandbox=\"allow-same-origin\" style={{position:'absolute',left:0,top:0,width:w,height:h,border:0,transform:`scale(${w<500?Math.min(280,w)/w:k})`,transformOrigin:'0 0'}} srcDoc={doc}/></div></div>}\nexport default function SectionLibrary")
open(p,'w',encoding='utf8').write(s)
