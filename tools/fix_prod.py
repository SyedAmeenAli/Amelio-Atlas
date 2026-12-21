R='C:/amelio_atlas/src/lib/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
def k(s):
    s=s.replace("fields:[ar('items','Products (name|price|tag)')],def:{items:","fields:[ar('items','Items (name|detail|tag)'),tx('cta','Button label (blank for none)')],def:{cta:'Add to cart',items:")
    s=s.replace('<button class="btn secondary sm" type="button">Add to cart</button>','${p.cta?`<button class="btn secondary sm" type="button">${x(p.cta)}</button>`:\'\'}')
    return s
rw('uiKit.ts',k)
rw('uiTemplates.ts',lambda s:s.replace("B('products',{items:'Bank rebrand","B('products',{cta:'',items:'Bank rebrand"))
