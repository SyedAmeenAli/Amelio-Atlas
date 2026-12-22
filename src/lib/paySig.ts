import type {UPay} from './uiProjects';
/** A short text that changes when a UI / UX project changes. Blocks that did not change are not read again and pictures are compared by reference,
 *  so typing stays quick in a project with many screens and pictures. Keep one per open project. */
export function payCheck(){const seen=new WeakMap<object,string>(),pics=new Map<string,number>();
 const small=(_:string,v:unknown)=>{if(typeof v!=='string'||v.length<2000)return v;let n=pics.get(v);if(n==null)pics.set(v,n=pics.size);return'\u0001pic'+n};
 const one=(o:object)=>{let s=seen.get(o);if(s==null)seen.set(o,s=JSON.stringify(o,small));return s};
 return(p:UPay)=>JSON.stringify({...p,frames:0,comps:0})+p.frames.map(f=>JSON.stringify({...f,blocks:0})+f.blocks.map(one).join('')).join('|')+(p.comps||[]).map(one).join('')}
