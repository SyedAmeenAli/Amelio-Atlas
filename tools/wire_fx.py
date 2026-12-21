f='C:/amelio_atlas/src/pages/Effects.tsx'
s=open(f,encoding='utf8').read()
s=s.replace("type P={dur","export type P={dur",1).replace("type D={id","export type D={id",1)
s=s.replace("import {ReactNode,useEffect,useRef,useState} from 'react';","import {ReactNode,useEffect,useRef,useState} from 'react';\nimport {EXTRA_BUTTONS,EXTRA_TRANS,XSTYLE} from './effectsExtra';",1)
s=s.replace("const EASE:[string,string][]","D.push(...EXTRA_BUTTONS,...EXTRA_TRANS);\nconst EASE:[string,string][]",1)
s=s.replace('return <div className="wrap"><div className="kicker">Effects lab</div>','return <div className="wrap"><style>{XSTYLE}</style><div className="kicker">Effects lab</div>',1)
# replace the old scope note
a=s.index('<p className="note" style={{marginTop:18}}>Scope note')
b=s.index('</p>',a)+4
s=s[:a]+'<p className="note" style={{marginTop:18}}>Scope: {D.filter(d=>d.group===\'Buttons\').length} buttons and {D.filter(d=>d.group===\'Transitions\').length} transitions, each with its own mechanic (not recolours). Named book transitions such as “Bending Images” and “Blue Scribble” remain documented only in the book (<a href="#/book/202">p.202</a>).</p>'+s[b:]
open(f,'w',encoding='utf8').write(s)
print('ok')
