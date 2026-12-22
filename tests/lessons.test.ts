// @vitest-environment jsdom
import {beforeEach,describe,expect,it} from 'vitest';
import {createElement} from 'react';import {renderToStaticMarkup} from 'react-dom/server';
import {existsSync,readFileSync} from 'node:fs';
import {NEW_LESSONS} from '../src/lib/lessons4';import {LESSONS} from '../src/lib/lessons';import {RLESSONS} from '../src/pages/rulesData';
import {ALL,LK,MAIN,OLDER,PATHS,RK,getProg,itemFor,markPart,nextUp,pathMin,pathOf,resetLesson,setDone,setLast,statusOf} from '../src/lib/lessonsPaths';
import {openFor,resolveOpen} from '../src/lib/lessonsOpen';import {EXPERIMENTS,PAIRS} from '../src/components/lessons';import {checkText,turnV} from '../src/components/lessons/ExpD';
import {EFFECTS_ALL} from '../src/pages/Effects';import {A} from '../src/lib/data';import {canonical,topOf} from '../src/lib/nav';import {setIntent,peekIntent} from '../src/lib/startIntent';import {listAll} from '../src/lib/projectsHub';
const fx=new Set((EFFECTS_ALL as {id:string}[]).map(e=>e.id));const terms=new Set(A.glossary.flatMap(g=>g.terms.map(t=>t.term)));
const pages=JSON.parse(readFileSync(['public/data/pages.json','src/data/pages.json','public/pages.json'].find(f=>existsSync(f))!,'utf8')) as {pdfPage:number}[];
const allText=(o:unknown):string[]=>typeof o==='string'?[o]:Array.isArray(o)?o.flatMap(allText):o&&typeof o==='object'?Object.values(o).flatMap(allText):[];
beforeEach(()=>{localStorage.clear();sessionStorage.clear();setIntent(null)});
describe('lessons',()=>{
 it('has at least 16 new lessons, and every address is used once',()=>{
  expect(NEW_LESSONS.length).toBeGreaterThanOrEqual(16);expect(new Set(ALL.map(l=>l.key)).size).toBe(ALL.length);
  expect(ALL.length).toBe(NEW_LESSONS.length+LESSONS.length+RLESSONS.length);NEW_LESSONS.forEach(l=>expect(LESSONS.some(x=>x.id===l.id)||RLESSONS.some(x=>x.id===l.id),l.id).toBe(false))});
 it('has every part in every new lesson',()=>{for(const l of NEW_LESSONS){
  for(const k of ['title','job','tag','why','words'] as const)expect(l[k].trim(),l.id+' '+k).not.toBe('');
  expect(l.idea.length,l.id).toBeGreaterThan(0);expect(l.exp.goal,l.id).toBeTruthy();expect(EXPERIMENTS[l.id],l.id).toBeTypeOf('function');
  expect(l.mistakes.length,l.id).toBeGreaterThan(1);expect(PAIRS[l.id]?.length,l.id).toBe(l.mistakes.length);l.mistakes.forEach(m=>expect(!!(m.no&&m.yes&&m.why),l.id).toBe(true));
  expect(l.practice.steps.length,l.id).toBeGreaterThan(1);expect(l.practice.open.label,l.id).toBeTruthy();expect(l.practice.open.note,l.id).toBeTruthy();expect(l.keep.length,l.id).toBeGreaterThan(1);expect(l.sources.length,l.id).toBeGreaterThan(0)}});
 it('explains every answer, and one answer is right',()=>{for(const l of NEW_LESSONS){expect(l.quiz.length,l.id).toBeGreaterThan(1);for(const q of l.quiz){expect(q.options[q.right],q.q).toBeTruthy();expect(q.options.length).toBeGreaterThan(1);expect(new Set(q.options.map(o=>o[0])).size,q.q).toBe(q.options.length);q.options.forEach(o=>expect(o[1].length,q.q+' '+o[0]).toBeGreaterThan(8))}}
  expect(new Set(NEW_LESSONS.flatMap(l=>l.quiz.map(q=>q.right))).size).toBeGreaterThan(1)});
 it('only links to things that exist',()=>{for(const l of NEW_LESSONS){
  l.links.lessons.forEach(k=>expect(itemFor(k),l.id+' '+k).toBeTruthy());l.links.effects.forEach(([id])=>expect(fx.has(id),l.id+' effect '+id).toBe(true));
  l.links.terms.forEach(t=>expect(terms.has(t),l.id+' word '+t).toBe(true));l.links.pages.forEach(([n])=>expect(pages.some(p=>p.pdfPage===n),l.id+' page '+n).toBe(true));
  l.sources.forEach(s=>expect(s.u,l.id).toMatch(/^https:\/\//))}});
 it('uses plain punctuation',()=>{for(const l of NEW_LESSONS)for(const t of allText(l))expect(t,l.id).not.toMatch(/[—–]/)});
 it('draws every experiment and every mistake without errors',()=>{for(const l of NEW_LESSONS){expect(renderToStaticMarkup(createElement(EXPERIMENTS[l.id])).length,l.id).toBeGreaterThan(200);PAIRS[l.id].flat().forEach(n=>expect(renderToStaticMarkup(createElement('div',null,n)),l.id).not.toMatch(/NaN|undefined|<(button|input|a) /))}});
 it('knows /learn, /lessons and the old addresses',()=>{expect(canonical('/lessons')).toBe('/rules');expect(canonical('/learn/typescale')).toBe('/learn/typescale');expect(topOf('/learn/typescale')).toBe('learn');expect(topOf('/rules')).toBe('learn')});
});
describe('every studio button',()=>{
 const opens=[...NEW_LESSONS.map(l=>({n:l.id,o:l.practice.open})),...RLESSONS.flatMap(l=>l.apply.map(([t,to])=>({n:'rule '+l.id,o:openFor(to,t,l.title)}))),...LESSONS.map(l=>({n:'written '+l.id,o:openFor(l.tool[0],l.tool[1],l.title)}))];
 it('lands on a project, not on a start page',async()=>{for(const{n,o}of opens){const to=await resolveOpen(o,{to:'/rules',label:'Lessons'});
  if(o.studio==='page')expect(to,n).toMatch(/^\/[a-z]+/);else expect(to,n).toMatch(/^\/(poster|logo|uibuilder|image|shape|board|moodboard|trace)\/[\w-]+$/);
  const i=peekIntent();if(o.studio==='image'&&!o.template)expect(i?.kind,n).toMatch(/blank|sample/);else expect(i,n).toBe(null)}
  expect((await listAll()).items.length).toBeGreaterThan(10)},30000)});
describe('paths and progress',()=>{
 it('puts every main lesson in exactly one path, and adds up minutes honestly',()=>{const k=PATHS.flatMap(p=>p.keys);expect(new Set(k).size).toBe(k.length);expect(k.slice().sort()).toEqual(MAIN.map(l=>l.key).sort());expect(OLDER.length).toBe(4);
  PATHS.forEach(p=>expect(pathMin(p)).toBe(p.keys.reduce((n,x)=>n+itemFor(x)!.min,0)));ALL.forEach(l=>expect(l.min,l.key).toBeGreaterThan(0))});
 it('finishes a lesson only after all three steps',()=>{const k='/learn/fix-a-card';expect(statusOf(k)).toBe('new');markPart(k,'try');markPart(k,'try');markPart(k,'check');expect(statusOf(k)).toBe('started');expect(nextUp()?.key).toBe(k);markPart(k,'make');expect(statusOf(k)).toBe('done');expect(nextUp()?.key).toBe(pathOf(k)!.keys[1]);resetLesson(k);expect(statusOf(k)).toBe('new')});
 it('reads the rules progress people already have',()=>{localStorage.setItem(RK,JSON.stringify({grid:[true,true,true,true,true],contrast:[true,false,false,false,false]}));expect(statusOf('/rules/grid')).toBe('done');expect(statusOf('/rules/contrast')).toBe('started')});
 it('survives broken saved data',()=>{localStorage.setItem(LK,'{oops');expect(getProg()).toEqual({last:undefined,parts:{},done:{}});setLast('/learn/motion');setDone('/learn/motion',true);expect(statusOf('/learn/motion')).toBe('done');setDone('/learn/motion',false);expect(statusOf('/learn/motion')).toBe('new')})});
describe('experiment logic',()=>{
 it('turns the box the right way',()=>{expect(turnV([0,0,1],0,0)[2]).toBeCloseTo(1);expect(turnV([1,0,0],-90,0)[2]).toBeCloseTo(1);expect(turnV([0,-1,0],0,-90)[2]).toBeCloseTo(1)});
 it('judges button words',()=>{expect(checkText({t:'Delete 3 photos?',b:'You cannot undo this.',y:'Delete photos',n:'Keep them'}).every(c=>c[0])).toBe(true);expect(checkText({t:'Oops! Error',b:'',y:'OK',n:'Cancel'}).filter(c=>c[0]).length).toBe(1)})});
describe('a lesson page',()=>{
 it('keeps the first change, saves progress and explains answers',async()=>{
  (globalThis as {IS_REACT_ACT_ENVIRONMENT?:boolean}).IS_REACT_ACT_ENVIRONMENT=true;const{createRoot}=await import('react-dom/client');const{act}=await import('react');const Page=(await import('../src/components/lessons/LessonPage')).default;
  const el=document.createElement('div');document.body.append(el);const root=createRoot(el);const l=NEW_LESSONS.find(x=>x.id==='interface-text')!;await act(async()=>root.render(createElement(Page,{l})));
  const i=el.querySelector<HTMLInputElement>('.lx-text input')!;await act(async()=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(i,'Delete 3 photos?');i.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,10))});
  expect(i.value).toBe('Delete 3 photos?');expect(getProg().parts['/learn/interface-text']).toEqual(['try']);
  for(const[n,q]of [...el.querySelectorAll('.ls-q')].entries()){await act(async()=>q.querySelectorAll<HTMLButtonElement>('button')[l.quiz[n].right].click());expect(q.textContent).toContain('Right.')}
  expect(getProg().parts['/learn/interface-text']).toEqual(['try','check']);await act(async()=>root.unmount());el.remove()})});

it('Home shows the real number of lessons',async()=>{
 const{LESSON_TOTAL}=await import('../src/lib/lessons');const{MAIN}=await import('../src/lib/lessonsPaths');expect(LESSON_TOTAL).toBe(MAIN.length);
});
