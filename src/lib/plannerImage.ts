// Pictures in notes. Large ones are made smaller before they are stored, so a plan stays quick to save.
import {Plan} from './planner';
export const IMG_TYPES=['image/png','image/jpeg','image/webp','image/gif','image/avif','image/svg+xml'];
const MB=1048576,EDGE=2000;export const ONE_MAX=6*MB,ALL_MAX=60*MB;
export const weight=(p:Plan)=>Object.values(p.images).reduce((n,b)=>n+b.size,0);
/** Returns a picture that fits, or throws a sentence that can be shown as it is. */
export async function fitImage(f:Blob,used:number):Promise<Blob>{
 if(!IMG_TYPES.includes(f.type))throw new Error('That file is not a picture this browser can show. Use PNG, JPG, WebP, GIF or SVG.');
 if(f.size>40*MB)throw new Error('That picture is larger than 40 MB. Make it smaller first.');
 let out:Blob=f instanceof File?f.slice(0,f.size,f.type):f;
 if(f.type!=='image/svg+xml'){let bmp:ImageBitmap;try{bmp=await createImageBitmap(f)}catch{throw new Error('That picture could not be opened. The file may be damaged.')}
  const k=Math.min(1,EDGE/Math.max(bmp.width,bmp.height));
  if(f.type!=='image/gif'&&(k<1||f.size>1.5*MB)){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(bmp.width*k));c.height=Math.max(1,Math.round(bmp.height*k));c.getContext('2d')!.drawImage(bmp,0,0,c.width,c.height);const b=await new Promise<Blob|null>(r=>c.toBlob(r,'image/webp',.88));if(b&&b.size<f.size)out=b}
  bmp.close()}
 if(out.size>ONE_MAX)throw new Error('That picture is still larger than 6 MB after making it smaller. Use a lighter file.');
 if(used+out.size>ALL_MAX)throw new Error('This plan already holds 60 MB of pictures. Remove some, or start a second plan.');
 return out}
