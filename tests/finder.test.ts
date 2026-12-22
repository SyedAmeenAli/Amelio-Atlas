import {afterEach,describe,expect,it,vi} from 'vitest';
import {near,rank,rungs,tokens} from '../src/lib/match';
import {allows,blend,Found,getJson,pausedUntil} from '../src/lib/openSources';
import {DIRECTORY} from '../src/lib/freeDir';
import {A} from '../src/lib/data';
const f=(p:Partial<Found>):Found=>({id:Math.random()+'',kind:'Commons',title:'x',creator:'c',license:'CC0',licenseUrl:'',source:'s',thumb:'t',type:'photo',...p});
describe('word matching',()=>{
 it('ignores filler words but keeps a search made only of them',()=>{expect(tokens('best free icons for food')).toEqual(['icon','food']);expect(tokens('free')).toEqual(['free'])});
 it('forgives small typing mistakes, not different words',()=>{expect(near('tpyography','typography')).toBe(true);expect(near('texure','texture')).toBe(true);expect(near('font','form')).toBe(false)});
 it('finds words in any order and words that mean the same',()=>{const L=['Colour palettes for brands','Icon set','Typeface archive'];const r=(q:string)=>rank(q,L,x=>[[x,1]]);
  expect(r('palette colours')[0]).toBe(L[0]);expect(r('free fonts')[0]).toBe(L[2]);expect(r('zzzz')).toEqual([])});
 it('shortens long searches without keeping only a mood word',()=>{const r=rungs('modern minimal living room photo',['photo']);expect(r[0]).toBe('modern minimal living room');expect(r[1]).toBe('living room');expect(r.at(-1)).not.toBe('minimal')});
 it('finds something in the book sources for ordinary phrases',()=>{for(const q of ['colour palette','design systems','web accessibility','free fonts'])expect(rank(q,A.resources,r=>[[r.name,3],[r.category,2],[r.description+' '+r.study,1.2]]).length,q).toBeGreaterThan(0)});
});
describe('directory',()=>{
 it('has unique https addresses and usable search links',()=>{expect(new Set(DIRECTORY.map(d=>d.name)).size).toBe(DIRECTORY.length);for(const d of DIRECTORY){expect(d.url).toMatch(/^https:\/\//);if(d.find)expect(d.find).toContain('{q}')}});
 it('answers everyday searches',()=>{for(const q of ['mockup','blob generator','free illustrations','loading animation','3d models','sound effects','color palette','checkout flow'])expect(rank(q,DIRECTORY,s=>[[s.name,3],[s.tags,2],[s.cat,2],[s.what,1.2]]).length,q).toBeGreaterThan(0)});
});
describe('sources',()=>{
 afterEach(()=>{vi.unstubAllGlobals();localStorage.clear()});
 it('puts fuller matches first, drops off-topic space pictures and long repeats',()=>{const l=blend('red flower',[[f({title:'Red car'}),f({title:'Red flower'}),...[1,2,3,4].map(n=>f({title:'Flower study '+n}))],[f({kind:'NASA',title:'Plant growth test'})]]);
  expect(l[0].title).toBe('Red flower');expect(l.some(x=>x.kind==='NASA')).toBe(false);expect(l.filter(x=>/Flower study/.test(x.title)).length).toBe(2)});
 it('leaves a limited source alone until it opens again',async()=>{const g=vi.fn(async()=>new Response('{"detail":"Expected available in 7200 seconds."}',{status:429}));vi.stubGlobal('fetch',g);
  await expect(getJson('t1','Test','https://e.test/a')).rejects.toThrow(/2 hours/);expect(pausedUntil('t1')).toBeGreaterThan(Date.now()+7e6);await expect(getJson('t1','Test','https://e.test/b')).rejects.toThrow();expect(g).toHaveBeenCalledTimes(1)});
 it('explains licences and never guesses',()=>{expect(allows('CC0').credit).toBe(false);expect(allows('CC BY-SA 4.0')).toMatchObject({client:true,edit:true,credit:true});expect(allows('CC BY-NC-ND 2.0')).toMatchObject({client:false,edit:false});expect(allows('Trademark of its owner').client).toBeNull();expect(allows('See file page').client).toBeNull()});
});
