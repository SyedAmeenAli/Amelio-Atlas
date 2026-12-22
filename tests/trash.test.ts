import {beforeEach,describe,expect,it,vi} from 'vitest';
import {idbGet,idbSet} from '../src/lib/io';
const DAY=864e5;
beforeEach(()=>vi.resetModules());
describe('Trash',()=>{
 it('removes entries older than 30 days and keeps newer ones',async()=>{
  const now=Date.now();
  await idbSet('atlas-trash',[{id:'old',scope:'project',kind:'Shape',title:'old',deletedAt:now-31*DAY,payload:{}},{id:'new',scope:'project',kind:'Shape',title:'new',deletedAt:now-29*DAY,payload:{}}]);
  const T=await import('../src/lib/trash');
  expect((await T.listTrash()).map(x=>x.id)).toEqual(['new']);
  expect((await idbGet<any[]>('atlas-trash'))!.map(x=>x.id)).toEqual(['new']);
 });
 it('takes an entry out once, and can put it back',async()=>{
  await idbSet('atlas-trash',[]);const T=await import('../src/lib/trash');
  const t=await T.addTrash({scope:'saved',kind:'Palette',title:'p',payload:1});
  expect((await T.takeTrash(t.id))?.title).toBe('p');
  expect(await T.takeTrash(t.id)).toBeUndefined();
  await T.putBack(t);expect((await T.listTrash('saved')).length).toBe(1);
  await T.emptyTrash('saved');expect((await T.listTrash()).length).toBe(0);
 });
});
