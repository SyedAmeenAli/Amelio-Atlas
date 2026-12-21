// Original SVG artwork for the homepage. Everything here is drawn for AMELIO; none of it is copied from another source.
const K='#171513';
type P={className?:string};
const pts=(a:number[][])=>a.map(p=>p.join(',')).join(' ');
function Tiles({o,u,v,c}:{o:number[];u:number[];v:number[];c:string[]}){
 // A face split into 2 x 2 tiles. o = origin, u and v = edge vectors.
 const at=(i:number,j:number)=>[o[0]+u[0]*i/2+v[0]*j/2,o[1]+u[1]*i/2+v[1]*j/2];
 return <>{[0,1].flatMap(i=>[0,1].map(j=><polygon key={i+'-'+j} points={pts([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)])} fill={c[i*2+j]} stroke={K} strokeWidth={1.2} strokeLinejoin="round"/>))}</>}
export function Collage({className}:P){
 const s=40,a=s*.866;
 return <svg className={className} viewBox="0 0 440 215" role="img" aria-label="A small collage of printed illustrations: a colourful cube, a cursor arrow, a black cat, a wireframe globe, a paper bird, a colour strip and a starburst." >
  <defs><pattern id="hdots" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="1.7" cy="1.7" r="1.05" fill={K}/></pattern>
   <pattern id="hdots2" width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2.3" cy="2.3" r=".8" fill={K}/></pattern></defs>
  {/* starburst */}
  <g transform="translate(38 34)" stroke={K} strokeWidth="2.6" strokeLinecap="round">{[0,45,90,135].map(r=><line key={r} x1="0" y1="-24" x2="0" y2="24" transform={`rotate(${r})`}/>)}<circle r="2" fill={K}/></g>
  {/* cube */}
  <g transform="translate(82 88)">
   <Tiles o={[0,-s]} u={[a,s/2]} v={[-a,s/2]} c={['#FFD21E','#F3EADF','#0C6FFC','#FC6416']}/>
   <Tiles o={[-a,-s/2]} u={[a,s/2]} v={[0,s]} c={['#0C6FFC','#FFD21E','#F3EADF','#FC6416']}/>
   <Tiles o={[0,0]} u={[a,-s/2]} v={[0,s]} c={['#FC6416','#0C6FFC','#FFD21E','#F3EADF']}/></g>
  {/* cursor */}
  <g transform="translate(168 18)"><polygon points="0,0 0,34 9,26 15,40 22,37 16,24 28,24" fill="#FFFDF9" stroke={K} strokeWidth="2.4" strokeLinejoin="round"/><path d="M1 1 L1 33" stroke="url(#hdots2)" strokeWidth="0"/></g>
  {/* cat */}
  <g transform="translate(272 62)" fill={K}><path d="M-22 16 C-34 44 -30 70 -26 76 L26 76 C32 56 26 34 20 16 Z"/><circle r="20"/><polygon points="-18,-8 -17,-31 -3,-17"/><polygon points="18,-8 17,-31 3,-17"/>
   <path d="M26 72 C58 74 62 46 52 38" fill="none" stroke={K} strokeWidth="7" strokeLinecap="round"/>
   <circle cx="-7.5" cy="0" r="4.4" fill="#FFFDF9"/><circle cx="7.5" cy="0" r="4.4" fill="#FFFDF9"/><circle cx="-7.5" cy="0" r="1.6"/><circle cx="7.5" cy="0" r="1.6"/></g>
  {/* globe */}
  <g transform="translate(392 112)" fill="none" stroke={K} strokeWidth="2"><ellipse rx="34" ry="24"/><ellipse rx="13" ry="24"/><line x1="-34" y1="0" x2="34" y2="0"/><line x1="0" y1="-24" x2="0" y2="24"/><path d="M-30 -11 Q0 -17 30 -11"/><path d="M-30 11 Q0 17 30 11"/></g>
  {/* origami bird, halftone */}
  <g transform="translate(112 132)" stroke={K} strokeWidth="1.3" strokeLinejoin="round">
   <polygon points="0,52 62,10 76,56" fill="#E6DED2"/><polygon points="0,52 62,10 46,42" fill="url(#hdots)"/>
   <polygon points="62,10 76,56 118,40 104,2" fill="#F5EFE6"/><polygon points="76,56 118,40 96,66" fill="url(#hdots2)"/>
   <polygon points="62,10 104,2 112,-18" fill="#D9D0C2"/><polygon points="104,2 112,-18 122,-12" fill={K}/>
   <polygon points="46,42 76,56 40,66" fill="url(#hdots2)"/><polygon points="0,52 46,42 40,66" fill="#F5EFE6"/></g>
  {/* colour strip */}
  <g transform="translate(262 150)"><rect width="158" height="40" fill="#F3EADF" stroke={K} strokeWidth="1.5"/><rect x="7" y="7" width="36" height="26" fill="#0C6FFC"/><rect x="43" y="7" width="36" height="26" fill="#FC6416"/><rect x="79" y="7" width="36" height="26" fill="#FCCD40"/><circle cx="140" cy="20" r="5" fill="none" stroke={K} strokeWidth="1.3"/></g>
 </svg>}
const ST={fill:'none',stroke:K,strokeWidth:1.8,strokeLinejoin:'round' as const,strokeLinecap:'round' as const};
export function Binoculars({className}:P){const Barrel=({x}:{x:number})=><g><rect x={x+4} y="8" width="28" height="14" rx="3" fill={K}/><rect x={x} y="20" width="36" height="40" rx="8" fill="#F8D9DC"/><path d={`M${x+6} 28 V54 M${x+30} 28 V54`} strokeWidth="1"/><rect x={x-5} y="56" width="46" height="22" rx="6" fill="#FFFDF9"/><ellipse cx={x+18} cy="78" rx="21" ry="8" fill={K}/><ellipse cx={x+18} cy="77" rx="14" ry="4.5" fill="#6d4a58"/><ellipse cx={x+13} cy="76" rx="4" ry="1.6" fill="#FFFDF9" stroke="none"/></g>;
 return <svg className={className} viewBox="0 0 120 90" aria-hidden="true" focusable="false"><g {...ST}><Barrel x={14}/><Barrel x={70}/><rect x="50" y="30" width="20" height="22" rx="4" fill="#FFFDF9"/><circle cx="60" cy="41" r="5" fill={K}/><path d="M18 24 Q10 8 4 14 M106 24 Q114 8 120 14" strokeWidth="1.2"/></g></svg>}
export function Books({className}:P){return <svg className={className} viewBox="0 0 120 90" aria-hidden="true" focusable="false"><g {...ST}>
 <path d="M10 70 L96 70 L110 62 L110 52 L24 52 L10 60 Z" fill="#FFFDF9"/><path d="M10 60 L96 60 L110 52 M96 60 L96 70" /><path d="M16 64 H88" strokeWidth="1"/>
 <path d="M18 52 L98 52 L110 44 L110 34 L30 34 L18 42 Z" fill="#F6E7B5"/><path d="M18 42 L98 42 L110 34"/><path d="M98 42 V52"/>
 <path d="M28 34 L96 34 L106 27 L106 17 L38 17 L28 24 Z" fill="#FFFDF9"/><path d="M28 24 L96 24 L106 17 M96 24 V34"/>
 <path d="M44 17 L52 6 L88 6 L84 17" fill={K}/></g></svg>}
export function PenNib({className}:P){return <svg className={className} viewBox="0 0 120 90" aria-hidden="true" focusable="false"><g {...ST}>
 <path d="M14 70 C24 8 96 8 106 70" strokeDasharray="2 3" strokeWidth="1.2"/><line x1="14" y1="70" x2="36" y2="34" strokeWidth="1.2"/><line x1="106" y1="70" x2="84" y2="34" strokeWidth="1.2"/>
 {[[14,70],[106,70]].map((p,i)=><rect key={i} x={p[0]-4} y={p[1]-4} width="8" height="8" fill="#FFFDF9"/>)}{[[36,34],[84,34]].map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r="4" fill="#FFFDF9"/>)}
 <path d="M60 14 L76 52 L68 66 L52 66 L44 52 Z" fill="#FFFDF9"/><path d="M60 14 V48" /><circle cx="60" cy="52" r="4" fill={K}/><rect x="52" y="66" width="16" height="9" fill={K}/></g></svg>}
export function Wave({className}:P){
 const rows=7,cols=10,P3=(i:number,j:number)=>{const x=10+j*10+i*9,y=60-i*6+Math.sin(j*.7+i*.5)*9*(1+i*.12)-Math.cos(i*.9)*3;return[x,y]};
 const lines:string[]=[];for(let i=0;i<rows;i++)lines.push('M'+Array.from({length:cols},(_,j)=>P3(i,j).map(n=>n.toFixed(1)).join(' ')).join(' L'));
 for(let j=0;j<cols;j++)lines.push('M'+Array.from({length:rows},(_,i)=>P3(i,j).map(n=>n.toFixed(1)).join(' ')).join(' L'));
 return <svg className={className} viewBox="0 0 120 90" aria-hidden="true" focusable="false"><g fill="none" stroke={K} strokeWidth="1.3" strokeLinejoin="round">{lines.map((d,i)=><path key={i} d={d}/>)}</g></svg>}
export function Archive({className}:P){return <svg className={className} viewBox="0 0 120 90" aria-hidden="true" focusable="false"><g {...ST}>
 <path d="M30 40 L34 14 H44 V40 M48 40 L50 10 H62 V40 M66 40 L68 16 H78 L82 40" fill="#FFFDF9"/><path d="M44 40 L47 12 H49 M62 40 V12 M80 40 L76 14" strokeWidth="1"/>
 <rect x="10" y="38" width="100" height="42" fill="#EAE2D5"/><path d="M10 38 L18 30 H102 L110 38" fill="#F7F1E8"/><rect x="42" y="50" width="36" height="12" rx="2" fill="#FFFDF9"/><path d="M10 62 H110" strokeWidth="1"/></g></svg>}
export function Wheel({className}:P){const cs=['#E8402A','#F2661C','#F7A41C','#F2D21E','#8DC43F','#1FA36A','#1F8FCB','#2A5BD7'];const R=78,r=34,cx=90,cy=84;
 const arc=(a0:number,a1:number)=>{const p=(rr:number,a:number)=>[cx+rr*Math.cos(Math.PI-a*Math.PI/180),cy-rr*Math.sin(Math.PI-a*Math.PI/180)];const[x0,y0]=p(R,a0),[x1,y1]=p(R,a1),[x2,y2]=p(r,a1),[x3,y3]=p(r,a0);return`M${x0} ${y0} A${R} ${R} 0 0 0 ${x1} ${y1} L${x2} ${y2} A${r} ${r} 0 0 1 ${x3} ${y3} Z`};
 return <svg className={className} viewBox="0 0 180 96" aria-hidden="true" focusable="false">{cs.map((c,i)=><path key={i} d={arc(i*22.5,(i+1)*22.5)} fill={c} stroke="#F3EADF" strokeWidth="1"/>)}</svg>}
export function GridDiagram({className}:P){const O='#F0561A';return <svg className={className} viewBox="0 0 180 96" aria-hidden="true" focusable="false"><g stroke={O} strokeWidth="1.2" fill="none">
 {[0,1,2,3,4,5,6,7].map(i=><line key={'v'+i} x1={10+i*22} y1="6" x2={10+i*22} y2="90"/>)}{[0,1,2,3,4].map(i=><line key={'h'+i} x1="10" y1={6+i*21} x2="164" y2={6+i*21}/>)}</g>
 <rect x="54" y="27" width="22" height="21" fill={O}/><rect x="98" y="6" width="22" height="21" fill={O}/><rect x="120" y="48" width="44" height="21" fill={O}/><rect x="10" y="48" width="22" height="21" fill="none" stroke={O} strokeWidth="2"/><circle cx="143" cy="16" r="3" fill={O}/></svg>}
export function Sheets({className}:P){return <svg className={className} viewBox="0 0 180 96" aria-hidden="true" focusable="false"><g strokeLinejoin="round">
 <polygon points="30,62 92,86 152,62 90,38" fill="#F7A27A" stroke="#E27A4A" strokeWidth="1"/>
 <polygon points="34,44 92,66 148,44 90,22" fill="#C9C2B8" stroke="#8d867b" strokeWidth="1" opacity=".95"/>
 <polygon points="40,28 92,46 142,28 90,10" fill="#E5E0D8" stroke="#a39c91" strokeWidth="1"/><line x1="70" y1="28" x2="100" y2="38" stroke="#8d867b"/><line x1="82" y1="22" x2="112" y2="32" stroke="#8d867b"/></g></svg>}
export function Tote({className}:P){return <svg className={className} viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a canvas tote bag with a bold orange abstract symbol on an olive ground" focusable="false">
 <rect width="320" height="200" fill="#6E6B52"/><path d="M118 60 C118 -6 202 -6 202 60" fill="none" stroke="#E4DCCB" strokeWidth="9"/>
 <path d="M88 52 H232 L246 196 H74 Z" fill="#E9E2D2"/><path d="M88 52 H232" stroke="#d3cab7" strokeWidth="2"/>
 <g transform="translate(160 128)"><path d="M-40 0 A40 40 0 0 1 0 -40 V0 Z" fill="#F4561C"/><path d="M0 -40 A40 40 0 0 1 40 0 H0 Z" fill="#F4561C" transform="rotate(0)"/><path d="M-40 0 H0 V40 A40 40 0 0 1 -40 0 Z" fill="#F4561C"/><circle cx="20" cy="20" r="20" fill="#F4561C"/><rect x="-1" y="-41" width="2" height="82" fill="#E9E2D2"/><rect x="-41" y="-1" width="82" height="2" fill="#E9E2D2"/></g></svg>}
export function MoonDunes({className}:P){return <svg className={className} viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a pale moon over layered charcoal dunes" focusable="false">
 <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141312"/><stop offset="1" stopColor="#2a2826"/></linearGradient><pattern id="grn" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".5" fill="#fff" opacity=".12"/></pattern></defs>
 <rect width="320" height="200" fill="url(#sky)"/><circle cx="212" cy="44" r="14" fill="#CFC9BF"/><circle cx="208" cy="40" r="3" fill="#B7B0A5"/>
 <path d="M0 130 C60 100 120 120 190 104 C250 92 290 110 320 100 V200 H0 Z" fill="#4a4743"/><path d="M0 160 C70 128 140 156 210 132 C260 116 300 140 320 130 V200 H0 Z" fill="#8c867d"/><path d="M0 188 C80 160 170 190 250 164 C285 154 305 168 320 164 V200 H0 Z" fill="#cfc8bc"/><rect width="320" height="200" fill="url(#grn)"/></svg>}
export const Arrow=({className}:P)=><svg className={className} viewBox="0 0 28 14" aria-hidden="true" focusable="false"><path d="M1 7 H25 M19 1 L25 7 L19 13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
export const Burst=({className}:P)=><svg className={className} viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">{[0,45,90,135].map(r=><line key={r} x1="0" y1="-10" x2="0" y2="10" transform={`rotate(${r})`}/>)}</g></svg>;
export const GlobeIcon=({className}:P)=><svg className={className} viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" strokeWidth="1"><circle r="10"/><ellipse rx="4.5" ry="10"/><line x1="-10" y1="0" x2="10" y2="0"/></g></svg>;
