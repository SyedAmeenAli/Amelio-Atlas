import {beforeEach,describe,expect,it} from 'vitest';
import {idbAll,idbBatch,idbGet,idbSet} from '../src/lib/io';
import {dropOldCopies,makeBackup,merge,oldCopies,openBackup} from '../src/lib/backup';
import {unzip,zip} from '../src/lib/pack';
import {listPosters,loadDoc} from '../src/lib/posterProjects';
const wipe=async()=>{await idbBatch([],(await idbAll()).map(([k])=>k));localStorage.clear()};
const poster=(t:string)=>({title:t,w:10,h:20,presetId:'x',pages:[{id:1,bg:'#fff',objs:[]}]});
const seed=async()=>{await idbSet('poster-proj:p1',poster('Gig'));await idbSet('poster-index',[{id:'p1',title:'Gig',fmt:'custom',presetId:'x',w:10,h:20,pages:1,updated:5,created:1}]);
 await idbSet('traceasset:a1',{name:'x.png',type:'image/png',size:3,blob:new Uint8Array([1,2,250])});await idbSet('trace-proj:t1',{id:'t1',title:'Mark',layers:[],objs:[],view:{x:0,y:0,k:1},updated:3});
 await idbSet('client-decks',{v:1,decks:[{id:'d1',name:'Deck',created:1,updated:1,deck:{entries:[]}}]});await idbSet('odd',{u:undefined,n:NaN,d:new Date(7),$:'x'});
 localStorage.setItem('atlas.v1',JSON.stringify({bookmarks:[1,2],palettes:[{name:'P',colors:['#fff']}]}));localStorage.setItem('atlas.keys',JSON.stringify({pexels:'SECRET'}))};
beforeEach(wipe);
describe('zip',()=>{it('reads back what it wrote and notices damage',async()=>{
 const b=zip([{name:'a.txt',data:new TextEncoder().encode('hello')},{name:'é/b',data:new Uint8Array([9,8])}]);const z=await unzip(b);
 expect(new TextDecoder().decode(await z.get('a.txt')!())).toBe('hello');expect([...await z.get('é/b')!()]).toEqual([9,8]);
 const u=new Uint8Array(await b.arrayBuffer());u[36]^=1;await expect((await unzip(new Blob([u]))).get('a.txt')!()).rejects.toThrow(/damaged/)})});
describe('backup and restore',()=>{
 it('brings everything back into an empty browser, without private keys',async()=>{
  await seed();const before=new Map(await idbAll<any>());const b=await makeBackup();expect(b.projects).toBe(2);
  expect(new TextDecoder().decode(await b.blob.arrayBuffer())).not.toContain('SECRET');
  await wipe();const o=await openBackup(b.blob);expect(await idbAll()).toHaveLength(0);expect(o.plan).toMatchObject({add:3,copy:0,saved:3});await o.apply();
  const after=new Map(await idbAll<any>());expect([...after.keys()].sort()).toEqual([...before.keys()].sort());for(const[k,v]of before)expect(after.get(k),k).toEqual(v);
  expect(JSON.parse(localStorage.getItem('atlas.v1')!).bookmarks).toEqual([1,2]);expect(localStorage.getItem('atlas.keys')).toBeNull()});
 it('never replaces a project that changed: the backup version becomes a copy, once',async()=>{
  await seed();const b=await makeBackup();await idbSet('poster-proj:p1',poster('Gig, newer'));
  const o=await openBackup(b.blob);expect(o.plan).toMatchObject({add:0,copy:1,skip:2});await o.apply();
  expect((await loadDoc('p1'))!.title).toBe('Gig, newer');const l=await listPosters();expect(l.map(p=>p.title).sort()).toEqual(['Gig','Gig (from backup)']);
  expect((await loadDoc(l.find(p=>p.id!=='p1')!.id))!.pages).toHaveLength(1);
  expect((await openBackup(b.blob)).plan).toMatchObject({add:0,copy:0,saved:0})});
 it('refuses other files and changes nothing',async()=>{
  await expect(openBackup(new Blob(['nope']))).rejects.toThrow(/could not be read/);await expect(openBackup(zip([{name:'x',data:new Uint8Array(1)}]))).rejects.toThrow(/not an AMELIO/);expect(await idbAll()).toHaveLength(0)});
 it('merge adds what is missing and keeps what is here',()=>{
  expect(merge({a:[{id:1,t:'mine'}],s:'mine'},{a:[{id:1,t:'theirs'},{id:2}],s:'theirs',n:1})).toEqual({a:[{id:1,t:'mine'},{id:2}],s:'mine',n:1})});
 it('mentions an older copy only when it holds something, and removes only that',async()=>{
  const {hydrateCols}=await import('../src/lib/collections');localStorage.setItem('atlas.boards','{"Moodboard":[]}');await hydrateCols();expect((await oldCopies()).keys).toEqual([]);
  localStorage.setItem('atlas.boards','{"Moodboard":[{"id":"r"}]}');localStorage.setItem('atlas.mb.v1','{"v":1,"boards":[{"id":"not moved"}]}');await hydrateCols();expect((await oldCopies()).keys).toEqual(['atlas.boards']);
  await dropOldCopies();expect(localStorage.getItem('atlas.boards')).toBeNull();expect(localStorage.getItem('atlas.mb.v1')).toContain('not moved');expect((await idbGet<any>('collections')).boards.Moodboard).toHaveLength(1)});
});
