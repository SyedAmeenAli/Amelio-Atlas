// Adjustment layers: a stackable item that re-grades everything beneath it (photo, painting and the layers below it in the stack),
// with its own opacity and mask, and never changes the pixels underneath.
import type {Sel} from './selection';
import {applyTone,unsharp,toneOn} from './tone';
import {clarity,dehaze} from './denoise';
import {buildLut,Curves} from './curves';
export type AdjS={bri:number;con:number;sat:number;hue:number;gray:number;sepia:number;ex:number;hl:number;sh:number;wh:number;bk:number;tmp:number;tnt:number;vib:number;shp:number;shr:number;sht:number;cla:number;dhz:number;lb:number;lw:number;lg:number;lob:number;low:number;cur:Curves};
export const ADJ0:AdjS={bri:100,con:100,sat:100,hue:0,gray:0,sepia:0,ex:0,hl:0,sh:0,wh:0,bk:0,tmp:0,tnt:0,vib:0,shp:0,shr:1,sht:0,cla:0,dhz:0,lb:0,lw:255,lg:1,lob:0,low:255,cur:{}};
export const ADJ_PRESETS:[string,Partial<AdjS>][]=[['Brightness & contrast',{bri:110,con:115}],['Black & white',{gray:100,con:110}],['Warm tone',{tmp:35,vib:15}],['Cool tone',{tmp:-35}],['Faded film',{con:85,bri:108,bk:40}],['Punchy colour',{con:120,sat:125,cla:30}],['Blank (set your own)',{}]];
export const adjActive=(a:AdjS)=>JSON.stringify({...a,cur:Object.keys(a.cur||{}).length})!==JSON.stringify({...ADJ0,cur:0});
export function applyAdj(c:HTMLCanvasElement,a:AdjS){
 const W=c.width,H=c.height;const f:string[]=[];
 if(a.bri!==100)f.push(`brightness(${a.bri}%)`);if(a.con!==100)f.push(`contrast(${a.con}%)`);if(a.sat!==100)f.push(`saturate(${a.sat}%)`);if(a.hue)f.push(`hue-rotate(${a.hue}deg)`);if(a.gray)f.push(`grayscale(${a.gray}%)`);if(a.sepia)f.push(`sepia(${a.sepia}%)`);
 const g=c.getContext('2d')!;
 if(f.length){const t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d')!.drawImage(c,0,0);g.clearRect(0,0,W,H);g.filter=f.join(' ');g.drawImage(t,0,0);g.filter='none'}
 const lut=buildLut(a);const tone=toneOn(a);
 if(!(tone||lut||a.shp||a.cla||a.dhz))return;
 const id=g.getImageData(0,0,W,H);const d=id.data;
 if(tone)applyTone(d,a);
 if(lut)for(let i=0;i<d.length;i+=4){d[i]=lut[0][Math.min(255,Math.max(0,Math.round(d[i])))];d[i+1]=lut[1][Math.min(255,Math.max(0,Math.round(d[i+1])))];d[i+2]=lut[2][Math.min(255,Math.max(0,Math.round(d[i+2])))]}
 if(a.dhz)dehaze(d,W,H,a.dhz);if(a.cla)clarity(d,W,H,a.cla);if(a.shp)unsharp(d,W,H,a.shp,a.shr*W/1000,a.sht);
 g.putImageData(id,0,0)}
/** Re-grade a copy of what is already on `g` and blend it back with the layer's opacity and mask. */
export function drawAdj(g:CanvasRenderingContext2D,base:HTMLCanvasElement,adj:AdjS,op:number,mask:Sel|null,selFn:(s:Sel,W:number,H:number)=>HTMLCanvasElement){
 const W=base.width,H=base.height;const t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d')!.drawImage(base,0,0);applyAdj(t,adj);
 if(mask){const x=t.getContext('2d')!;x.globalCompositeOperation='destination-in';x.drawImage(selFn(mask,W,H),0,0)}
 g.save();g.globalAlpha=op/100;g.drawImage(t,0,0);g.restore()}
