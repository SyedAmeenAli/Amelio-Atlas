import {A} from './data';
import {Block,Theme,Al,VPS,pageHtml,FONTFACE,comp,Props} from './uiKit';
import './siteKit';
import type {Cmp} from './uiProjects';
export const fontRec=(n:string)=>A.fonts.find(f=>f.name===n);
export const faces=(names:string[],url:(f:string)=>string=f=>'./fonts/'+f)=>[...new Set(names)].map(n=>{const f=fontRec(n);return f?FONTFACE(f.slug,f.files,f.variable,f.name,url):''}).join('');
/** Resolves a component instance to its main component plus variant and per-instance overrides. */
export const resBlock=(b:Block,cs:Cmp[]):Block=>{if(b.ci==null)return b;const m=cs.find(x=>x.id===b.ci);if(!m)return b;const v=m.vars.find(x=>x.id===b.cv);return{...b,c:m.c,p:{...m.p,...(v?.p||{}),...(b.ov||{})}}};
export const visible=(bs:Block[],cs:Cmp[])=>bs.filter(b=>!b.hide).map(b=>resBlock(b,cs));
export const htmlFor=(bs:Block[],cs:Cmp[],th:Theme,al?:Al,empty=false)=>pageHtml(visible(bs,cs),th,empty,faces([th.fh,th.fb]),{al});
/** The size a screen is drawn at. "custom" screens carry their own width and height. */
export const screenOf=(vp:string,cw?:number,ch?:number)=>{if(vp!=='custom')return VPS.find(v=>v.id===vp)||VPS[5];const w=cw||480,h=ch||800;return{id:'custom',name:`a ${w} × ${h} screen`,w,h,phone:w<=480}};
export const blockName=(b:Block)=>b.nm||(comp(b.c)?.name||b.c);
export const known=(c:string)=>!!comp(c);
export type {Props};
