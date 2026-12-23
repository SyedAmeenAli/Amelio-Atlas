import {readFileSync,readdirSync} from 'node:fs';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {isLoad,isWaiting,load,tryNow,version} from '../src/lib/load';
const gone=()=>new TypeError('Failed to fetch dynamically imported module: x.js');
const site=(name?:string)=>vi.stubGlobal('fetch',vi.fn(async()=>{if(!name)throw new TypeError('off');return new Response(`<div id="root"></div><script src="./assets/${name}"></script>`)}));
const tab=(name:string)=>{const s=document.createElement('script');s.type='module';s.setAttribute('src','./assets/'+name);s.id='mine';document.head.append(s)};
afterEach(()=>{vi.unstubAllGlobals();document.getElementById('mine')?.remove();location.hash=''});
describe('Pages that do not arrive',()=>{
 it('tells a lost file from a mistake in the code',()=>{expect(isLoad(gone())).toBe(true);expect(isLoad(new Error('Unable to preload CSS for /assets/a.css'))).toBe(true);expect(isLoad(new TypeError('x is undefined'))).toBe(false);expect(isLoad(null)).toBe(false)});
 it('knows the same version, a new version and no connection',async()=>{tab('index-AAA.js');site('index-AAA.js');expect(await version()).toBe('same');site('index-BBB.js');expect(await version()).toBe('new');site();expect(await version()).toBe('off');vi.stubGlobal('fetch',vi.fn(async()=>new Response('<h1>Sign in to the hotel wifi</h1>')));expect(await version()).toBe('off')});
 it('asks again and then opens',async()=>{site('index-AAA.js');let n=0;expect(await load(async()=>{if(n++<1)throw gone();return 'page'},true)).toBe('page');expect(n).toBe(2);expect(isWaiting()).toBe(false)});
 it('waits without a connection, and Try now asks straight away',async()=>{site();let up=false;const p=load(async()=>{if(!up)throw gone();return 1},true);await vi.waitFor(()=>expect(isWaiting()).toBe(true));up=true;await new Promise(r=>setTimeout(r,20));tryNow();expect(await p).toBe(1);expect(isWaiting()).toBe(false)});
 it('stops when you go to another page',async()=>{site();location.hash='#/a';const p=load(async()=>{throw gone()},true);const q=expect(p).rejects.toThrow(/dynamically/);location.hash='#/b';await q;expect(isWaiting()).toBe(false)});
 it('does not hide a real mistake, and does not repeat it',async()=>{let n=0;await expect(load(async()=>{n++;throw new TypeError('x is undefined')},true)).rejects.toThrow('undefined');expect(n).toBe(1)});
 it('is used by every page and part',()=>{const walk=(d:string):string[]=>readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):/\.tsx?$/.test(e.name)?[d+'/'+e.name]:[]);expect(walk('src').filter(f=>!f.endsWith('lib/load.ts')&&/\blazy\(/.test(readFileSync(f,'utf8')))).toEqual([])});
});
