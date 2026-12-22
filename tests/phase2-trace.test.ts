import {describe,expect,it} from 'vitest';
import {addReference,createProject,editable,getAssetBlob,layerAssets,mkObj,parseHex,parseNum,pruneAssets,transformObj,transformRef} from '../src/lib/trace';
import {idbSet} from '../src/lib/io';
import {scriptsFor} from '../src/lib/fontcat';

describe('typed colours and numbers',()=>{
 it('reads 6 and 3 digit colours, with or without #',()=>{
  expect(parseHex('#1A9c4f')).toBe('#1a9c4f');expect(parseHex(' f0a ')).toBe('#ff00aa');
  expect(parseHex('#abc',false)).toBeNull();for(const t of['','#','#12','#12345','zz','#gggggg','#1234567'])expect(parseHex(t)).toBeNull()});
 it('does not turn an empty or unfinished number into 0',()=>{
  for(const t of['','  ','-','abc'])expect(parseNum(t)).toBeNull();
  expect(parseNum('0',{above:0})).toBeNull();expect(parseNum('-4',{above:0})).toBeNull();expect(parseNum('0',{min:0})).toBe(0);expect(parseNum('-12.5')).toBe(-12.5)})});

describe('transform fields',()=>{
 const rect=()=>mkObj('l','rect',{x:500,y:300,w:427,h:213});
 it('keeps proportions, and leaves the other side alone when unlocked',()=>{
  const a=rect();transformObj(a,'w',300,true);expect(a.w).toBe(300);expect(a.h).toBeCloseTo(149.65,1);
  const b=rect();transformObj(b,'h',90,false);expect([b.w,b.h]).toEqual([427,90])});
 it('ignores sizes that would flatten a shape, path or reference',()=>{
  const n=(x:number,y:number)=>({x,y,ix:0,iy:0,ox:0,oy:0,smooth:false});
  const path=mkObj('l','path',{nodes:[n(0,0),n(100,0),n(100,50)] as any,closed:true});
  for(const v of[0,-5,NaN]){const a=rect(),before=JSON.stringify([a,path]);transformObj(a,'w',v,true);transformObj(a,'h',v,false);transformObj(path,'w',v,true);expect(JSON.stringify([a,path])).toBe(before)}
  const r:any={x:0,y:0,w:200,h:100,natW:200,natH:100};transformRef(r,'w',0);expect([r.w,r.h]).toEqual([200,100]);transformRef(r,'h',50);expect([r.w,r.h]).toEqual([100,50])});
 it('can rescue a shape an earlier version flattened',()=>{const a=mkObj('l','rect',{w:300,h:0});transformObj(a,'h',150,true);expect([a.w,a.h]).toEqual([300,150])})});

describe('locked layers',()=>{it('leaves out objects on locked or hidden layers, and unknown ids',()=>{
 const p=createProject({title:'x',kind:'logo'});const[s,w]=p.layers;const a=mkObj(s.id,'rect'),b=mkObj(w.id,'rect');p.objs.push(a,b);
 expect(editable(p,[a.id,b.id,'gone'])).toEqual([a,b]);s.locked=true;expect(editable(p,[a.id,b.id])).toEqual([b]);w.visible=false;expect(editable(p,[a.id,b.id])).toEqual([])})});

describe('replacing a reference',()=>{it('keeps the old image until the editor lets go of it',async()=>{
 const p=createProject({title:'r'});const f=(id:string)=>({asset:id,prev:undefined,natW:200,natH:100,mime:'image/png',size:3,title:id});
 for(const id of['old1','new1'])await idbSet('traceasset:'+id,{blob:new Blob(['abc']),name:id,type:'image/png',size:3});
 const l=addReference(p,f('old1'));const undo=JSON.stringify(p.layers);addReference(p,f('new1'),{},l.id);await new Promise(r=>setTimeout(r,30));
 expect(layerAssets(p.layers)).toEqual(['new1']);expect(await getAssetBlob('old1')).toBeTruthy();
 p.layers=JSON.parse(undo);await pruneAssets(['old1','new1']);
 expect(await getAssetBlob('old1')).toBeTruthy();expect(await getAssetBlob('new1')).toBeUndefined()})});

describe('script files for a specimen',()=>{it('asks only for scripts the text uses and the family has',()=>{
 const all=['arabic','devanagari','cyrillic','latin'];
 expect(scriptsFor('اردو ٹائپ',all)).toEqual(['arabic']);expect(scriptsFor('नमस्ते दुनिया 123',all)).toEqual(['devanagari']);
 expect(scriptsFor('Привет, नमस्ते',all)).toEqual(['devanagari','cyrillic']);
 expect(scriptsFor('Make it plainly. 0123',all)).toEqual([]);expect(scriptsFor('नमस्ते',['latin'])).toEqual([])})});
