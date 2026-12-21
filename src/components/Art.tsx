// Original flat cover art, generated from a seed. Used where no licensed photograph exists, so no card ever shows a borrowed or fake image.
const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const P=['#F04E18','#171513','#F2E9DE','#BFB6AA','#F6D0B7','#37332E'];
export default function Art({seed,label,ratio='5/3'}:{seed:string;label?:string;ratio?:string}){
 const h=hash(seed),k=h%7,a=P[(h>>3)%2===0?0:4],b=P[1];
 const s=(n:number)=>(h>>n)%40;
 let g:any;
 if(k===0)g=<><circle cx={120+s(2)} cy="120" r="92" fill="#F04E18"/><rect x="190" y="30" width="150" height="190" fill="#171513"/><rect x="214" y="54" width="102" height="14" fill="#F2E9DE"/><rect x="214" y="78" width="70" height="14" fill="#F2E9DE"/></>;
 else if(k===1)g=<>{[110,84,58,32].map((r,i)=><path key={r} d={`M${200-r} 220 V${120} A${r} ${r} 0 0 1 ${200+r} 120 V220 Z`} fill={i%2?'#F2E9DE':i===0?'#171513':'#F04E18'}/>)}</>;
 else if(k===2)g=<>{Array.from({length:7}).map((_,r)=>Array.from({length:12}).map((__,c)=><circle key={r+'-'+c} cx={24+c*32} cy={24+r*28} r={(r+c)%3===0?10:5} fill={(r*c+s(1))%5===0?'#F04E18':'#171513'}/>))}</>;
 else if(k===3)g=<><text x="40" y="190" fontFamily="'Archivo',sans-serif" fontWeight="800" fontSize="190" fill="#F04E18">Aa</text><rect x="268" y="40" width="92" height="140" fill="#171513"/></>;
 else if(k===4)g=<>{[0,1,2,3,4,5].map(i=><rect key={i} x={i*70-30} y="-20" width="46" height="300" fill={i%3===0?'#F04E18':i%3===1?'#171513':'#BFB6AA'} transform="rotate(18 200 120)"/>)}</>;
 else if(k===5)g=<><rect x="30" y="30" width="150" height="180" fill="#171513"/><circle cx="255" cy="90" r="62" fill="#F04E18"/><rect x="200" y="150" width="140" height="60" fill="#BFB6AA"/></>;
 else g=<>{Array.from({length:9}).map((_,i)=><rect key={i} x="30" y={24+i*21} width={340-i*(h%3+1)*14} height="9" fill={i===0?'#F04E18':'#171513'}/>)}</>;
 return <svg className="ed-art" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" style={{aspectRatio:ratio,background:a==='#F04E18'?'#F2E9DE':'#F6D0B7'}} role={label?'img':undefined} aria-label={label} aria-hidden={label?undefined:true}>{g}</svg>}
