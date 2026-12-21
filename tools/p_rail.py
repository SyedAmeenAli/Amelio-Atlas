p='src/App.tsx';s=open(p,encoding='utf8').read()
a='<span className="bw">AMELIO</span><small>Design Atlas</small></a>\n     <button className="rail-x" onClick={()=>setOpen(false)} aria-label="Close navigation">'
assert s.count(a)==1
s=s.replace(a,'<span className="bw">AMELIO®</span><small>Design Atlas</small></a>\n     <button className="rail-x" onClick={()=>{if(window.matchMedia("(max-width:1000px)").matches)setOpen(false);else setMini(true)}} aria-label="Close navigation">')
open(p,'w',encoding='utf8').write(s)
c=open('src/styles.css',encoding='utf8').read()
b='.topbar{display:none!important}.rail-h .brand{display:none}'
assert c.count(b)==1
c=c.replace(b,".topbar{display:none!important}.rail-h .brand{display:flex;flex-direction:column;gap:2px;text-decoration:none;line-height:1}.rail-h .brand .bw{font:800 15px 'Archivo',sans-serif;letter-spacing:.02em}.rail-h .brand small{font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.16em;text-transform:uppercase;opacity:.7}.mini .rail-h .brand{display:none}@media(min-width:1001px){.shell:not(.mini) .rail-x{display:grid}.mini .rail-x{display:none}}")
open('src/styles.css','w',encoding='utf8').write(c)
