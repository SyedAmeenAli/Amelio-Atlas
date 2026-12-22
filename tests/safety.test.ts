import {beforeEach,describe,expect,it,vi} from 'vitest';
import {idbAll,idbGet,idbSet,idbUpdate} from '../src/lib/io';
import {makeAutosave,settled} from '../src/lib/autosave';
import {recStore} from '../src/lib/recStore';
const norm=(x:any)=>({kind:'blank',...x});
const store=(n:string)=>recStore<any>({pre:n+':',old:'old.'+n,list:'projects',norm});
const old=(n:string,projects:unknown[])=>localStorage.setItem('old.'+n,JSON.stringify({v:1,projects}));
beforeEach(()=>localStorage.clear());
describe('autosave',()=>{
 it('saves at once when flushed, and never leaves an older version on top',async()=>{
  let v=1;const got:number[]=[];const a=makeAutosave(async()=>{const x=v;await new Promise(r=>setTimeout(r,x===1?30:1));got.push(x)},5000);
  a.later();a.flush();v=2;a.later();await settled();expect(got).toEqual([1,2]);expect(a.pending()).toBe(false)});
 it('reports a failed save and can retry it',async()=>{
  let bad=true;let again:undefined|(()=>void);const save=vi.fn(async()=>{if(bad)throw new Error('full')});const a=makeAutosave(save,1,r=>{again=r});
  a.later();await settled();expect(again).toBeTypeOf('function');bad=false;again!();await settled();expect(save).toHaveBeenCalledTimes(2)});
});
describe('project lists',()=>{
 it('two saves at the same moment both survive',async()=>{
  await Promise.all([1,2,3,4].map(i=>idbUpdate<number[]>('idx',a=>[...(a||[]),i])));expect((await idbGet<number[]>('idx'))!.sort()).toEqual([1,2,3,4])});
});
describe('moving old projects',()=>{
 it('copies them, checks them and leaves the old entry untouched',async()=>{
  old('a',[{id:'p1',title:'Mark',objs:[{x:1}],created:1},{id:'p2',title:'Sign',created:2}]);const raw=localStorage.getItem('old.a');
  const s=store('a');await s.hydrate();
  expect(s.all().map(p=>p.title)).toEqual(['Sign','Mark']);expect(s.all()[1]).toEqual({kind:'blank',id:'p1',title:'Mark',objs:[{x:1}],created:1});
  expect(await idbAll('a:')).toHaveLength(2);expect(localStorage.getItem('old.a')).toBe(raw)});
 it('does not bring a deleted project back on the next visit',async()=>{
  old('b',[{id:'p1',title:'Keep'},{id:'p2',title:'Gone'}]);const s=store('b');await s.hydrate();s.set(s.all().filter(p=>p.id!=='p2'));await settled();
  const again=store('b');await again.hydrate();expect(again.all().map(p=>p.id)).toEqual(['p1'])});
 it('keeps both versions when the older app was used again afterwards',async()=>{
  old('c',[{id:'p1',title:'One',updated:1}]);const s=store('c');await s.hydrate();s.all()[0].title='New here';s.all()[0].updated=5;s.commit();await settled();
  old('c',[{id:'p1',title:'Old app',updated:9}]);const n=store('c');await n.hydrate();expect(n.all().map(p=>p.title).sort()).toEqual(['New here','Old app (from older version)'])});
 it('leaves damaged old data alone and does not call it moved',async()=>{
  localStorage.setItem('old.d','{broken');const s=store('d');await s.hydrate();expect(s.all()).toEqual([]);expect(localStorage.getItem('old.d')).toBe('{broken');expect(await idbGet('moved:old.d')).toBeUndefined()});
 it('one tab saving project A does not undo project B from another tab',async()=>{
  old('e',[{id:'A',title:'A'},{id:'B',title:'B'}]);const t1=store('e'),t2=store('e');await t1.hydrate();await t2.hydrate();
  t2.all().find(p=>p.id==='B').title='B edited';t2.commit();await settled();t1.all().find(p=>p.id==='A').title='A edited';t1.commit();await settled();
  expect((await idbAll<any>('e:')).map(([,p])=>p.title).sort()).toEqual(['A edited','B edited']);
  await t1.pull();expect(t1.all().map(p=>p.title).sort()).toEqual(['A edited','B edited'])});
});
describe('collections',()=>{
 it('moves the old entry and never drops a reference',async()=>{
  const c=await import('../src/lib/collections');localStorage.setItem('atlas.boards',JSON.stringify({Moodboard:[{id:'r1',title:'One'}]}));
  await c.hydrateCols();expect(c.getCols().Moodboard).toHaveLength(1);c.setCols(b=>({...b,New:[]}));await settled();
  expect((await idbGet<any>('collections')).boards).toEqual({Moodboard:[{id:'r1',title:'One'}],New:[]});expect(localStorage.getItem('atlas.boards')).toContain('r1')});
});
