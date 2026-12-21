R='C:/amelio_atlas/'
def rw(p,pairs):
    s=open(R+p,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:60],s.count(a));s=s.replace(a,b)
    open(R+p,'w',encoding='utf8').write(s)
rw('src/pages/Learn.tsx',[("const[on,son]=useState(false);const rm=","const rm="),
 ("const[fg,sfg]=useState('#767676');","const[on,son]=useState(false);const[fg,sfg]=useState('#767676');"),
 ("<Demo k={l.demo}/>","<Demo key={l.id} k={l.demo}/>")])
p=R+'src/lib/search.ts';s=open(p,encoding='utf8').read()
L=[('colourblind','Colour is not enough (colour-blind safe design)','colour blind colour vision deficiency status icons accessibility'),('thirds','Rule of thirds and composition','composition crop photo balance grid thirds'),('motion','Motion: how long and how much','animation duration easing reduced motion transition timing'),('forms','Form labels and layout','form labels placeholder field layout sign up'),('proportion','Colour proportions (60-30-10)','palette dominant secondary accent balance')]
add="".join("['/learn/%s','Lesson: %s','%s'],"%x for x in L)
a="['/learn','Design lessons',"
assert s.count(a)==1;s=s.replace(a,add+a,1);open(p,'w',encoding='utf8').write(s)
