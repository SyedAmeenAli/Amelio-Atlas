// Turns a drawing on the page into a picture you can keep. Fonts are put inside the file, so it looks the same everywhere.
import {A} from './data';
import {embedCss,rasterize} from './pack';
import {addShelf} from './shelf';
import {download} from './io';
import {toast} from './feedback';
export const slugsIn=(txt:string)=>[...new Set([...txt.matchAll(/font-family="'([^']+)'/g)].map(m=>A.fonts.find(f=>f.name===m[1])?.slug).filter((s):s is string=>!!s))];
async function whole(el:SVGSVGElement){const n=el.cloneNode(true) as SVGSVGElement;const v=el.viewBox.baseVal;n.setAttribute('xmlns','http://www.w3.org/2000/svg');n.setAttribute('width',String(v.width));n.setAttribute('height',String(v.height));n.removeAttribute('class');n.removeAttribute('style');
 let s=new XMLSerializer().serializeToString(n);const css=await embedCss(slugsIn(s));if(css)s=s.replace(/^<svg[^>]*>/,m=>m+'<style>'+css+'</style>');return{s,w:v.width,h:v.height}}
export async function pngOf(el:SVGSVGElement,long=2000){const{s,w,h}=await whole(el);const k=long/Math.max(w,h);const W=Math.round(w*k),H=Math.round(h*k);return{blob:await rasterize(s,W,H,'image/png',1),w:W,h:H}}
const file=(n:string)=>n.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'amelio';
export async function savePng(el:SVGSVGElement|null,name:string){if(!el)return;try{const p=await pngOf(el);download(file(name)+'.png',p.blob,'image/png');toast(`Saved “${name}” as a picture`)}catch{toast({msg:'The picture could not be made. Please try again.',kind:'error'})}}
export async function toShelf(make:()=>Promise<{blob:Blob;w:number;h:number}>,name:string){try{const p=await make();const r=await addShelf({blob:p.blob,kind:'png',name,w:p.w,h:p.h});toast({msg:r.isNew?`“${name}” is on your shelf. Open it in any studio with “From my work”.`:`“${name}” was already on your shelf`,ms:6000})}catch(e){toast({msg:(e as Error).message||'It could not be added to the shelf.',kind:'error'})}}
/** Any picture file as a PNG, for the shelf. */
export async function pngFrom(url:string){const i=new Image();i.decoding='async';await new Promise<void>((ok,no)=>{i.onload=()=>ok();i.onerror=()=>no(new Error('This page could not be loaded.'));i.src=url});const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d')!.drawImage(i,0,0);const blob=await new Promise<Blob|null>(r=>c.toBlob(r,'image/png'));if(!blob)throw new Error('This page could not be copied.');return{blob,w:c.width,h:c.height,c}}
