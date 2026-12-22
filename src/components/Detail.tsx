// One switch, in the same place in every editor. Simple hides controls; it never removes them and never changes the work.
import {keep} from '../lib/ls';
export type Level='simple'|'advanced';
export default function Detail({v,set,id,more}:{v:Level;set:(l:Level)=>void;id:'poster'|'ui'|'shape';more:string}){const go=(l:Level)=>{if(l===v)return;set(l);keep('atlas.mode.'+id,l)};
 return <div className="tv-seg" role="group" aria-label="How much to show"><button type="button" aria-pressed={v==='simple'} title="Only what you need most of the time" onClick={()=>go('simple')}>Simple</button><button type="button" aria-pressed={v==='advanced'} title={'Also shows '+more+'. Your work does not change.'} onClick={()=>go('advanced')}>Advanced</button></div>}
