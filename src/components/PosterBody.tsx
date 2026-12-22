import {memo,useEffect,useId,useState} from 'react';
import {O,Page} from '../lib/posterTemplates';
import {loadFont,fontRec,pickW} from '../lib/pack';
// Shared poster renderer: the editor canvas, page thumbnails, template previews and every export use this one component.
const mc=document.createElement('canvas').getContext('2d')!;
export const lines=(o:O):string[]=>{const f=fontRec(o.font);mc.font=`${pickW(f,o.fw)} ${o.fs}px '${f?.name}'`;const out:string[]=[];for(const para of (o.up?o.t.toUpperCase():o.t).split('\n')){let cur='';for(const w of para.split(' ')){const t=cur?cur+' '+w:w;if(mc.measureText(t).width+o.ls*t.length>o.w&&cur){out.push(cur);cur=w}else cur=t}out.push(cur)}return out};
export const th=(o:O)=>o.k==='text'?lines(o).length*o.fs*o.lh:o.h;
export const polyPts=(o:O)=>{const n=Math.max(3,Math.min(12,Math.round(o.n||5)));const cx=o.w/2,cy=o.h/2;const pts:string[]=[];const m=o.star?n*2:n;for(let i=0;i<m;i++){const a=-Math.PI/2+i*2*Math.PI/m;const k=o.star&&i%2?.45:1;pts.push(`${(cx+Math.cos(a)*cx*k).toFixed(2)},${(cy+Math.sin(a)*cy*k).toFixed(2)}`)}return pts.join(' ')};
/** Loads every font used by these pages and returns a counter that changes once they are ready, so callers re-measure text. */
export function useFonts(pages:Page[]){const[v,setV]=useState(0);const key=pages.map(p=>p.objs.map(o=>o.k==='text'?o.font:'').join()).join('|');
 useEffect(()=>{const s=new Set(pages.flatMap(p=>p.objs.filter(o=>o.k==='text').map(o=>o.font)));let on=true;Promise.all([...s].map(loadFont)).then(()=>on&&setV(x=>x+1));return()=>{on=false}},[key]);return v}
export default function Body({page,W,H,idp,onDown}:{page:Page;W:number;H:number;idp:string;onDown?:(e:React.PointerEvent,o:O)=>void}){
 const{bg}=page;const objs=page.objs.filter(o=>!o.hide);
 return <>
  <defs>{bg.grad&&<linearGradient id={idp+'g'} gradientTransform={`rotate(${bg.ang} .5 .5)`}><stop offset="0" stopColor={bg.c1}/><stop offset="1" stopColor={bg.c2}/></linearGradient>}
   {objs.map(o=>{const eff=!!(o.sh||o.bl);const img=o.k==='image';if(!eff&&!img)return null;return <g key={o.id}>{img&&<clipPath id={idp+'c'+o.id}><rect width={o.w} height={o.h} rx={o.r}/></clipPath>}
    <filter id={idp+'f'+o.id} x="-30%" y="-30%" width="160%" height="160%">{img&&<feColorMatrix type="saturate" values={String(1-o.gray/100)} result="a"/>}{o.bl?<feGaussianBlur stdDeviation={o.bl} result="b"/>:null}{o.sh?<feDropShadow dx={0} dy={o.sh*.15} stdDeviation={2+o.sh*.2} floodColor="#000" floodOpacity=".38"/>:null}</filter></g>})}</defs>
  <rect width={W} height={H} fill={bg.grad?`url(#${idp}g)`:bg.c1}/>
  {objs.map(o=>{const h=th(o);const common={fill:o.fill,stroke:o.stroke,strokeWidth:o.sw,opacity:o.op};const eff=!!(o.sh||o.bl);
   return <g key={o.id} transform={`translate(${o.x} ${o.y}) rotate(${o.rot} ${o.w/2} ${h/2})`} onPointerDown={onDown?e=>onDown(e,o):undefined} style={onDown?{cursor:o.lock?'default':'move'}:undefined} data-oid={o.id} filter={eff&&o.k!=='image'?`url(#${idp}f${o.id})`:undefined}>
    {o.k==='rect'&&<rect width={o.w} height={o.h} rx={o.r} {...common}/>}
    {o.k==='ellipse'&&<ellipse cx={o.w/2} cy={o.h/2} rx={o.w/2} ry={o.h/2} {...common}/>}
    {o.k==='poly'&&<polygon points={polyPts(o)} strokeLinejoin="round" {...common}/>}
    {o.k==='image'&&(o.src?<image href={o.src} width={o.w} height={o.h} preserveAspectRatio={o.fit==='cover'?'xMidYMid slice':'xMidYMid meet'} clipPath={`url(#${idp}c${o.id})`} filter={`url(#${idp}f${o.id})`} opacity={o.op}/>:<rect width={o.w} height={o.h} fill="#ddd"/>)}
    {o.k==='text'&&<><rect width={o.w} height={h} fill="transparent"/><text fontFamily={`'${fontRec(o.font)?.name}'`} fontSize={o.fs} fontWeight={pickW(fontRec(o.font),o.fw)} letterSpacing={o.ls} fill={o.fill} opacity={o.op} textAnchor={o.al==='left'?'start':o.al==='center'?'middle':'end'}>
     {lines(o).map((l,i)=><tspan key={i} x={o.al==='left'?0:o.al==='center'?o.w/2:o.w} y={o.fs*.88+i*o.fs*o.lh}>{l||' '}</tspan>)}</text></>}
   </g>})}
 </>}

/** Live preview of an editable page, drawn with the same renderer as the canvas and exports. Drawn again only when its own page changes. */
export const PThumb=memo(function PThumb({page,W,H,width,label}:{page:Page;W:number;H:number;width:number;label:string}){
 const id=useId().replace(/:/g,'');useFonts([page]);const h=Math.round(width*H/W);
 return <svg className="pho-svg" viewBox={`0 0 ${W} ${H}`} width={width} height={h} role="img" aria-label={label}><Body page={page} W={W} H={H} idp={'t'+id}/></svg>});
