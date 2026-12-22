import {useState} from 'react';
import type {Open} from '../../lib/lessons3';
import {resolveOpen} from '../../lib/lessonsOpen';
import {toast} from '../../lib/feedback';
/** Opens a studio on exactly what the label says. The project is made first, so the studio's own start page never gets in the way. */
export default function StudioButton({open,from,onOpen,cls='lx-go'}:{open:Open;from:{to:string;label:string};onOpen?:()=>void;cls?:string}){
 const[busy,setBusy]=useState(false);
 const go=async()=>{if(busy)return;setBusy(true);try{const to=await resolveOpen(open,from);onOpen?.();location.hash='#'+to}catch{toast({msg:'We couldn’t open the studio. This browser may be out of space, or it blocks saving. Nothing was changed.',kind:'error'});setBusy(false)}};
 if(open.studio==='page')return <a className={cls} href={'#'+open.to} onClick={onOpen}>{open.label} →</a>;
 return <button type="button" className={cls} onClick={go} aria-busy={busy} title={open.note}>{busy?'Opening…':open.label+' →'}</button>}
