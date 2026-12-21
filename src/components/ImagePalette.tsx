import {useEffect,useRef,useState} from 'react';
import {Swatch,cssVars,extractFrom,printCheck,rolesFrom} from '../lib/extract';
import {ratio} from '../lib/colour';
const SAMPLES:[string,string][]=[['type_blocks.jpg','Fabio Santaniello Bruun'],['p_shelf.jpg','Bruno Martins'],['u_I_door_1.jpg','Zeno']];
/** Palette from an image: k-means in OKLab on a small copy of the picture, entirely in the browser. */
export default function ImagePalette({onBase,onRoles}:{onBase:(h:string)=>void;onRoles:(p:string[])=>void}){
 const[img,setImg]=useState<HTMLImageElement|null>(null);const[src,setSrc]=useState('');const[credit,setCredit]=useState('');const[n,setN]=useState(6);const[sw,setSw]=useState(true);const[sb,setSb]=useState(false);
 const[res,setRes]=useState<Swatch[]>([]);const[msg,setMsg]=useState('');const[print,setPrint]=useState(true);const url=useRef('');
 const load=(u:string,c:string)=>{const i=new Image();i.onload=()=>{setImg(i);setSrc(u);setCredit(c);setMsg('')};i.onerror=()=>setMsg('That image could not be read. Try a JPG, PNG or WebP.');i.src=u};
 const onFile=(f?:File|null)=>{if(!f)return;if(!/^image\//.test(f.type)){setMsg('Choose an image file.');return}if(url.current)URL.revokeObjectURL(url.current);url.current=URL.createObjectURL(f);load(url.current,'')};
 useEffect(()=>()=>{if(url.current)URL.revokeObjectURL(url.current)},[]);
 useEffect(()=>{if(!img)return;try{const r=extractFrom(img,{count:n,skipWhite:sw,skipBlack:sb});setRes(r);if(!r.length)setMsg('Every pixel was skipped. Untick “Ignore white” or “Ignore black”.')}catch{setMsg('The image could not be sampled (the browser blocked reading its pixels).')}},[img,n,sw,sb]);
 const copy=async(t:string,w:string)=>{try{await navigator.clipboard.writeText(t);setMsg(w+' copied.')}catch{setMsg('Copy is blocked here; select the text instead.')}};
 const keep=(h:string)=>{try{const l=JSON.parse(localStorage.getItem('atlas.picked')||'[]');localStorage.setItem('atlas.picked',JSON.stringify([h,...l.filter((x:string)=>x!==h)].slice(0,16)));setMsg(h+' added to the Eyedropper list.')}catch{}};
 return <div className="card" style={{display:'grid',gap:10,marginTop:12}}>
  <b>Palette from an image</b>
  <p className="note" style={{margin:0}}>Choose a photo or artwork you have the right to use. It is read in this browser only and never uploaded. The colours are clustered in OKLab, so the result follows what you see, not raw pixel counts.</p>
  <div className="row" style={{gap:8,alignItems:'center'}}>
   <label className="btn ghost" style={{cursor:'pointer'}}>Choose image<input type="file" accept="image/*" style={{position:'absolute',opacity:0,width:1,height:1}} aria-label="Choose an image to extract colours from" onChange={e=>onFile(e.target.files?.[0])}/></label>
   <span className="note">or a bundled sample:</span>{SAMPLES.map(([f,c])=><button key={f} className="chip" onClick={()=>load('./samples/'+f,'Photo: '+c)}>{f.replace(/\.jpg$/,'')}</button>)}</div>
  {img&&<div className="grid g2" style={{alignItems:'start'}}>
   <div style={{display:'grid',gap:6}}><img src={src} alt="The image the palette is taken from" style={{width:'100%',maxHeight:280,objectFit:'contain',borderRadius:8,border:'1px solid var(--bd)',background:'var(--sf,#eee)'}}/>{credit&&<span className="note">{credit}</span>}
    <label className="f">Colours {n}<input type="range" min={3} max={10} value={n} onChange={e=>setN(+e.target.value)}/></label>
    <label className="row" style={{gap:6}}><input type="checkbox" checked={sw} onChange={e=>setSw(e.target.checked)}/>Ignore white and near-white</label>
    <label className="row" style={{gap:6}}><input type="checkbox" checked={sb} onChange={e=>setSb(e.target.checked)}/>Ignore black and near-black</label>
    <label className="row" style={{gap:6}}><input type="checkbox" checked={print} onChange={e=>setPrint(e.target.checked)}/>Show print check (CMYK)</label></div>
   <div style={{display:'grid',gap:6}}>
    <div style={{display:'flex',height:40,borderRadius:8,overflow:'hidden',border:'1px solid var(--bd)'}} aria-hidden>{res.map(s=><div key={s.hex} style={{flex:Math.max(s.share,.04),background:s.hex}} title={`${s.hex} ${(s.share*100).toFixed(1)}%`}/>)}</div>
    <div role="list" aria-label="Extracted colours" style={{display:'grid',gap:6}}>{res.map(s=>{const p=printCheck(s.hex);return <div key={s.hex} role="listitem" className="card" style={{padding:8,display:'grid',gap:4}}>
     <div className="row" style={{gap:8,alignItems:'center'}}><span aria-hidden style={{width:34,height:34,borderRadius:6,background:s.hex,border:'1px solid var(--bd)',flex:'none'}}/>
      <div style={{flex:1,minWidth:0}}><code>{s.hex}</code> {s.tag&&<span className="tag">{s.tag}</span>} <span className="note">{(s.share*100).toFixed(s.share<.1?1:0)}% of the sampled pixels</span>
       <div className="note" style={{margin:0}}>white {ratio(s.hex,'#FFFFFF').toFixed(1)}:1 · black {ratio(s.hex,'#000000').toFixed(1)}:1</div></div></div>
     {print&&<div className="note" style={{margin:0}}>CMYK≈{p.cmyk.join(' / ')} · {p.risk==='ok'?'should print close to the screen colour':p.risk==='check'?'near the edge of what coated CMYK holds: proof it':'very vivid: likely to print duller'}{p.risk!=='ok'&&<> · print-safer <code>{p.safe}</code> <span aria-hidden style={{display:'inline-block',width:12,height:12,background:p.safe,border:'1px solid var(--bd)',verticalAlign:'middle'}}/></>}</div>}
     <div className="row" style={{gap:6}}><button className="chip" onClick={()=>{onBase(s.hex);setMsg(s.hex+' set as the base colour. Press “Generate palette” to build from it.')}}>Use as base</button><button className="chip" onClick={()=>keep(s.hex)}>Eyedropper list</button><button className="chip" onClick={()=>copy(s.hex,s.hex)}>Copy</button>{print&&p.risk!=='ok'&&<button className="chip" onClick={()=>copy(p.safe,p.safe)}>Copy print-safer</button>}</div></div>})}</div>
    <div className="row" style={{gap:6}}><button className="btn" disabled={!res.length} onClick={()=>{onRoles(rolesFrom(res));setMsg('Roles filled from the image. Background, text and accents come from it; success, warning and danger stay standard. Undo restores the previous palette.')}}>Fill the ten roles from this image</button>
     <button className="btn ghost" disabled={!res.length} onClick={()=>copy(cssVars(res),'CSS variables')}>Copy CSS variables</button></div></div></div>}
  <div className="note" role="status" style={{margin:0,minHeight:16}}>{msg}</div></div>}
