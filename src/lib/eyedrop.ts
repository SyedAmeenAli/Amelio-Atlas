// Eyedropper helpers: the browser's native EyeDropper (screen picking, Chromium only) plus a fallback that
// samples what is drawn in the page: canvas pixels, SVG artwork (rendered to a canvas), images, then CSS colours.
export const nativeOk=()=>typeof (window as unknown as {EyeDropper?:unknown}).EyeDropper==='function';
export async function pickNative():Promise<string|null>{
 try{const ED=(window as unknown as {EyeDropper:new()=>{open:()=>Promise<{sRGBHex:string}>}}).EyeDropper;const r=await new ED().open();return r.sRGBHex.toUpperCase()}catch{return null}}
const h2=(n:number)=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0');
export const toHex=(r:number,g:number,b:number)=>('#'+h2(r)+h2(g)+h2(b)).toUpperCase();
export const isHex=(s:string)=>/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s.trim());
export const normHex=(s:string)=>{let t=s.trim().replace('#','');if(t.length===3)t=t.split('').map(c=>c+c).join('');return '#'+t.toUpperCase()};

function cssRgba(c:string):[number,number,number,number]|null{
 const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(/[,\s/]+/).filter(Boolean).map(parseFloat);if(p.length<3)return null;return[p[0],p[1],p[2],p.length>3?p[3]:1]}

function canvasPixel(c:HTMLCanvasElement,x:number,y:number):[number,number,number,number]|null{
 const r=c.getBoundingClientRect();if(!r.width||!r.height)return null;
 const px=Math.floor((x-r.left)*c.width/r.width),py=Math.floor((y-r.top)*c.height/r.height);if(px<0||py<0||px>=c.width||py>=c.height)return null;
 try{const d=c.getContext('2d',{willReadFrequently:true})?.getImageData(px,py,1,1).data;return d?[d[0],d[1],d[2],d[3]/255]:null}catch{return null}}

async function inlineHrefs(svg:SVGSVGElement){
 const out=svg.cloneNode(true) as SVGSVGElement;
 for(const im of Array.from(out.querySelectorAll('image'))){const h=im.getAttribute('href')||im.getAttributeNS('http://www.w3.org/1999/xlink','href')||'';
  if(h&&!h.startsWith('data:')){try{const b=await (await fetch(h)).blob();const u=await new Promise<string>((res,rej)=>{const f=new FileReader();f.onload=()=>res(String(f.result));f.onerror=rej;f.readAsDataURL(b)});im.setAttribute('href',u)}catch{/* leave it */}}}
 return out}

async function svgPixel(svg:SVGSVGElement,x:number,y:number):Promise<[number,number,number,number]|null>{
 const r=svg.getBoundingClientRect();if(r.width<2||r.height<2)return null;
 const clone=await inlineHrefs(svg);
 if(!clone.getAttribute('viewBox')){const w=svg.width.baseVal.value||r.width,h=svg.height.baseVal.value||r.height;clone.setAttribute('viewBox',`0 0 ${w} ${h}`)}
 // remove editing overlays so handles and outlines are not sampled
 clone.querySelectorAll('[data-eyedrop-skip],[data-handle],.handle,.sel-box').forEach(n=>n.remove());
 const W=Math.min(2000,Math.max(2,Math.round(r.width))),H=Math.min(2000,Math.max(2,Math.round(r.height)));
 clone.setAttribute('width',String(W));clone.setAttribute('height',String(H));if(!clone.getAttribute('xmlns'))clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
 const s=new XMLSerializer().serializeToString(clone);
 const img=new Image();await new Promise((res,rej)=>{img.onload=()=>res(0);img.onerror=rej;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)});
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true})!;g.drawImage(img,0,0,W,H);
 const px=Math.floor((x-r.left)*W/r.width),py=Math.floor((y-r.top)*H/r.height);if(px<0||py<0||px>=W||py>=H)return null;
 const d=g.getImageData(px,py,1,1).data;return[d[0],d[1],d[2],d[3]/255]}

function imgPixel(im:HTMLImageElement,x:number,y:number):[number,number,number,number]|null{
 const r=im.getBoundingClientRect();if(!im.naturalWidth||!r.width)return null;
 const cs=getComputedStyle(im);const fit=cs.objectFit;const nw=im.naturalWidth,nh=im.naturalHeight;let dw=r.width,dh=r.height,ox=0,oy=0;
 if(fit==='cover'||fit==='contain'){const k=fit==='cover'?Math.max(r.width/nw,r.height/nh):Math.min(r.width/nw,r.height/nh);dw=nw*k;dh=nh*k;ox=(r.width-dw)/2;oy=(r.height-dh)/2}
 const sx=(x-r.left-ox)*nw/dw,sy=(y-r.top-oy)*nh/dh;if(sx<0||sy<0||sx>=nw||sy>=nh)return null;
 try{const c=document.createElement('canvas');c.width=1;c.height=1;const g=c.getContext('2d',{willReadFrequently:true})!;g.drawImage(im,Math.floor(sx),Math.floor(sy),1,1,0,0,1,1);const d=g.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]}catch{return null}}

export type Sample={hex:string;source:string};
/** Samples the colour drawn at a screen point. Returns null when nothing sampleable is there. */
export async function sampleAt(x:number,y:number):Promise<Sample|null>{
 const els=document.elementsFromPoint(x,y).filter(e=>!e.closest('[data-eyedrop-ui]'));
 for(const e of els){
  if(e instanceof HTMLCanvasElement){const p=canvasPixel(e,x,y);if(p&&p[3]>0.5)return{hex:toHex(p[0],p[1],p[2]),source:'canvas pixel'}}
  else if(e instanceof HTMLImageElement){const p=imgPixel(e,x,y);if(p&&p[3]>0.5)return{hex:toHex(p[0],p[1],p[2]),source:'picture pixel'}}
  const svg=e instanceof SVGElement?e.ownerSVGElement||(e instanceof SVGSVGElement?e:null):null;
  if(svg){try{const p=await svgPixel(svg,x,y);if(p&&p[3]>0.5)return{hex:toHex(p[0],p[1],p[2]),source:'artwork pixel'}}catch(err){console.warn('eyedropper: artwork could not be sampled',err)}continue}
  if(e instanceof HTMLElement){const c=cssRgba(getComputedStyle(e).backgroundColor);if(c&&c[3]>=0.95)return{hex:toHex(c[0],c[1],c[2]),source:'page colour'}}
 }
 const c=cssRgba(getComputedStyle(document.body).backgroundColor);return c&&c[3]>0?{hex:toHex(c[0],c[1],c[2]),source:'page colour'}:null}
