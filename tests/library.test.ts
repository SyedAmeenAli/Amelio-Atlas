import {describe,expect,it,vi} from 'vitest';
import {existsSync,readdirSync} from 'node:fs';
import {createElement} from 'react';import {renderToStaticMarkup} from 'react-dom/server';
import {BOOKS,bookOf,factsOf,SHELF,SHELVES,spreadOf} from '../src/lib/books';
import {CHAPTERS,ruleOf,RULES} from '../src/lib/rulebook';
import {drawLook,fit,FMTS,lookOf,LOOKS} from '../src/lib/looks';
import {GROUPS} from '../src/lib/nav';
import {searchWithTotal} from '../src/lib/search';
const svg=(n:React.ReactNode)=>renderToStaticMarkup(createElement('svg',null,n));
describe('Rule Book',()=>{
 it('has 50 different rules, each complete and drawn two different ways',()=>{expect(RULES.length).toBe(50);expect(new Set(RULES.map(r=>r.id)).size).toBe(50);
  for(const r of RULES){expect(CHAPTERS.some(c=>c.id===r.ch),r.id).toBe(true);for(const t of [r.name,r.say,r.why,r.skip,r.no,r.yes])expect(t.length,r.id).toBeGreaterThan(3);expect(r.how.length,r.id).toBe(3);const a=svg(r.draw(false)),b=svg(r.draw(true));expect(a,r.id).not.toBe(b);expect(a+b,r.id).not.toMatch(/NaN|undefined/)}});
 it('every chapter has rules',()=>{for(const c of CHAPTERS)expect(RULES.filter(r=>r.ch===c.id).length,c.id).toBeGreaterThanOrEqual(6)})});
describe('Choose a Look',()=>{
 const words=[{title:'Monsoon Tea',line:'Slow mornings',btn:'Visit us'},{title:'Supercalifragilisticexpialidocious and the Very Long Name of a Shop',line:'A line that goes on for a rather long time, to see that nothing falls off the edge at all',btn:'Reserve a table now'},{title:'A',line:'',btn:'Go'},{title:'<b>&"',line:'چائے',btn:'→'}];
 it('draws every style on every thing with any words',()=>{expect(new Set(LOOKS.map(l=>l.id)).size).toBe(16);for(const l of LOOKS)for(const f of FMTS)for(const w of words){const s=svg(drawLook(l,f.id,w));expect(s,l.id+f.id).not.toMatch(/NaN|undefined|Infinity/);expect(s.length).toBeGreaterThan(400)}});
 it('makes text fit its box',()=>{const f=fit('A rather long title for a small place',200,80,60,'Archivo',800,0,1,3);expect(f.lines.length).toBeLessThanOrEqual(3);expect(f.lines.length*f.size).toBeLessThanOrEqual(80);expect(fit('',200,80,60,'Archivo',800,0,1).lines).toEqual([])});
 it('points only at rules and books that exist',()=>{for(const l of LOOKS){expect(ruleOf(l.rule),l.id).toBeTruthy();if(l.book)expect(BOOKS.some(b=>b.id===l.book),l.id).toBe(true)}})});
describe('Books',()=>{
 it('every book on the shelf has all of its pages, and every link goes somewhere',()=>{expect(SHELF.length).toBeGreaterThan(2);for(const b of SHELF){const f=factsOf(b.id);const d=new Set(readdirSync('public/books/'+b.id));for(let i=1;i<=f.n;i++)expect(d.has(i+'.webp'),b.id+' '+i).toBe(true);expect(existsSync(`public/books/${b.id}/thumbs.webp`)).toBe(true);expect(SHELVES.some(s=>s.id===b.group)).toBe(true);for(const[n]of b.marks)expect(n<=f.n&&n>0,b.id+' mark '+n).toBe(true);if(b.rule)expect(ruleOf(b.rule),b.id).toBeTruthy();if(b.look)expect(lookOf(b.look),b.id).toBeTruthy()}});
 it('has readable lettering on every spine',()=>{const L=(h:string)=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};for(const b of BOOKS){const[a,z]=[L(b.col),L(b.ink)].sort((x,y)=>x-y);expect((z+.05)/(a+.05),b.id).toBeGreaterThanOrEqual(4.5);if(b.face&&SHELF.includes(b))expect(b.face).toBeLessThanOrEqual(factsOf(b.id).n)}});
 it('shows the right pages together and never skips one',()=>{for(const b of SHELF){const N=factsOf(b.id).n;for(const two of [true,false]){const seen:number[]=[];let n=1;while(n<=N){const s=spreadOf(b,n,two);seen.push(...s);n=s[s.length-1]+1}expect(seen,b.id).toEqual(Array.from({length:N},(_,i)=>i+1))}expect(spreadOf(b,9999,true).at(-1)).toBe(N);expect(spreadOf(b,-4,true)[0]).toBe(1)}});
 it('is in the Learn part of the sidebar and in search',async()=>{vi.stubGlobal('fetch',vi.fn(async()=>new Response('[]')));const L=GROUPS.find(g=>g.id==='learn')!.items.map(i=>i.to);expect(L).toEqual(expect.arrayContaining(['/books','/rulebook','/looks']));const b=bookOf('manga')!;const has=async(q:string,h:string)=>expect((await searchWithTotal(q)).hits.map(x=>x.href),q).toContain(h);await has('hokusai','/books/'+b.id);await has('wabi','/rulebook/wabi');await has('bauhaus','/looks/bauhaus')})});
