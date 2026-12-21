import {useActive,themePal,variant,Active,ThemePal} from '../lib/activePalette';
import {pairResults} from '../lib/palette';
export const Strip=({a,mode}:{a:Active;mode:'light'|'dark'})=><span style={{display:'inline-flex',height:16,borderRadius:4,overflow:'hidden',border:'1px solid var(--bd)'}}>{variant(a,mode).map((c,i)=><span key={i} title={c} style={{width:14,background:c}}/>)}</span>;
/** Theme card section for the UI and website builders. */
export function ThemePalette({th,setTheme}:{th:{mode:'light'|'dark';acc:string;pal?:ThemePal};setTheme:(t:any,key?:string)=>void}){
 const a=useActive();
 if(!a)return <div className="note" data-palette-none>No active palette yet. Build one in the <a href="#/colour">Colour lab</a> and press "Use in other tools".</div>;
 const miss=pairResults(variant(a,th.mode)).filter(r=>!r.ok).length;
 return <div style={{display:'grid',gap:6,border:'1px solid var(--bd)',borderRadius:8,padding:8}} data-palette-apply><b style={{fontSize:13}}>Colour lab palette</b>
  <div className="row" style={{gap:8}}><Strip a={a} mode={th.mode}/><span className="note">{a.name} · {th.mode} variant{th.pal?(th.pal.name===a.name?' · applied':` · applied: ${th.pal.name}`):''}</span></div>
  <div className="row" style={{gap:6}}><button className="chip" onClick={()=>{const t=themePal(a,th.mode);setTheme({pal:t,acc:t.ac},'pal')}}>Apply palette to this theme</button><button className="chip" disabled={!th.pal} onClick={()=>setTheme({pal:undefined},'pal')}>Remove palette colours</button></div>
  <div className="note">{miss?`${miss} contrast target${miss>1?'s':''} missed in this palette (see the Colour lab).`:'All contrast targets met in this palette.'} Applying copies the colours into this project. Radius, spacing and fonts are unchanged.</div></div>}
/** A row of swatches from the active palette (light variant, plus dark if different tool wants it). */
export function Swatches({onPick,label='Palette'}:{onPick:(c:string)=>void;label?:string}){
 const a=useActive();if(!a)return null;
 return <div className="row" style={{gap:3,marginTop:4}} role="group" aria-label={label+' colours'}><span className="note">{label}:</span>{[...new Set([...a.light,...a.dark.slice(0,2)])].map(c=><button key={c} aria-label={'Use '+c} title={c} onClick={()=>onPick(c)} style={{width:18,height:18,borderRadius:'50%',border:'1px solid #0004',background:c,padding:0,cursor:'pointer'}}/>)}</div>}
