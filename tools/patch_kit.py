f='C:/amelio_atlas/src/lib/uiKit.ts'
s=open(f,encoding='utf8').read()
def rep(a,b,cnt=1):
    global s
    assert a in s,a[:60]
    s=s.replace(a,b,cnt)
# exports
rep("const L=(s:Pv)","export const L=(s:Pv)");rep("const P=(s:string)","export const P=(s:string)")
rep("const sel=(k:string","export const sel=(k:string");rep("const EMPTY=","export const EMPTY=")
rep("export const CSS=`","export let CSS=`");
rep("export function renderBlocks(blocks:Block[],empty:boolean){","export const addCss=(c:string)=>{CSS+=c};\nexport function renderBlocks(blocks:Block[],empty:boolean,hrefs:{p:string;s:string}={p:'#',s:'#'}){")
# nav/footer hrefs
rep('''<a class="brand" href="#">${x(p.brand)}</a><nav aria-label="Primary" class="navl">${l.map((t,i)=>`<a href="#"${i+1===+p.active?' aria-current="page"':''}>${x(t)}</a>`).join('')}</nav><span class="navr"><a class="btn primary sm" href="#">''',
'''<a class="brand" href="${x(p.home||'#')}">${x(p.brand)}</a><nav aria-label="Primary" class="navl">${l.map((t,i)=>{const[a,h]=P(t);return `<a href="${x(h||'#')}"${i+1===+p.active?' aria-current="page"':''}>${x(a)}</a>`}).join('')}</nav><span class="navr"><a class="btn primary sm" href="@p">''')
rep('''${L(p.links).map(t=>`<a href="#">${x(t)}</a>`).join('')}</nav></footer>''','''${L(p.links).map(t=>{const[a,h]=P(t);return `<a href="${x(h||'#')}">${x(a)}</a>`}).join('')}</nav></footer>''')
# hero
a=s.index("{id:'hero'");b=s.index("{id:'head'")
new=open('C:/amelio_atlas/tools/hero_new.txt',encoding='utf8').read().rstrip()+"\n"
s=s[:a]+new+s[b:]
# css hero base uses var(--hc)
rep(".ui .hero{display:grid;grid-template-columns:1.1fr .9fr;",".ui .hero{display:grid;grid-template-columns:var(--hc,1.1fr .9fr);")
rep(".ui .hero h1{",".ui .hero .h1s{") if ".ui .hero h1{" in s else None
# wire class + hrefs
rep('''<div class="ui" style="${vars(t)}">${renderBlocks(blocks,empty)}</div>''','''<div class="ui${opt.wire?' wire':''}" style="${vars(t)}">${renderBlocks(blocks,empty,opt.hrefs)}</div>''')
rep("opt:{script?:boolean;title?:string}={}","opt:{script?:boolean;title?:string;wire?:boolean;hrefs?:{p:string;s:string};css?:string}={}")
# renderBlocks: resolve hrefs
rep("if(si<0)return blocks.map(one).join('');","const R=(h:string)=>h.replace(/href=\"@p\"/g,`href=\"${hrefs.p}\"`).replace(/href=\"@s\"/g,`href=\"${hrefs.s}\"`);\n if(si<0)return R(blocks.map(one).join(''));")
rep("return `<div class=\"shell\">${one(blocks[si]).replace('class=\"blk ','class=\"blk side-wrap ')}<main>${blocks.filter((_,i)=>i!==si).map(one).join('')}</main></div>`}","return R(`<div class=\"shell\">${one(blocks[si]).replace('class=\"blk ','class=\"blk side-wrap ')}<main>${blocks.filter((_,i)=>i!==si).map(one).join('')}</main></div>`)}")
open(f,'w',encoding='utf8').write(s)
print('ok')
