import {useEffect,useState} from 'react';
import type {HItem} from '../lib/projectsHub';
import {getProject} from '../lib/trace';
import {getBoard,useAssetUrl} from '../lib/moodboard';
import {loadDoc as loadPoster} from '../lib/posterProjects';
import {loadPay} from '../lib/uiProjects';
import {loadShape} from '../lib/shapeProjects';
import {loadBoard} from '../lib/boardProjects';
import {geoOf,loadDrawing} from '../lib/drawProjects';
import {mini} from '../lib/drawing';
import {loadPlan} from '../lib/plannerStore';
import UiThumb,{vpDims} from './UiThumb';
import {Art} from '../pages/LogoHome';
import {BoardPreview,PosterPage,ShapePreview} from './Previews';
import Icon from './Icons';
/** A small picture of any saved project, drawn from the project itself. Used by My Projects and by "From my work". */
export default function Thumb({it}:{it:HItem}){
 const[v,setV]=useState<React.ReactNode>(null);const mbCover=useAssetUrl(it.studio==='Moodboard'?(()=>{const b=getBoard(it.id);const c=b?.cover?.startsWith('asset:')?b.cover.slice(6):undefined;if(c)return c;const im=b?.items.find(i=>i.type==='image'&&i.data?.asset);return im?.data.asset}) ():undefined);
 useEffect(()=>{let on=true;(async()=>{
  try{
   if(it.studio==='Poster'){const d=await loadPoster(it.id);if(d&&on)setV(<PosterPage page={d.pages[0]} W={d.w} H={d.h} label={'Preview of '+it.title}/>)}
   else if(it.studio==='UI / UX'){const p=await loadPay(it.id);const f=p?.frames?.[0];if(f&&on){const d=vpDims(f.vp,f.cw,f.ch);const k=Math.min(260/d.w,170/d.h);setV(<div className="pj-ui"><UiThumb blocks={f.blocks} comps={p.comps||[]} al={f.al} cw={f.cw} ch={f.ch} theme={p.theme} vp={f.vp} width={Math.round(d.w*k)} label={'Preview of '+it.title} lazy={false}/></div>)}}
   else if(it.studio==='Shape'){const d=await loadShape(it.id);if(d&&on)setV(<ShapePreview doc={d} px={200} label={'Preview of '+it.title}/>)}
   else if(it.studio==='Drawing'){const d=await loadDrawing(it.id);const g=d&&geoOf(d);if(g&&on)setV(<img src={'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(mini(g))} alt={'Outline of '+it.title}/>)}
   else if(it.studio==='Plan'){const p=await loadPlan(it.id);const l=p?.blocks.filter(b=>b.text.trim()).slice(0,6)||[];const c=p?.cols.map(k=>p.tasks.filter(t=>t.status===k.id).length)||[];if(p&&on&&(l.length||p.tasks.length))setV(<svg viewBox="0 0 260 170" role="img" aria-label={'Preview of '+it.title}><rect width="260" height="170" fill="#FBF7F0"/>{l.map((b,i)=><text key={b.id} x="16" y={26+i*17} fontSize={b.t[0]==='h'?12:10} fontWeight={b.t[0]==='h'?800:400} fontFamily="Archivo,sans-serif" fill="#171513">{(b.t==='check'?(b.done?'✓ ':'○ '):b.t==='ul'?'• ':'')+b.text.slice(0,40)}</text>)}{c.map((n,i)=>n?<rect key={i} x={16+i*(228/c.length)} y="136" width={228/c.length-6} height={Math.min(18,4+n*3)} fill={p.cols[i].done?'#F04E18':'#171513'}/>:null)}</svg>)}
   else if(it.studio==='Whiteboard'){const d=await loadBoard(it.id);if(d&&on)setV(<BoardPreview doc={d} label={'Preview of '+it.title}/>)}
   else if(it.studio==='Logo'||it.studio==='Trace'){const p=getProject(it.id);if(p&&on){const vis=new Set(p.layers.filter(l=>l.type==='vector'&&l.visible).map(l=>l.id));const o=p.objs.filter(x=>vis.has(x.layer));if(o.length)setV(<Art objs={o} w={p.w} h={p.h} pad={.06} bg="#F8F0E7"/>)}}
   else if(it.studio==='Image'&&it.thumb&&on)setV(<img src={it.thumb} alt={'Preview of '+it.title}/>);
  }catch{}})();return()=>{on=false}},[it.uid,it.updated]);// eslint-disable-line
 if(it.studio==='Moodboard'){const b=getBoard(it.id);const cols=(b?.items||[]).flatMap(i=>i.type==='color'?[i.data.hex]:i.type==='palette'?(i.data.colors||[]).map((c:any)=>c.hex):[]).slice(0,6);
  if(mbCover)return <img src={mbCover} alt={'Cover of '+it.title}/>;if(cols.length)return <div className="pj-sw" role="img" aria-label={'Palette of '+it.title}>{cols.map((c:string,i:number)=><i key={i} style={{background:c}}/>)}</div>}
 return v?<>{v}</>:<div className="pj-ph" aria-hidden="true"><Icon n={it.studio==='Image'?'gallery':'grid'} s={26}/><span>{it.studio}</span></div>}
