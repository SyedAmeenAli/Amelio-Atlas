import {useEffect,useState} from 'react';
import {idbGet,idbDel} from '../lib/io';
import Icon from '../components/Icons';
// My Projects: lists what each studio has auto-saved in this browser (IndexedDB). Sizes are measured, not estimated.
const KEYS:[string,string,string,string][]=[['logo-project','Logo Studio','/logo','logo'],['image-project','Image Studio','/image','image'],['uikit-project','UI / UX Studio','/uibuilder','ui'],['site-project','Website Studio','/website','website'],['poster-project','Poster Studio','/poster','poster'],['board-project','Whiteboard','/board','plus'],['shape-project','Shape Lab','/shape','gallery'],['client-deck','Client Mode deck','/client','client']];
const bytes=(v:any):number=>{try{if(v instanceof Blob)return v.size;if(typeof v==='string')return v.length;return JSON.stringify(v,(_,x)=>x instanceof Blob?'#'.repeat(Math.min(x.size,2e6)):x)?.length||0}catch{return 0}};
const fmt=(n:number)=>n>1e6?(n/1e6).toFixed(1)+' MB':n>1e3?Math.round(n/1e3)+' KB':n+' B';
export default function Projects(){
 const[rows,setRows]=useState<{k:string;n:number}[]|null>(null);const[ask,setAsk]=useState('');const[msg,setMsg]=useState('');
 const load=()=>Promise.all(KEYS.map(async([k])=>{const v=await idbGet<any>(k).catch(()=>undefined);return{k,n:v==null?-1:bytes(v)}})).then(r=>setRows(r.filter(x=>x.n>=0)));
 useEffect(()=>{load()},[]);
 const del=async(k:string)=>{await idbDel(k);setAsk('');setMsg('Deleted. This cannot be undone.');load()};
 const info=(k:string)=>KEYS.find(x=>x[0]===k)!;
 return <div className="wrap">
  <div className="kicker">Projects</div><h1 className="h-page">My <em>Projects.</em></h1>
  <p className="lead">Each studio saves your work automatically in this browser. Nothing is uploaded. Open a project to carry on, or remove it here.</p>
  <p className="note" role="status">{msg}</p>
  {rows===null&&<p className="note">Reading saved work…</p>}
  {rows&&!rows.length&&<div className="card" style={{maxWidth:560}}><b>No saved projects yet.</b><p className="note">Start in any studio; your work appears here after the first autosave.</p><div className="row"><a className="btn" href="#/create">Choose a studio</a></div></div>}
  {rows&&rows.length>0&&<div className="hubgrid">{rows.map(r=>{const[,name,to,ic]=info(r.k);return <div key={r.k} className="hubcard" style={{cursor:'default'}}><Icon n={ic} s={26}/><h3>{name}</h3><p>Saved in this browser · {fmt(r.n)}</p>
   <div className="row" style={{marginTop:'auto'}}><a className="btn" href={'#'+to}>Open</a>
    {ask===r.k?<><button className="chip" onClick={()=>del(r.k)} style={{borderColor:'var(--terra)',color:'var(--terra)'}}>Yes, delete</button><button className="chip" onClick={()=>setAsk('')}>Cancel</button></>:<button className="chip" onClick={()=>{setAsk(r.k);setMsg('')}} aria-label={'Delete '+name+' project'}>Delete…</button>}</div>
   {ask===r.k&&<p className="note" style={{margin:'6px 0 0'}}>Delete the saved {name} project? There is no undo.</p>}</div>})}</div>}
  <h2 style={{margin:'36px 0 10px'}}>Also saved</h2>
  <div className="row"><a className="chip" href="#/saved">Bookmarks, palettes, pairings</a><a className="chip" href="#/collections">Collections</a></div>
 </div>}
