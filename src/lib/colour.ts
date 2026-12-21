export const hex2rgb=(h:string):[number,number,number]=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255]};
const lin=(v:number)=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};
export const lum=(h:string)=>{const[r,g,b]=hex2rgb(h);return .2126*lin(r)+.7152*lin(g)+.0722*lin(b)};
export const ratio=(a:string,b:string)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
export const grade=(r:number,large=false)=>r>=7?'AAA':r>=4.5?'AA':r>=3?(large?'AA large':'AA large only'):'Fail';
export const rgb2hsl=([r,g,b]:number[])=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b);let h=0,s=0;const l=(M+m)/2;if(M!==m){const d=M-m;s=l>.5?d/(2-M-m):d/(M+m);h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[Math.round(h),Math.round(s*100),Math.round(l*100)]};
export const rgb2cmyk=([r,g,b]:number[])=>{const k=1-Math.max(r,g,b)/255;if(k===1)return[0,0,0,100];return[(1-r/255-k)/(1-k),(1-g/255-k)/(1-k),(1-b/255-k)/(1-k),k].map(x=>Math.round(x*100))};
