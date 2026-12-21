import {A,setStore,thumb} from '../lib/data';import {useStore} from '../lib/useStore';
export default function Saved(){const s=useStore();
 const exp=()=>{const b=new Blob([JSON.stringify(s,null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='amelio-atlas-saved.json';a.click()};
 const imp=(e:React.ChangeEvent<HTMLInputElement>)=>{const f=e.target.files?.[0];if(!f)return;f.text().then(t=>{try{setStore(JSON.parse(t))}catch{alert('Not a valid Atlas JSON file')}})};
 return <div className="wrap"><div className="kicker">Saved</div><h1 className="h-page">Your bookmarks</h1><p className="lead">Stored in this browser only (localStorage). Export a JSON file to move it elsewhere.</p>
  <div className="row" style={{margin:'14px 0'}}><button className="btn" onClick={exp}>Export JSON</button><label className="btn ghost">Import JSON<input type="file" accept="application/json" hidden onChange={imp}/></label></div>
  <h3>Pages ({s.bookmarks.length})</h3>{!s.bookmarks.length&&<p className="note">Nothing yet. Use ☆ Bookmark in the Book viewer.</p>}
  <div className="pgrid" style={{margin:'10px 0 24px'}}>{s.bookmarks.map(n=><a key={n} className="pcard" href={`#/book/${n}`}><img src={thumb(n)} alt={`PDF page ${n}`} loading="lazy"/><b>PDF page {n}</b></a>)}</div>
  <h3>Resources ({s.resBookmarks.length})</h3><ul>{s.resBookmarks.map(id=>{const r=A.resources.find(x=>x.id===id);return r&&<li key={id}><a href={r.url} target="_blank" rel="noreferrer noopener">{r.name}</a> <span className="note">{r.type}</span></li>})}</ul>
  <h3>Palettes ({s.palettes.length})</h3><div className="row">{s.palettes.map((p,i)=><div key={i} className="card"><b>{p.name}</b><div className="row">{p.colors.map(c=><span key={c} className="swatch" style={{background:c,width:46,height:46}}/>)}</div></div>)}</div>
  <h3 style={{marginTop:20}}>Font pairings ({s.pairs.length})</h3><ul>{s.pairs.map((p,i)=><li key={i}>{p.h} / {p.b}</li>)}</ul></div>}
