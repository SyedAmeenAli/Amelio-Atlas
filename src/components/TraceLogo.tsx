// Logo preview and quality checks for logo projects. Guidance only: it never certifies a logo as legally unique or safe.
import {useEffect,useMemo,useState} from 'react';
import {Layer,Obj,Project,Role,boxOf} from '../lib/trace';
import {buildSvg,monoObj} from '../lib/traceSvg';
import {ratio} from '../lib/colour';

export type Variant='full'|'symbol'|'wordmark'|'black'|'white';
export const VARIANTS:[Variant,string][]=[['full','As drawn'],['symbol','Symbol only'],['wordmark','Wordmark only'],['black','Black'],['white','White']];

/** Which layers a variant includes. Layers are chosen by role; a layer with no role belongs to the full mark only. */
export function variantLayers(p:Project,v:Variant):string[]{
 const vec=p.layers.filter(l=>l.type==='vector'&&l.visible);
 const roleOf=(l:Layer)=>l.role;
 if(v==='symbol')return vec.filter(l=>roleOf(l)==='symbol').map(l=>l.id);
 if(v==='wordmark')return vec.filter(l=>roleOf(l)==='wordmark'||roleOf(l)==='tagline').map(l=>l.id);
 return vec.map(l=>l.id)}
export const variantMono=(v:Variant):'black'|'white'|undefined=>v==='black'?'black':v==='white'?'white':undefined;

export function useVariantSvg(p:Project,v:Variant,crop=true){
 const[u,setU]=useState('');const[n,setN]=useState(0);
 const ids=variantLayers(p,v);
 useEffect(()=>{let dead=false;const t=setTimeout(async()=>{if(!ids.length||!p.objs.some(o=>ids.includes(o.layer))){if(!dead){setU('');setN(0)}return}
  try{const r=await buildSvg(p,{layers:ids,crop,mono:variantMono(v)});if(!dead){setU('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(r.svg));setN(r.w/r.h)}}catch{if(!dead)setU('')}},250);return()=>{dead=true;clearTimeout(t)}},[p.updated,p.layers.length,v,ids.join(),crop]);
 return{url:u,aspect:n}}

const BG:[string,string,string][]=[['paper','Paper','#F8F0E7'],['dark','Dark','#171513'],['grey','Grey','#8d8880'],['brand','Orange','#F04E18'],['check','Checker','']];

type Check={ok:boolean;text:string};
/** Rule-of-thumb checks on the real objects. Each message states what was measured. */
export function qualityChecks(p:Project,v:Variant,bg:string):Check[]{
 const ids=variantLayers(p,v);const objs=p.objs.filter(o=>ids.includes(o.layer));if(!objs.length)return[];
 const bs=objs.map(boxOf);const W=Math.max(1,Math.max(...bs.map(b=>b.cx+b.w/2))-Math.min(...bs.map(b=>b.cx-b.w/2)));const H=Math.max(1,Math.max(...bs.map(b=>b.cy+b.h/2))-Math.min(...bs.map(b=>b.cy-b.h/2)));
 const small=48;const k=small/Math.max(W,H);const out:Check[]=[];
 const thin=objs.filter(o=>o.stroke!=='none'&&o.sw>0&&o.sw*k<1);
 out.push(thin.length?{ok:false,text:`${thin.length} stroke${thin.length>1?'s':''} would be under 1 px when the mark is ${small} px wide (thinnest ${Math.min(...thin.map(o=>o.sw)).toFixed(1)} units). Thicken them or drop them in the small version.`}:{ok:true,text:`Strokes stay at least 1 px when the mark is ${small} px wide.`});
 const tiny=objs.filter((o,i)=>Math.max(bs[i].w,bs[i].h)*k<2.5);
 out.push(tiny.length?{ok:false,text:`${tiny.length} element${tiny.length>1?'s are':' is'} smaller than 2.5 px at ${small} px wide and will vanish. Merge or remove fine detail for small use.`}:{ok:true,text:`No element is smaller than 2.5 px at ${small} px wide.`});
 const txt=objs.filter(o=>o.k==='text');
 const smallTxt=txt.filter(o=>o.fs*k<6);
 if(txt.length)out.push(smallTxt.length?{ok:false,text:`Text would be under 6 px tall at ${small} px wide (smallest ${Math.min(...smallTxt.map(o=>o.fs)).toFixed(0)} units). Consider a symbol-only version for small sizes.`}:{ok:true,text:`Text stays above 6 px at ${small} px wide.`});
 const tight=txt.filter(o=>o.ls<-.08*o.fs);
 if(txt.length)out.push(tight.length?{ok:false,text:`${tight.length} text object${tight.length>1?'s have':' has'} very tight letter spacing (below -8% of the font size). Check that letters do not touch.`}:{ok:true,text:'Letter spacing is not unusually tight.'});
 if(bg&&bg!=='check'){const cols=[...new Set(objs.flatMap(o=>[o.fill,o.stroke]).filter(c=>/^#[0-9a-f]{6}$/i.test(c)))];const worst=cols.map(c=>({c,r:ratio(c,bg)})).sort((a,b)=>a.r-b.r)[0];
  if(worst)out.push(worst.r<3?{ok:false,text:`${worst.c} has contrast ${worst.r.toFixed(1)}:1 on this background, below 3:1. Try the White or Black version, or a different colour.`}:{ok:true,text:`Lowest colour contrast on this background is ${worst.r.toFixed(1)}:1.`})}
 const colours=new Set(objs.flatMap(o=>[o.fill,o.stroke]).filter(c=>c&&c!=='none'));out.push({ok:colours.size<=4,text:colours.size<=4?`${colours.size} colour${colours.size===1?'':'s'} used.`:`${colours.size} colours used. Logos reproduce more reliably with four or fewer.`});
 return out}

export function LogoPreview({p}:{p:Project}){
 const[v,setV]=useState<Variant>('full');const[bgk,setBgk]=useState('paper');const[space,setSpace]=useState(false);
 const bg=BG.find(b=>b[0]===bgk)!;const{url,aspect}=useVariantSvg(p,v);
 const mono=variantMono(v);const filterFor=mono==='white'?'brightness(0) invert(1)':undefined;void filterFor;
 const checks=useMemo(()=>qualityChecks(p,v,bg[2]),[p.updated,v,bgk,p.layers.length]);
 const bgStyle=bg[2]?{background:bg[2]}:{background:'repeating-conic-gradient(#e4dfd6 0 25%,#fff 0 50%) 0 0/16px 16px'};
 const hasRoles=p.layers.some(l=>l.role==='symbol')&&p.layers.some(l=>l.role==='wordmark');
 const empty=!url;
 const img=(h:number,cls?:string)=><img className={cls} src={url} alt="" style={{height:h,maxWidth:'100%',width:aspect?undefined:'auto'}}/>;
 return <div>
  <p className="tv-hint">Test the mark away from the drawing canvas. These previews use your real vector layers; the reference image is never included.</p>
  <div className="tv-row" role="group" aria-label="Variant">{VARIANTS.map(([k,l])=><button key={k} className={'tv-chip'+(v===k?' on':'')} aria-pressed={v===k} onClick={()=>setV(k)}>{l}</button>)}</div>
  {(v==='symbol'||v==='wordmark')&&!hasRoles&&<p className="tv-warn">Set a role (Symbol or Wordmark) on your layers in the Layers tab. {v==='symbol'?'Symbol only':'Wordmark only'} shows only layers with that role.</p>}
  <div className="tv-row" role="group" aria-label="Preview background">{BG.map(([k,l])=><button key={k} className={'tv-chip'+(bgk===k?' on':'')} aria-pressed={bgk===k} onClick={()=>setBgk(k)}>{l}</button>)}<label className="tv-chk"><input type="checkbox" checked={space} onChange={e=>setSpace(e.target.checked)}/> Clear space</label></div>
  {empty?<p className="tv-hint">{p.objs.length?'Nothing to show for this variant. Check layer roles and visibility.':'Draw or start from a template first.'}</p>:<>
   <div className="tv-pv" style={{...bgStyle,minHeight:150}}><div style={space?{outline:'1px dashed #F04E18',outlineOffset:'-1px',padding:'14%'}:undefined}>{img(110)}</div>{space&&<small style={{color:'#F04E18'}}>clear space = 25% of height</small>}</div>
   <h4>Sizes</h4>
   <div className="tv-pv" style={{...bgStyle,minHeight:0,justifyItems:'start'}}><div className="tv-sizes">{[[96,'large'],[48,'medium'],[24,'small'],[16,'favicon 16']].map(([h,l])=><figure key={l as string}>{img(h as number)}<figcaption style={{color:bg[2]==='#171513'||bgk==='brand'?'#eee':'#555'}}>{l as string}</figcaption></figure>)}</div></div>
   <h4>Quality checks</h4>
   <ul className="tv-checks">{checks.map((c,i)=><li key={i} className={c.ok?'ok':'warn'}>{c.ok?'✓ ':'⚠ '}{c.text}</li>)}</ul>
   <p className="tv-hint">These are rules of thumb, not a certification. They do not check trademark availability, uniqueness or print suitability.</p>
   <h4>In context</h4>
   <p className="tv-hint">Simple preview surfaces drawn here, not real photographs or production proofs. Your artwork is not modified.</p>
   <div className="tv-pvgrid">
    <div className="tv-mock" style={{background:'#fbf7f0',border:'1px solid #bfb6aa'}}><img src={url} alt=""/><small style={{color:'#555'}}>business card</small></div>
    <div className="tv-mock" style={{background:'#171513'}}><img src={url} alt="" style={{filter:mono==='black'?'invert(1)':undefined}}/><small style={{color:'#bbb'}}>dark header</small></div>
    <div className="tv-mock" style={{background:'#f04e18'}}><div style={{width:'46%',aspectRatio:'1',borderRadius:'22%',background:'#fff',display:'grid',placeItems:'center'}}><img src={url} alt="" style={{maxWidth:'70%',maxHeight:'70%'}}/></div><small style={{color:'#fff'}}>app icon</small></div>
    <div className="tv-mock" style={{background:'#e9e1d6'}}><div style={{width:'44%',aspectRatio:'1',borderRadius:'50%',background:'#fff',display:'grid',placeItems:'center',border:'1px solid #bfb6aa'}}><img src={url} alt="" style={{maxWidth:'62%',maxHeight:'62%'}}/></div><small style={{color:'#555'}}>social avatar</small></div>
   </div></>}
 </div>}

export const roleLabel:Record<string,string>={'':'No role',symbol:'Symbol',wordmark:'Wordmark',tagline:'Tagline'};
export type {Role,Obj};
void monoObj;
