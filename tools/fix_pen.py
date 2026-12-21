import re
f='C:/amelio_atlas/src/lib/illusions.tsx'
s=open(f,encoding='utf8').read()
a=s.index('// --- Penrose');b=s.index('function shade')
new='''// --- Penrose triangle: ring of three bars, each split into an outer and an inner strip
const penrose=(v:V,r:boolean)=>{const R=n(v,'len'),t=n(v,'thick');const k=Math.max(.05,1-2*t/R);const base=String(v.tone);const Ls=shade(base,.35),Ms=base,Ds=shade(base,-.4);
 const cx=400,cy=270;const O=[[cx,cy-R],[cx+R*ca,cy+R/2],[cx-R*ca,cy+R/2]];const at=(q:number[],f:number)=>[cx+(q[0]-cx)*f,cy+(q[1]-cy)*f];const I=O.map(q=>at(q,k)),M=O.map(q=>at(q,(1+k)/2));
 const bar=(p:number,q:number,out:string,inn:string)=><g key={p}><polygon points={P(O[p],O[q],M[q],M[p])} fill={out}/><polygon points={P(M[p],M[q],I[q],I[p])} fill={inn}/></g>;
 return S(<g stroke="#191817" strokeWidth={1.5} strokeLinejoin="round">{bar(2,0,Ls,Ds)}{bar(0,1,Ls,Ms)}{bar(1,2,Ds,Ms)}
  {rev(r,<g stroke="none">{O.map((q,i)=><circle key={i} cx={q[0]} cy={q[1]+(i?-t*.4:t*.5)} r={t*.9} fill="none" stroke={RC} strokeWidth={3} strokeDasharray="6 5"/>)}<text x={400} y={485} textAnchor="middle" fontFamily="sans-serif" fontSize={15} fill={RC}>Two corners join with matching faces; the third cannot, so no solid has this shape.</text></g>)}</g>,'Penrose triangle, an impossible object')};
'''
s=s[:a]+new+s[b:]
s=s.replace("Each corner is drawn as a valid right-angle joint in isometric projection, but the three beams are placed so their ends meet on the page rather than in space. The picture is a flat drawing of an object that cannot exist as a rigid solid. It is built here from three square beams, with the overlap order cycling (A over B over C over A).","The ring is three bars, each shaded as two faces of a cube lattice (light, mid, dark). Going round, the faces match up at two corners, but at the third the face that should continue is on the other side of the bar. Every corner looks fine on its own; together they describe no solid. It is a flat drawing, so nothing is physically impossible about the picture.")
s=s.replace("height={340} fill={lum(lo+(hi-lo)*i/(st-1))}","height={r?340:500} fill={lum(lo+(hi-lo)*i/(st-1))}").replace("width={4.5} height={340} fill={lum(f(x))}","width={4.5} height={r?340:500} fill={lum(f(x))}")
open(f,'w',encoding='utf8').write(s)
