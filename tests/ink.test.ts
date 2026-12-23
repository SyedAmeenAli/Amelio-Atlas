import {describe,expect,it} from 'vitest';
import {makeInk} from '../src/lib/ink';
/** Share of the screen that is wet, measured from the outlines themselves (even-odd). */
const wet=(d:string)=>{if(!d)return 0;let a=0;for(const m of d.split('Z').filter(Boolean)){const n=(m.match(/-?\d+(\.\d+)?/g)||[]).map(Number);const p:number[][]=[[n[0],n[1]]];for(let i=2;i+3<n.length;i+=4)p.push([n[i],n[i+1]],[n[i+2],n[i+3]]);let s=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];s+=q[0]*r[1]-r[0]*q[1]});a+=s/2}return Math.abs(a)};
describe('ink for the light and dark switch',()=>{
 for(const[W,H,x,y,name]of[[1440,900,1308,38,'desktop, top right'],[1440,900,40,816,'desktop, side bar'],[390,844,305,86,'phone'],[2560,1440,1280,700,'large screen, middle']]as[number,number,number,number,string][])it('starts dry at the button, only grows, and ends by covering everything: '+name,()=>{
  for(const seed of [2.4,7.2,19.2]){const f=makeInk(W,H,x,y,seed);expect(f(0)).toBe('');expect(f(1)).toBe(`M0 0H${W}V${H}H0Z`);
   const s=[.05,.2,.4,.6,.8,.97].map(k=>wet(f(k))/(W*H));expect(s[0]).toBeGreaterThan(0);expect(s[0]).toBeLessThan(.08);for(let i=1;i<s.length;i++)expect(s[i]).toBeGreaterThanOrEqual(s[i-1]-.002);expect(s[2]).toBeLessThan(.97);expect(s[5],'nearly done at 97%').toBeGreaterThan(.985)}});
 it('gives a different spill each time, and only clean numbers',()=>{const a=makeInk(1200,800,1100,40,2.4)(.4),b=makeInk(1200,800,1100,40,4.8)(.4);expect(a).not.toBe(b);expect(a).not.toMatch(/NaN|Infinity|e-/)});
});
