// Minimal, dependency-free ZIP (store) and PDF (JPEG pages) writers + font/image helpers.
import {A,FontRec} from './data';
import {b64} from './io';
const T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
export const crc32=(u:Uint8Array)=>{let c=0xffffffff;for(let i=0;i<u.length;i++)c=T[(c^u[i])&255]^(c>>>8);return(c^0xffffffff)>>>0};
const enc=new TextEncoder();
/** Blobs are allowed too (pass their crc), so a large backup never has to sit in memory twice. */
export function zip(files:{name:string;data:Uint8Array|Blob;crc?:number}[]):Blob{
 const parts:BlobPart[]=[];const cen:Uint8Array[]=[];let off=0;const date=((2026-1980)<<9)|(1<<5)|1;
 for(const f of files){const nm=enc.encode(f.name);const size='size' in f.data?f.data.size:f.data.length;const crc=f.crc??crc32(f.data as Uint8Array);
  const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);lh.setUint16(10,0,true);lh.setUint16(12,date,true);lh.setUint32(14,crc,true);lh.setUint32(18,size,true);lh.setUint32(22,size,true);lh.setUint16(26,nm.length,true);lh.setUint16(28,0,true);
  parts.push(lh.buffer,nm,f.data as BlobPart);
  const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);ch.setUint16(12,0,true);ch.setUint16(14,date,true);ch.setUint32(16,crc,true);ch.setUint32(20,size,true);ch.setUint32(24,size,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,off,true);
  const row=new Uint8Array(46+nm.length);row.set(new Uint8Array(ch.buffer),0);row.set(nm,46);cen.push(row);off+=30+nm.length+size}
 let cs=0;cen.forEach(c=>{parts.push(c as BlobPart);cs+=c.length});
 const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);parts.push(e.buffer);
 return new Blob(parts,{type:'application/zip'})}
/** Reads a ZIP. Each file is only unpacked, and checked against its checksum, when asked for. */
export async function unzip(b:Blob):Promise<Map<string,()=>Promise<Uint8Array>>>{
 const view=async(a:number,z:number)=>new DataView(await b.slice(a,z).arrayBuffer());const bad=()=>new Error('This file is damaged or incomplete.');
 const from=Math.max(0,b.size-65557);const end=await view(from,b.size);let e=end.byteLength-22;while(e>=0&&end.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw bad();
 const n=end.getUint16(e+10,true),cs=end.getUint32(e+12,true),co=end.getUint32(e+16,true);if(co+cs>b.size)throw bad();
 const c=await view(co,co+cs);const out=new Map<string,()=>Promise<Uint8Array>>();let p=0;
 for(let i=0;i<n;i++){if(p+46>c.byteLength||c.getUint32(p,true)!==0x02014b50)throw bad();
  const how=c.getUint16(p+10,true),crc=c.getUint32(p+16,true),size=c.getUint32(p+20,true),nl=c.getUint16(p+28,true),skip=c.getUint16(p+30,true)+c.getUint16(p+32,true),at=c.getUint32(p+42,true);
  const name=new TextDecoder().decode(new Uint8Array(c.buffer,p+46,nl));p+=46+nl+skip;
  out.set(name,async()=>{const h=await view(at,at+30);const s=at+30+h.getUint16(26,true)+h.getUint16(28,true);let part=b.slice(s,s+size);
   if(how===8)part=await new Response(part.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();else if(how!==0)throw bad();
   const u=new Uint8Array(await part.arrayBuffer());if(crc32(u)!==crc)throw bad();return u})}
 return out}
export type PdfPage={jpg:Uint8Array;wPx:number;hPx:number;wPt:number;hPt:number;trim?:[number,number,number,number];bleed?:[number,number,number,number]};
export function pdf(pages:PdfPage[]):Blob{
 const chunks:Uint8Array[]=[];const offs:number[]=[];let len=0;const push=(u:Uint8Array)=>{chunks.push(u);len+=u.length};const txt=(s:string)=>push(enc.encode(s));
 const N=2+pages.length*3;txt('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
 const obj=(i:number,body:string,stream?:Uint8Array)=>{offs[i]=len;txt(`${i} 0 obj\n${body}`);if(stream){txt('\nstream\n');push(stream);txt('\nendstream')}txt('\nendobj\n')};
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`);
 pages.forEach((p,i)=>{const pg=3+i*3,ct=pg+1,im=pg+2;const w=p.wPt.toFixed(2),h=p.hPt.toFixed(2);
  obj(pg,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}]${p.trim?` /TrimBox [${p.trim.map(v=>v.toFixed(2)).join(' ')}]`:''}${p.bleed?` /BleedBox [${p.bleed.map(v=>v.toFixed(2)).join(' ')}]`:''} /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`);
  const c=enc.encode(`q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`);obj(ct,`<< /Length ${c.length} >>`,c);
  obj(im,`<< /Type /XObject /Subtype /Image /Width ${p.wPx} /Height ${p.hPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>`,p.jpg)});
 const xr=len;txt(`xref\n0 ${N+1}\n0000000000 65535 f \n`);for(let i=1;i<=N;i++)txt(String(offs[i]).padStart(10,'0')+' 00000 n \n');
 txt(`trailer\n<< /Size ${N+1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`);
 return new Blob(chunks as BlobPart[],{type:'application/pdf'})}
// fonts
const loaded=new Map<string,Promise<void>>();
export const fontRec=(slug:string)=>A.fonts.find(f=>f.slug===slug);
export const pickW=(f:FontRec|undefined,w:number)=>{if(!f)return w;if(f.variable)return Math.min(900,Math.max(100,w));const ws=f.weights.map(Number);return ws.reduce((a,b)=>Math.abs(b-w)<Math.abs(a-w)?b:a)};
export function loadFont(slug:string):Promise<void>{const f=fontRec(slug);if(!f)return Promise.resolve();if(!loaded.has(slug))loaded.set(slug,(async()=>{for(const file of f.files){const w=f.variable?'100 900':file.match(/-(\d+)-normal/)?.[1]||'400';try{const ff=new FontFace(f.name,`url(./fonts/${file})`,{weight:w});await ff.load();document.fonts.add(ff)}catch{}}})());return loaded.get(slug)!}
const css64=new Map<string,string>();
export async function embedCss(slugs:string[]){let css='';for(const s of slugs){const f=fontRec(s);if(!f)continue;if(!css64.has(s)){let c='';for(const file of f.files){const w=f.variable?'100 900':file.match(/-(\d+)-normal/)?.[1]||'400';c+=`@font-face{font-family:'${f.name}';font-weight:${w};src:url(data:font/woff2;base64,${await b64('./fonts/'+file)}) format('woff2')}`}css64.set(s,c)}css+=css64.get(s)}return css}
export const toDataUrl=async(src:string)=>{if(src.startsWith('data:'))return src;const b=await (await fetch(src)).blob();return await new Promise<string>((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result as string);r.onerror=rej;r.readAsDataURL(b)})};
export async function rasterize(svg:string,w:number,h:number,type:string,q:number):Promise<Blob>{
 const img=new Image();img.decoding='sync';const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await new Promise((res,rej)=>{img.onload=()=>res(0);img.onerror=()=>rej(new Error('The browser could not render the SVG (too large or a bad image?)'));img.src=url});
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d')!;x.drawImage(img,0,0,w,h);
 const b:Blob|null=await new Promise(r=>c.toBlob(r,type,q));if(!b)throw new Error('Canvas export failed (size limit?)');return b}
