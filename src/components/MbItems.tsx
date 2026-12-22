// How each moodboard item type is drawn on the canvas and in the Organise list. Pure display: all editing happens in the inspector or the add dialogs.
import React,{useEffect,useState} from 'react';
import {Cat,fam,loadForText,scriptsFor} from '../lib/fontcat';
import {Item,hslStr,inkOn,rgbStr,useAssetUrl} from '../lib/moodboard';

export function useFontFamily(d:any,weight?:number){
 const[ok,setOk]=useState(false);const c:Cat|undefined=d?.remote;const text=String(d?.text||'');const need=c?scriptsFor(text,c.subsets).join():'';
 useEffect(()=>{let on=true;setOk(false);if(c)loadForText(c,text,weight).then(r=>on&&setOk(r));return()=>{on=false}},[c?.id,weight,need]);// eslint-disable-line
 return c?(ok?`'${fam(c)}', ${c.category==='serif'||c.category==='slab-serif'?'serif':'sans-serif'}`:'inherit'):(d?.css||'inherit')}
export const fontOk=(d:any)=>!d?.remote||true;

const linkify=(t:string)=>t.split(/(https?:\/\/[^\s]+)/g).map((p,i)=>/^https?:\/\//.test(p)?<a key={i} href={p} target="_blank" rel="noreferrer noopener" onPointerDown={e=>e.stopPropagation()}>{p}</a>:p);
export function RichText({text}:{text:string}){
 const lines=text.split('\n');const out:React.ReactElement[]=[];let list:string[]=[];const flush=()=>{if(list.length){out.push(<ul key={'u'+out.length}>{list.map((l,i)=><li key={i}>{linkify(l)}</li>)}</ul>);list=[]}};
 lines.forEach((l,i)=>{const m=l.match(/^\s*[-•*]\s+(.*)$/);if(m)list.push(m[1]);else{flush();out.push(<p key={i}>{linkify(l)||'\u00a0'}</p>)}});flush();return <>{out}</>}

export const TEXT_BLOCKS:[string,string][]=[['heading','Heading'],['note','Body note'],['bullets','Bullet list'],['quote','Quote / reference'],['decision','Design decision'],['todo','To do'],['feedback','Client feedback'],['constraint','Constraint'],['question','Open question']];
export const blockLabel=(b:string)=>TEXT_BLOCKS.find(x=>x[0]===b)?.[1]||'Note';

function Img({d,alt}:{d:any;alt?:string}){
 const up=useAssetUrl(d.ref==='upload'?d.asset:undefined);const[bad,setBad]=useState(false);const src=d.ref==='upload'?up:(d.full||d.url||d.thumb);
 if(d.ref==='upload'&&!up)return <div className="mb-ph">Loading image…</div>;
 if(bad||!src)return <div className="mb-ph">Image could not be loaded.{d.source&&<a href={d.source} target="_blank" rel="noreferrer noopener" onPointerDown={e=>e.stopPropagation()}>Open source ↗</a>}</div>;
 return <img src={src} alt={alt||d.alt||''} draggable={false} onError={()=>setBad(true)} style={{objectFit:d.fit||'cover'}}/>}

/** For the canvas: redrawn only when the item's own content changes, so moving one item does not redraw the whole board. Items are edited in place, so what they show is passed separately. */
export const ItemStill=React.memo(function ItemStill({it}:{it:Item;data:unknown;title:string}){return <ItemView it={it}/>});
/** Blocks that explain themselves, so they carry no label. */
export const PLAIN=['heading','note','bullets','quote'];
export function ItemView({it,compact}:{it:Item;compact?:boolean}){
 const d=it.data;const t=it.type;const ff=useFontFamily(t==='font'?d:null,t==='font'?d.weight:undefined);
 if(t==='color')return <div className="mb-color"><div className="sw" style={{background:d.hex}}/><div className="meta"><b>{d.name||d.hex}</b>{it.h>215?<><code>{d.hex}</code><code>{rgbStr(d.hex)}</code><code>{hslStr(d.hex)}</code>{d.role&&<span className="mb-tag">{d.role}</span>}</>:<><code>{d.name?d.hex:rgbStr(d.hex)}</code><code>{d.role||(d.name?rgbStr(d.hex):hslStr(d.hex))}</code></>}</div></div>;
 if(t==='palette')return <div className="mb-palette"><b>{it.title||'Palette'}</b>{d.desc&&<p>{d.desc}</p>}<div className="bars">{d.colors.map((c:any,i:number)=><div key={i} style={{background:c.hex,color:inkOn(c.hex)}} title={c.name||c.hex}><span>{c.name||''}</span></div>)}</div><div className="hex">{d.colors.map((c:any,i:number)=><code key={i}>{c.hex}</code>)}</div></div>;
 if(t==='font')return <div className="mb-font" style={{background:d.bg,color:d.fg}}><div className="top"><b style={{fontFamily:'var(--font-display)'}}>{d.family}</b><span className="mb-tag">{d.role}</span></div>
  <div className="spec" style={{fontFamily:ff,fontSize:Math.min(d.size,compact?28:d.size),fontWeight:d.weight,letterSpacing:d.ls+'em',lineHeight:d.lh,textTransform:d.upper?'uppercase':'none',textAlign:d.align}}>{d.text}</div>
  <div className="lic">{d.license||'Licence not verified'}{d.source&&<> · <a href={d.source} target="_blank" rel="noreferrer noopener" onPointerDown={e=>e.stopPropagation()}>Source ↗</a></>}</div></div>;
 if(t==='image'&&d.quick)return <figure className="mb-img quick"><Img d={d} alt={it.title}/>{d.creator&&<figcaption><small>{d.by?<a href={d.by} target="_blank" rel="noreferrer noopener" onPointerDown={e=>e.stopPropagation()}>{d.creator}</a>:d.creator} · {d.kind||d.license}</small></figcaption>}</figure>;
 if(t==='image')return <figure className="mb-img"><Img d={d} alt={it.title}/>{(it.title||d.caption||d.layoutLabel)&&<figcaption>{d.use==='layout'&&d.layoutLabel&&<span className="mb-tag">{d.layoutLabel}</span>}<b>{it.title}</b>{d.caption&&<span>{d.caption}</span>}{d.creator&&<small>{d.creator}{d.license?' · '+d.license:''}</small>}</figcaption>}</figure>;
 if(t==='logo')return <figure className="mb-img logo" style={{background:d.dark?'#171513':'#fff'}}><Img d={{...d,ref:'upload',fit:'contain'}} alt={it.title}/><figcaption><span className="mb-tag">{d.variant}</span><b>{it.title}</b>{d.usage&&<span>{d.usage}</span>}</figcaption></figure>;
 if(t==='pattern')return <PatternView it={it}/>;
 if(t==='text')return <div className={'mb-text b-'+d.block}>{!PLAIN.includes(d.block)&&<span className="mb-tag">{blockLabel(d.block)}{d.status?' · '+d.status:''}</span>}{it.title&&d.block!=='heading'&&<b>{it.title}</b>}{d.block==='heading'?<h3>{d.content||it.title||'Heading'}</h3>:<RichText text={d.content||''}/>}{!d.content&&d.block!=='heading'&&<p className="mb-faint">Empty. Double-click to write.</p>}</div>;
 if(t==='link')return <div className="mb-link"><span className="mb-tag">{d.cat||'Reference'}</span><b>{it.title||d.domain}</b><a href={d.url} target="_blank" rel="noreferrer noopener" onPointerDown={e=>e.stopPropagation()}>{d.domain} ↗</a>{d.desc&&<p>{d.desc}</p>}{d.why&&<p><i>Why:</i> {d.why}</p>}{d.like&&<p><i>Like:</i> {d.like}</p>}{d.avoid&&<p><i>Avoid:</i> {d.avoid}</p>}<small>No page preview captured: this is a saved link.</small></div>;
 if(t==='file')return <div className="mb-file"><b>{d.name}</b><span>{(d.size/1024<1024?(d.size/1024).toFixed(0)+' KB':(d.size/1048576).toFixed(1)+' MB')} · {d.mime||'file'}</span></div>;
 if(t==='section')return <div className="mb-section"><div className="h"><b>{it.title||'Section'}</b></div>{d.desc&&!d.collapsed&&<p>{d.desc}</p>}</div>;
 if(t==='label')return <div className={'mb-label'+(d.line?' line':'')}>{d.line?<hr/>:null}<span>{d.text||it.title||'Label'}</span></div>;
 return null}
function PatternView({it}:{it:Item}){const d=it.data;const u=useAssetUrl(d.asset);return <figure className="mb-img"><div className="mb-pat" style={{backgroundImage:u?`url(${u})`:'none',backgroundSize:d.scale+'px'}}>{!u&&<div className="mb-ph">Loading…</div>}</div><figcaption><span className="mb-tag">Pattern · {d.scale}px</span><b>{it.title}</b>{d.use&&<span>{d.use}</span>}{d.source&&<small>{d.source}</small>}</figcaption></figure>}
